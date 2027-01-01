// Run with Playwright Chromium after assembling the two Pages guides in dist/.
// Captures contain edition material. Keep them outside the MIT deployment ZIP.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { chromium, devices } from 'playwright'
import { serve } from './serve.mjs'

const origin = 'http://127.0.0.1:4173'
const portugal = origin + '/tripweave-pwa/'
const europe = portugal + 'central-europe/'
const screens = new URL('../.artifacts/screens/', import.meta.url)
mkdirSync(screens, { recursive: true })
const read = path => JSON.parse(readFileSync(new URL('../dist/' + path, import.meta.url)))
const sample = read('trip.json')
const trip = read('central-europe/trip.json')
assert.equal(sample.id, 'portugal-by-rail')
assert.equal(trip.id, 'rivers-and-rail')
assert.equal(trip.days.length, 14)
const errors = []
const server = createServer(serve)
let browser

async function ready(page, base, lang) {
  await page.locator('[data-cache]').filter({ hasText: lang === 'en' ? 'Saved offline' : '已備妥離線行程' }).first().waitFor()
  assert.equal(await page.locator('html').getAttribute('lang'), lang)
  // The ready promise may have resolved to the wider registration before claim().
  await page.waitForFunction(url => navigator.serviceWorker.controller?.scriptURL === url, base + 'sw.js')
  assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).scope), base)
  const href = await page.locator('link[rel=manifest]').getAttribute('href')
  assert.equal(new URL(href, base).href, base + 'manifest.webmanifest')
  const manifest = await page.evaluate(async () => (await fetch('./manifest.webmanifest')).json())
  for (const key of ['scope', 'id', 'start_url']) assert.equal(new URL(manifest[key], base).href, base)
}

async function layout(page, width) {
  // A phase change replaces the day cards. The browser may still be choosing a
  // source for a lazy image, so decode only after the new frame has loaded.
  await page.waitForFunction(() => Array.from(document.images).every(img => {
    const r=img.getBoundingClientRect()
    return !r.width || !r.height || r.top >= innerHeight || r.bottom <= 0 ||
      (img.complete && img.currentSrc && img.naturalWidth > 0)
  }))
  const result = await page.evaluate(async () => {
    await document.fonts.ready
    const inView = el => {
      const box = el.getBoundingClientRect()
      return box.width && box.height && box.top < innerHeight && box.bottom > 0
    }
    await Promise.all(Array.from(document.images).filter(inView).map(img => img.decode()))
    const nav = Array.from(document.querySelectorAll('nav a'))
    const fits = nav.length === 5 && nav.every(a => {
      const box = a.getBoundingClientRect()
      return inView(a) && box.left >= -1 && box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1
    })
    return { fits, width: innerWidth, content: document.documentElement.scrollWidth }
  })
  const message = page.url() + ' ' + JSON.stringify(result)
  assert.equal(result.width, width, message)
  assert.ok(result.fits && result.content <= width + 1, message)
}

