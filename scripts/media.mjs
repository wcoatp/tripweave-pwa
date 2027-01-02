// Reproduce the v1 guide from a clean build of the bundled Portugal example.
// Requires Playwright + Chromium, ffmpeg and fonts with Traditional Chinese glyphs.
// This task is separate from the runtime, package lock and deployment bundle.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, devices } from 'playwright'
import { serve } from './serve.mjs'
import { dateAt } from '../src/core.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const out = join(root, 'docs/media')
const trip = JSON.parse(readFileSync(join(root, 'dist/trip.json')))
assert.equal(trip.id, 'portugal-by-rail', 'Media must use the public example')
const origin = 'http://127.0.0.1:4173'
const subpath = origin + '/tripweave-pwa/'
const instant = (offset, hour = '11') => new Date(dateAt(trip.start, offset) + 'T' + hour + ':15:00Z')
const phone = { width: 390, height: 844 }
const errors = []
const server = createServer(serve)
let browser

async function openGuide(base, lang = 'en', mobile = true) {
  const ios = lang === 'zh-TW'
  const context = await browser.newContext({
    locale: ios ? lang : 'en-US',
    viewport: mobile ? phone : { width: 1440, height: 960 },
    // At 11:15 UTC the device is already a day ahead of Lisbon.
    timezoneId: 'Pacific/Kiritimati',
    ...(mobile ? {
      userAgent: devices[ios ? 'iPhone 13' : 'Pixel 7'].userAgent,
      isMobile: true, hasTouch: true, deviceScaleFactor: 2
    } : {}),
    colorScheme: 'light', reducedMotion: 'reduce',
    geolocation: { latitude: 38.7121, longitude: -9.1299 },
    permissions: ['geolocation']
  })
  context.on('request', req => {
    if (/^https?:/.test(req.url()) && new URL(req.url()).origin !== origin)
      errors.push('Unexpected external request to ' + new URL(req.url()).origin)
  })
  const page = await context.newPage()
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(12_000)
  await page.clock.setFixedTime(instant(-5))
  await page.goto(base)
  await page.locator('.hero').waitFor()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await page.locator('[data-cache]').filter({ hasText: ios ? '已備妥離線行程' : 'Saved offline' }).waitFor()
  assert.equal(await page.locator('html').getAttribute('lang'), lang)
  assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.ready).scope), base)
  const href = await page.locator('link[rel=manifest]').getAttribute('href')
  assert.equal(new URL(href, base).href, base + 'manifest.webmanifest')
  const manifest = await (await context.request.get(base + 'manifest.webmanifest')).json()
  assert.equal(manifest.display, 'standalone')
  assert.equal(manifest.name, trip.brand)
  for (const key of ['scope', 'start_url', 'id']) assert.equal(new URL(manifest[key], base).href, base)
  assert.deepEqual(manifest.icons.map(i => i.sizes), ['192x192', '512x512'])
  for (const icon of manifest.icons) {
    const url = new URL(icon.src, base)
    assert.ok(url.href.startsWith(base))
    assert.equal((await context.request.get(url.href)).headers()['content-type'], 'image/png')
  }
  return page
}

async function layout(page) {
  const [viewport, content, nav] = await page.evaluate(async () => {
    await document.fonts.ready
    const visible = Array.from(document.images).filter(img => {
      const rect = img.getBoundingClientRect()
      return rect.width && rect.height && rect.bottom > 0 && rect.top < innerHeight
    })
    await Promise.all(visible.map(img => img.decode()))
    const controls = Array.from(document.querySelectorAll('nav a'))
    return [innerWidth, document.documentElement.scrollWidth,
      controls.length === 5 && controls.every(link => {
        const box = link.getBoundingClientRect()
        return box.left >= -1 && box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1
      })]
  })
  assert.ok(content <= viewport + 1, page.url() + ' overflow ' + content + ' / ' + viewport)
  assert.ok(nav, page.url() + ' navigation does not fit ' + viewport)
}