async function run(lang, width) {
  const mobile = width <= 390
  const context = await browser.newContext({
    ...(mobile ? devices[lang === 'en' ? 'Pixel 7' : 'iPhone 13'] : {}),
    viewport: { width, height: mobile ? 844 : 960 }, deviceScaleFactor: mobile ? 2 : 1,
    locale: lang === 'en' ? 'en-US' : lang, colorScheme: 'light', reducedMotion: 'reduce'
  })
  context.setDefaultTimeout(15_000)
  context.on('weberror', event => errors.push(event.error().message))
  context.on('request', req => {
    if (/^https?:/.test(req.url()) && new URL(req.url()).origin !== origin) {
      errors.push('Unexpected external request to ' + new URL(req.url()).origin)
    }
  })
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4173\/)/, route => route.abort())
  const page = await context.newPage()
  // Freeze the example before departure for reproducible previews in future years.
  await page.clock.setFixedTime(new Date('2027-05-10T10:00:00Z'))
  const capture = async name => {
    await layout(page, width)
    if (width !== 390) return
    const path = fileURLToPath(new URL(lang + '-' + name + '.png', screens))
    const png = await page.screenshot({ path, animations: 'disabled', caret: 'hide' })
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [780, 1688])
  }
  const press = async selector => {
    const el = page.locator(selector)
    await el.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
    if (mobile) await el.tap()
    else await el.click()
  }
  const heading = title => page.locator('main h1').filter({ hasText: title }).first().waitFor()
  // Install the wider scope first. Its worker must yield to the nested scope.
  await page.goto(portugal)
  await ready(page, portugal, lang)
  await heading(sample.title[lang])
  await page.goto(portugal + '#/customize')
  await page.locator('.maker').waitFor()
  const download = page.waitForEvent('download')
  await press('.maker [type=submit]')
  const file = await download
  assert.equal(file.suggestedFilename(), 'trip.json')
  assert.deepEqual(JSON.parse(readFileSync(await file.path())), sample)

  await page.goto(europe)
  await ready(page, europe, lang)
  await page.locator('.hero').waitFor()
  assert.equal(await page.locator('.tile').count(), 14)
  // Check the entire image list, including the cards below the fold.
  await page.evaluate(async () => {
    const urls = new Set(Array.from(document.images, img => img.src))
    await Promise.all(Array.from(urls, async src => {
      const probe = new Image()
      probe.src = src
      try { await probe.decode() } catch { throw Error('Could not decode ' + src) }
    }))
  })
  await capture('home')
  for (const phase of ['during', 'after', 'before']) {
    const selector = '[data-phase="' + phase + '"]'
    await press(selector)
    await page.locator(selector + '[aria-pressed=true]').waitFor()
    assert.equal(await page.locator('[data-phase][aria-pressed=true]').count(), 1)
    assert.equal(await page.locator('.tile').count(), 14)
    await layout(page, width)
  }
  await press('[data-buddy]')
  await page.getByRole('dialog').waitFor()
  await capture('helper')
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })

  const day = trip.days[6]
  const story = day.stops[0]
  await press('.tile[href="#/day/6"]')
  await heading(day.title[lang])
  assert.equal(await page.locator('#day').inputValue(), '6')
  await capture('day')
  await press('nav a[href="#/map/6"]')
  await page.locator('.atlas').waitFor()
  assert.equal(await page.locator('[data-marker]').count(), day.stops.length)
  await capture('map')
  await press('[data-pick="1"]')
  await page.locator('[data-marker="1"][aria-pressed=true]').waitFor()
  await press('nav a[href="#/day/6"]')
  await press('.stop[href="#/place/6/0"]')
  await heading(story.title[lang])
  await capture('story')
  const other = lang === 'en' ? 'zh-TW' : 'en'
  await press('[data-lang]')
  await heading(story.title[other])
  assert.equal(page.url(), europe + '#/place/6/0')
  await page.goto(europe + '#/credits')
  const links = page.locator('main a[href^="https://commons.wikimedia.org/wiki/File:"]')
  await links.first().waitFor({ state: 'attached' })
  assert.equal(new Set(await links.evaluateAll(items => items.map(a => a.href))).size, 14)
  await layout(page, width)
  await page.goto(europe + '#/customize')
  await links.first().waitFor({ state: 'detached' })
  assert.equal(await page.locator('.maker, form [type=submit], a[download="trip.json"]').count(), 0)

  // Leave the app before switching off the network so this cannot pass via a hash change.
  await page.goto('about:blank')
  await context.setOffline(true)
  for (const [base, language] of [[portugal, lang], [europe, other]]) {
    const response = await page.goto(base + '#/home')
    assert.equal(response.fromServiceWorker(), true, base)
    assert.equal(await page.evaluate(() => navigator.onLine), false)
    await ready(page, base, language)
    await page.locator('.hero').waitFor()
    await layout(page, width)
  }
  await page.goto(europe + '#/place/6/0')
  await heading(story.title[other])
  await layout(page, width)
  await context.close()
  console.log(lang, width, 'passed both guides and offline reopen')
}

try {
  server.listen(4173, '127.0.0.1')
  await once(server, 'listening')
  browser = await chromium.launch()
  for (const lang of ['en', 'zh-TW']) {
    for (const width of [390, 320, 1440]) await run(lang, width)
  }
  assert.deepEqual(errors, [])
  console.log('Showcase passed. 10 screenshots in .artifacts/screens/')
} finally {
  try { await browser?.close() } finally {
    server.close()
    server.closeAllConnections()
  }
}