async function tapTarget(page, selector) {
  const target = page.locator(selector)
  await target.waitFor()
  await target.evaluate(el => {
    const box = el.getBoundingClientRect()
    const limit = document.querySelector('nav').getBoundingClientRect().top
    if (!el.closest('nav') && (box.top < 0 || box.bottom > limit)) {
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
  })
  return target
}

async function tap(page, selector, next) {
  const target = await tapTarget(page, selector)
  await target.tap()
  await page.locator(next).first().waitFor()
}

async function reopen(page, url, offline = false) {
  await page.goto('about:blank')
  if (offline) await page.context().setOffline(true)
  const response = await page.goto(url)
  assert.equal(response.fromServiceWorker(), true, 'Expected an offline-capable document')
  if (offline) {
    await page.locator('[data-network]:visible').waitFor()
    assert.equal(await page.evaluate(() => navigator.onLine), false)
  }
}

async function screenshots(lang, base) {
  const page = await openGuide(base, lang)
  const zh = lang === 'zh-TW'
  const dir = join(out, lang)
  mkdirSync(dir, { recursive: true })
  const captures = new Set()
  async function capture(n) {
    await layout(page)
    const file = String(n).padStart(2, '0') + '.png'
    const data = await page.screenshot({ path: join(dir, file), animations: 'disabled', caret: 'hide' })
    assert.equal(data.readUInt32BE(16), 780)
    assert.equal(data.readUInt32BE(20), 1688)
    captures.add(n)
    console.log(lang, file, data.length, 'bytes')
  }
  const go = (selector, next) => tap(page, selector, next)
  const heading = async expected => {
    await page.locator('main h1').filter({ hasText: expected }).waitFor()
  }

  await heading(trip.title[lang])
  assert.equal(await page.locator('.tile').count(), trip.days.length)
  await capture(1)
  await go('.tile[href="#/day/0"]', '.timeline')
  await heading(trip.days[0].title[lang])
  await capture(2)
  await page.clock.setFixedTime(instant(1))
  await reopen(page, base)
  await heading(trip.days[1].title[lang])
  assert.equal(await page.locator('#day').inputValue(), '1')
  assert.match(await page.locator('main > .eyebrow').innerText(), /today|今天/i)
  await capture(3)

  await page.locator('#day').selectOption('2')
  await heading(trip.days[2].title[lang])
  await go('.stop[href="#/place/2/1"]', '.landscape')
  await heading(trip.days[2].stops[1].title[lang])
  await capture(4)
  // The only image submitted to the journal is our own illustration.
  const postcard = await page.locator('.landscape').screenshot()
  await go('nav a[href^="#/map/"]', '.atlas')
  await go('[data-marker="1"]', '[data-pick="1"][aria-pressed=true]')
  assert.ok((await page.locator('[data-place]').innerText()).includes(trip.days[2].stops[1].title[lang]))
  await capture(5)

  await go('nav a[href^="#/day/"]', '.timeline')
  await go('.duo a[href^="#/weather/"]', '.sky-card')
  await go('[data-sample]', '.sky-label')
  assert.match(await page.locator('.sky-label').innerText(), /fictional|示範/i)
  assert.equal(await page.locator('.sky-day').count(), 3)
  await capture(6)

  await page.clock.setFixedTime(instant(2, '15'))
  await go('nav a[href^="#/journal/"]', '#field-entry')
  const note = zh ? '在杜羅河畔坐了一會兒。對岸的屋頂，有好多種橘色。' :
    'We sat beside the Douro for a while and counted shades of orange on the rooftops.'
  await page.locator('#field-entry').fill(note)
  await go('.field-book [type=submit]', '.field-entry')
  assert.equal(await page.locator('.field-entry p').textContent(), note)
  await capture(7)

  await page.clock.setFixedTime(instant(2, '16'))
  const chooser = page.waitForEvent('filechooser')
  await page.locator('[data-photo]').tap()
  await (await chooser).setFiles({ name: 'porto.png', mimeType: 'image/png', buffer: postcard })
  await page.locator('.field-preview img').waitFor()
  await page.locator('#field-entry').fill(zh ? '留一張波多的明信片。' : 'A postcard from Porto.')
  await go('.field-book [type=submit]', '.field-entry img')
  await page.reload()
  const photo = page.locator('.field-entry img')
  await photo.waitFor()
  await photo.evaluate(el => el.scrollIntoView({ block: 'center' }))
  assert.match(await photo.getAttribute('src'), /^data:image\/jpeg;base64,/)
  assert.equal(await page.locator('.field-entry').count(), 2)
  await capture(8)

  await go('nav a[href^="#/more"]', '.menu')
  await go('.menu a[href="#/offline"]', '.tools [data-cache]')
  await reopen(page, base + '#/offline', true)
  await page.locator('[data-cache]').filter({ hasText: zh ? '已備妥離線行程' : 'Saved offline' }).waitFor()
  await capture(9)
  await go('.tools a[href^="#/day/"]', '.timeline')
  await go('.stop[href="#/place/2/0"]', '.landscape')
  await go('[data-lang]', zh ? 'html[lang=en]' : 'html[lang=zh-TW]')
  await heading(trip.days[2].stops[0].title[zh ? 'en' : 'zh-TW'])
  await go('[data-lang]', 'html[lang=' + lang + ']')
  await heading(trip.days[2].stops[0].title[lang])
  await capture(10)
  await page.context().setOffline(false)

  await go('nav a[href^="#/more"]', '.menu')
  await go('.menu a[href="#/install"]', 'details[open]')
  assert.equal(await page.locator('details').count(), 2)
  assert.equal(await page.locator('details .steps li').count(), 6)
  assert.match(await page.locator('details[open] summary').innerText(), zh ? /iPhone/ : /Android/)
  await page.locator('details[open]').evaluate(el => el.scrollIntoView({ block: 'center' }))
  await capture(11)

  await go('nav a[href^="#/more"]', '.menu')
  await go('.menu a[href="#/customize"]', '.maker')
  await page.locator('[name=en]').fill('A long weekend in Portugal')
  await page.locator('[name=zh-TW]').fill('葡萄牙的週末小旅行')
  await page.locator('[name=start]').fill('2027-06-18')
  const download = page.waitForEvent('download')
  await page.locator('.maker button').tap()
  const file = await download
  assert.equal(file.suggestedFilename(), 'trip.json')
  const draft = JSON.parse(readFileSync(await file.path()))
  assert.deepEqual(draft, { ...trip, start: '2027-06-18',
    title: { en: 'A long weekend in Portugal', 'zh-TW': '葡萄牙的週末小旅行' } })
  await page.evaluate(() => scrollTo(0, 0))
  await capture(12)
  assert.equal(captures.size, 12)
  await page.context().close()
}

// A pulse at each real tap helps viewers follow the controls. All content and
// state changes come from the running app. No simulated OS installation UI.
async function animate(name, start, actions) {
  const page = await openGuide(subpath)
  if (start) await tap(page, ...start)
  const frames = []
  const shot = () => page.screenshot({ scale: 'css', animations: 'disabled', caret: 'hide' })
  async function hold(count) {
    await layout(page)
    const image = await shot()
    for (let i = 0; i < count; i++) frames.push(image)
  }
  for (const action of actions) {
    if (action === 'reopen') {
      await hold(20)
      await reopen(page, subpath + '#/offline', true)
      await page.locator('[data-cache]').filter({ hasText: 'Saved offline' }).waitFor()
      continue
    }
    const [selector, next] = action
    const target = await tapTarget(page, selector)
    await hold(17)
    for (const size of [20, 32, 44]) {
      await target.evaluate((el, size) => {
        const rect = el.getBoundingClientRect()
        const dot = document.createElement('span')
        dot.id = 'tap-cue'
        dot.setAttribute('aria-hidden', 'true')
        Object.assign(dot.style, {
          position: 'fixed', zIndex: '99', pointerEvents: 'none', borderRadius: '50%',
          background: '#ef703456', border: '3px solid white', boxShadow: '0 0 0 2px #b84c2d',
          width: size + 'px', height: size + 'px',
          left: rect.left + (rect.width - size) / 2 + 'px',
          top: rect.top + (rect.height - size) / 2 + 'px'
        })
        document.body.append(dot)
      }, size)
      frames.push(await shot())
      await page.locator('#tap-cue').evaluate(el => el.remove())
    }
    await tap(page, selector, next)
  }
  await hold(20)
  assert.equal(frames.length, 120)
  await page.context().close()
  const output = join(out, name + '.gif')
  const filters = 'scale=350:-1:flags=lanczos,split[screen][colors];' +
    '[colors]palettegen=max_colors=256[palette];' +
    '[screen][palette]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle'
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe',
    '-framerate', '10', '-vcodec', 'png', '-i', 'pipe:0', '-filter_complex', filters,
    '-loop', '0', output], { input: Buffer.concat(frames) })
  const seconds = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', output]).toString().trim())
  assert.ok(seconds >= 10 && seconds <= 15)
  console.log(name + '.gif', seconds, 'seconds,', statSync(output).size, 'bytes')
}

async function responsive() {
  const page = await openGuide(subpath, 'en', false)
  for (const [width, height] of [[320, 700], [768, 1024], [1440, 960]]) {
    await page.setViewportSize({ width, height })
    for (const [view, ready] of [
      ['home', '.hero'], ['day/1', '.timeline'], ['place/1/1', '.landscape'],
      ['map/0', '.atlas'], ['weather/0', '.sky-card'], ['journal/0', '.field-book'],
      ['more', '.menu'], ['guide', '.steps'], ['install', 'details'], ['customize', '.maker']
    ]) {
      await page.goto(subpath + '#/' + view)
      await page.locator(ready).first().waitFor()
      if (view.startsWith('weather')) {
        await page.locator('[data-sample]').click()
        await page.locator('.sky-label').waitFor()
      }
      await layout(page)
    }
    console.log('Responsive checks passed at', width, '×', height)
  }
  await page.context().close()
}

try {
  server.listen(4173, '127.0.0.1')
  await once(server, 'listening')
  browser = await chromium.launch()
  await screenshots('en', subpath)
  await screenshots('zh-TW', origin + '/')
  await responsive()
  await animate('journey', null, [
    ['.tile[href="#/day/0"]', '.timeline'],
    ['.stop[href="#/place/0/0"]', '.landscape'],
    ['.return', '.timeline'],
    ['[data-step="1"]', '.stop[href="#/place/1/1"]'],
    ['.stop[href="#/place/1/1"]', '.landscape']
  ])
  await animate('route', ['.tile[href="#/day/0"]', '.timeline'], [
    ['.duo a[href^="#/map/"]', '.atlas'],
    ['[data-marker="2"]', '[data-pick="2"][aria-pressed=true]'],
    ['[data-locate]', '.atlas-user'],
    ['[data-locate]', '.atlas-plot:not(:has(.atlas-user)) [data-marker="1"][aria-pressed=true]'],
    ['[data-place]', '.landscape']
  ])
  await animate('offline', ['nav a[href^="#/more"]', '.menu'], [
    ['.menu a[href="#/install"]', 'details[open]'],
    ['details:first-of-type summary', 'details:first-of-type[open]'],
    ['.tools a[href="#/offline"]', '.tools [data-cache]'],
    'reopen',
    ['.tools a[href^="#/day/"]', '.timeline']
  ])
  assert.deepEqual(errors, [])
  console.log('Chromium QA passed. 24 mobile screenshots and 3 walkthroughs.')
} finally {
  try { await browser?.close() } finally {
    server.close()
    server.closeAllConnections()
  }
}
