// Run with Playwright Chromium after assembling the two Pages guides in dist/.
// Captures contain edition material. Keep them outside the MIT deployment ZIP.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { chromium, devices } from 'playwright'
import { translator } from '../src/core.js'
import { creatorPrompt } from '../src/creator.js'
import { exerciseTools } from './tools-check.mjs'
import { exerciseWallet } from './wallet-check.mjs'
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
    const bar = document.querySelector('nav').getBoundingClientRect()
    const clear = [...document.querySelectorAll('#trip-shortcuts > button:not([hidden])')].every(button => {
      const r = button.getBoundingClientRect()
      const outsideContent = innerWidth >= 920 || (r.top >= bar.top - 1 && r.bottom <= bar.bottom + 1)
      return outsideContent && r.left >= 0 && r.right <= innerWidth && nav.every(a => {
        const b = a.getBoundingClientRect()
        return r.bottom <= b.top || r.right <= b.left || r.left >= b.right
      })
    })
    return { fits, clear, width: innerWidth, content: document.documentElement.scrollWidth }
  })
  const message = page.url() + ' ' + JSON.stringify(result)
  assert.equal(result.width, width, message)
  assert.ok(result.fits && result.clear && result.content <= width + 1, message)
}

async function audit(page,base,lang){
  await page.goto(base+'#/offline')
  await ready(page,base,lang)
  const state=value=>page.locator('[data-audit-result][data-state='+value+']').waitFor()
  await page.locator('[data-audit]').click()
  await state('ready')
  // Work only in this new, disposable test profile.
  const removed=await page.evaluate(async url=>{
    const name=(await caches.keys()).find(k=>k.startsWith('tripweave:'+url+'|'))
    const cache=await caches.open(name)
    return cache.delete(url+'assets/icon-512.png')
  },base)
  assert.equal(removed,true)
  await page.locator('[data-audit]').click()
  await state('damaged')
  await page.locator('[data-repair]').click()
  await state('ready')
  await page.locator('[data-cache]').filter({hasText:lang==='en'?'Saved offline':'已備妥離線行程'}).first().waitFor()
}

async function lineTest(lang,ios,width){
  const profile=devices[ios?'iPhone 13':'Pixel 7']
  const opts={...profile,userAgent:profile.userAgent+' Line/14.0.0',locale:lang,deviceScaleFactor:2,
    viewport:{width,height:width===320?568:844},reducedMotion:'reduce',colorScheme:'light'}
  // Use the real Pages address in the illustrated address bar. Serve every
  // request from this build on loopback, never from the published site.
  // The 320px run keeps the ordinary origin and service worker path.
  const illustrated = width === 390
  const base = illustrated ? europe.replace(origin,'https://wcoatp.github.io') : europe
  async function phone(options) {
    if (!illustrated) {
      const local = await browser.newContext(options)
      await local.route(/^https?:\/\/(?!127\.0\.0\.1:4173\/)/, route => route.abort())
      return local
    }
    const profile = await browser.newContext({...options,serviceWorkers:'block'})
    await profile.route('**/*', async route => {
      const url = new URL(route.request().url())
      if (!url.href.startsWith(base)) return route.abort()
      const response = await fetch(origin + url.pathname + url.search, {redirect:'error'})
      await route.fulfill({
        status:response.status, contentType:response.headers.get('content-type') || 'application/octet-stream',
        body:Buffer.from(await response.arrayBuffer())
      })
    })
    return profile
  }
  async function closePhone(tab) {
    // Lazy images may still be loading when the article heading is visible.
    // Stop new requests, then drain route handlers before disposing the profile.
    const profile = tab.context()
    await tab.close()
    await profile.unrouteAll({behavior:'wait'})
    await profile.close()
  }
  const context=await phone(opts)
  context.setDefaultTimeout(12000)
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'?lang='+lang+'&demo=during&day=12#/place/6/1')
  const dlg=page.locator('dialog[data-install-root][open]')
  await dlg.waitFor()
  const link=new URL(await dlg.locator('[data-ig=external]').getAttribute('href'))
  assert.equal(link.origin+link.pathname,base)
  assert.equal(link.hash,'#/place/6/1')
  assert.equal(link.searchParams.get('lang'),lang)
  assert.equal(link.searchParams.get('day'),'12')
  assert.equal(link.searchParams.get('openExternalBrowser'),'1')
  assert.equal(await dlg.locator('[data-ig-platform][aria-pressed=true]').getAttribute('data-ig-platform'),ios?'ios':'android')
  for(let i=1;i<=7;i++){
    await dlg.locator('[data-ig-slide="'+i+'"]').waitFor()
    assert.ok(await dlg.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    if(i===4){
      await dlg.locator('[data-ig=lang]').click()
      await dlg.locator('[data-ig-slide="4"]').waitFor()
      await dlg.locator('[data-ig=lang]').click()
    }
    if(width===390 && (i===1||i===4)){
      await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('dialog[open] img')].map(el=>el.decode()))})
      const suffix=i===1?'install':'step4'
      const name=lang+'-'+(ios?'ios':'android')+'-'+suffix+'.png'
      await page.screenshot({path:fileURLToPath(new URL(name,screens)),animations:'disabled'})
    }
    if(i<7)await dlg.locator('[data-ig=next]').click()
  }
  await dlg.locator('[data-ig=today]').click()
  await page.reload()
  await page.locator('article').waitFor()
  assert.equal(await dlg.count(),0)
  await closePhone(page)
  const outside=await phone({...opts,userAgent:profile.userAgent})
  outside.setDefaultTimeout(12000)
  const web=await outside.newPage()
  await web.goto(link.href)
  await web.locator('dialog[open] [data-ig-slide="4"]').waitFor()
  await web.locator('[data-ig=already]').click()
  assert.equal(await web.locator('article h1').innerText(),trip.days[6].stops[1].title[lang])
  await web.goto(link.href)
  await web.locator('article h1').waitFor()
  assert.equal(await web.locator('dialog[open]').count(),0)
  await closePhone(web)
  console.log('LINE handoff passed',lang,width,ios?'iOS':'Android')
}


async function checkCreator(page, base, lang, width, press) {
  await press('nav a[href^="#/more"]')
  await press('.menu a[href="#/create"]')
  const instructions = page.locator('#creator-text')
  await instructions.waitFor()
  assert.equal(page.url(), base + '#/create')
  const check = async (mode, style, language = lang) => {
    assert.equal(await page.locator('[data-creator] input[name=mode]:checked').inputValue(), mode)
    assert.equal(await page.locator('[data-creator] input[name=style]:checked').inputValue(), style)
    assert.equal(await instructions.inputValue(), creatorPrompt(translator(language), { mode, style }))
  }
  await check('project', 'simple')
  await layout(page, width)
  await press('[data-creator] input[value=illustrated]')
  await check('project', 'illustrated')
  await press('[data-creator] input[value=chat]')
  await check('chat', 'illustrated')
  await press('[data-lang]')
  await check('chat', 'illustrated', lang === 'en' ? 'zh-TW' : 'en')
  await layout(page, width)
  await press('[data-lang]')
  await press('[data-creator] input[value=simple]')
  await check('chat', 'simple')
  await press('[data-creator] input[value=project]')
  await check('project', 'simple')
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
  if(width===390){
    await capture('portugal-home')
    for(const [view,selector] of [['day/0','.timeline'],['place/0/0','.landscape'],['map/0','.atlas'],['kit/0','[data-calendar]'],['more','.menu']]){
      await page.goto(portugal+'#/'+view)
      await page.locator(selector).waitFor({state:'attached'})
      await page.evaluate(()=>scrollTo(0,0))
      await capture('portugal-'+view.split('/')[0])
    }
  }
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
  if(width===390){
    await exerciseTools(page,europe,lang)
    await exerciseWallet(page,europe,lang,capture,press)
  }
  for (const phase of ['during', 'after', 'before']) {
    const selector = '[data-phase="' + phase + '"]'
    await press(selector)
    await page.locator(selector + '[aria-pressed=true]').waitFor()
    assert.equal(await page.locator('[data-phase][aria-pressed=true]').count(), 1)
    assert.equal(await page.locator('.tile').count(), 14)
    await layout(page, width)
  }
  // Every day is reachable without moving the real device clock.
  await press('[data-phase=during]')
  const picker=page.locator('[data-preview-day]')
  for(let i=0;i<trip.days.length;i++){
    await picker.selectOption(String(i))
    await page.locator('.tile.current[href="#/day/'+i+'"]').waitFor({state:'attached'})
    assert.ok((await page.locator('.tw-now a').first().getAttribute('href')).startsWith('#/place/'+i+'/'))
  }
  await picker.selectOption('6')
  await page.locator('[data-preview-time]').fill('10:58')
  await page.locator('[data-preview-time]').press('Tab')
  await page.locator('.tw-now a[href="#/place/6/1"]').waitFor()
  await page.evaluate(()=>scrollTo(0,0))
  await capture('during')
  await press('[data-phase=before]')
  // The selected day's scroll position survives entering and leaving a story.
  await page.locator('.tile[href="#/day/9"]').evaluate(el=>el.scrollIntoView({block:'center'}))
  const beforeY=await page.evaluate(()=>scrollY)
  await page.locator('.tile[href="#/day/9"]').click()
  await page.locator('#day').waitFor()
  await page.goBack()
  await page.locator('.tile').first().waitFor()
  await page.waitForFunction(y=>Math.abs(scrollY-y)<8,beforeY)
  await page.locator('[data-top]').waitFor()
  await layout(page,width)
  await page.locator('[data-top]').click()
  await page.waitForFunction(()=>scrollY===0)
  await press('.tw-find-link')
  const query=page.locator('[data-query]')
  for(const name of ['D7維也納','維也納 D7','Wien','Vienna','Stephansdom']){
    await query.fill(name)
    await page.locator('[data-results] a[href="#/place/6/0"]').waitFor()
  }
  await query.fill('森坦德')
  await page.locator('[data-results] a[href="#/place/2/0"]').waitFor()
  await query.fill('10/5')
  assert.equal(await page.locator('[data-results] a[href="#/day/10"]').count(),0)
  await query.fill('Wien')
  await query.blur()
  await capture('search')
  await page.goto(europe+'#/more')
  await page.locator('[data-pref=theme]').selectOption('dark')
  for(const pref of ['large','contrast'])await page.locator('[data-pref='+pref+']').check()
  await page.locator('[data-pref=motion]').uncheck()
  await page.locator('[data-pref=mascot]').uncheck()
  assert.equal(await page.locator('[data-buddy] [data-pose]').count(),0)
  await page.locator('[data-buddy]').click()
  await page.locator('#quick-tools[open]').waitFor()
  await page.locator('[data-close]').click()
  await page.locator('[data-pref=mascot]').check()
  await page.locator('html[data-large][data-tone=dark][data-contrast][data-still]').waitFor({state:'attached'})
  for(const view of ['home','install','weather/6','place/6/0','map/6','kit/6','wallet/6','memories/6','more']){
    await page.goto(europe+'#/'+view)
    await page.waitForFunction(v=>location.hash==='#/'+v && document.querySelector('main h1'),view)
    await layout(page,width)
  }
  await page.locator('[data-pref=contrast]').uncheck()
  await page.goto(europe+'#/place/6/0')
  await page.locator('article').waitFor()
  await page.evaluate(()=>scrollTo(0,0))
  await capture('reading')
  await page.goto(europe+'#/more')
  await page.locator('[data-pref=large]').uncheck()
  await page.locator('[data-pref=theme]').selectOption('light')
  await page.locator('[data-pref=motion]').check()
  await page.goto(europe+'#/home')
  await page.locator('.tile').first().waitFor()
  await page.evaluate(()=>scrollTo(0,0))

  await press('[data-buddy]')
  await page.getByRole('dialog').waitFor()
  await capture('helper')
  assert.equal(await page.locator('[data-quick]').count(),8)
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })

  const day = trip.days[6]
  const story = day.stops[0]
  await press('.tile[href="#/day/6"]')
  await heading(day.title[lang])
  assert.equal(await page.locator('#day').inputValue(), '6')
  await page.evaluate(()=>scrollTo(0,0))
  await capture('day')
  await press('nav a[href="#/more/6"]')
  await page.locator('.menu a[href="#/wallet/6"]').waitFor()
  await press('.menu a[href="#/kit/6"]')
  assert.equal(await page.locator('#day').inputValue(),'6')
  await press('nav a[href="#/day/6"]')
  await heading(day.title[lang])
  await press('nav a[href="#/map/6"]')
  await page.locator('.atlas').waitFor()
  assert.equal(await page.locator('[data-marker]').count(), day.stops.length)
  await capture('map')
  await press('[data-pick="1"]')
  await page.locator('[data-marker="1"][aria-pressed=true]').waitFor()
  for (let i=0;i<2;i++){
    assert.equal(new URL(page.url()).hash,'#/map/6/1')
    await press('[data-lang]')
    await page.locator('[data-marker="1"][aria-pressed=true]').waitFor()
  }
  await press('nav a[href="#/day/6"]')
  await press('.stop[href="#/place/6/0"]')
  await heading(story.title[lang])
  await capture('story')
  await press('.tw-story summary')
  const paragraphs=language=>['story','tip','shot'].map(k=>story[k][language])
  assert.deepEqual(await page.locator('.tw-story[open] p').allTextContents(),paragraphs(lang))
  assert.equal(await page.locator('.tw-story[open] a').getAttribute('href'),story.source)
  await page.locator('.tw-story').evaluate(el=>el.scrollIntoView({block:'start'}))
  await capture('article')
  await layout(page,width)
  const other = lang === 'en' ? 'zh-TW' : 'en'
  await press('[data-lang]')
  await heading(story.title[other])
  assert.equal(page.url(), europe + '#/place/6/0')
  assert.deepEqual(await page.locator('.tw-story[open] p').allTextContents(),paragraphs(other))
  const credit=trip.credits.findIndex(c=>'assets/'+c.file===story.image)
  await press('article .credit')
  await page.locator('#photo-'+credit+':focus').waitFor()
  assert.equal(new URL(page.url()).hash,'#/credits/'+credit)
  if(width===390){
    const decoded=await page.locator('.credits img').evaluateAll(async images=>{
      for(const img of images){img.loading='eager';await img.decode()}
      return images.filter(img=>img.naturalWidth && img.alt.trim()).length
    })
    assert.equal(decoded,trip.credits.length)
  }
  const links = page.locator('main a[href^="https://commons.wikimedia.org/wiki/File:"]')
  await links.first().waitFor({ state: 'attached' })
  assert.equal(new Set(await links.evaluateAll(items => items.map(a => a.href))).size, trip.credits.length)
  await layout(page, width)
  await page.goto(europe + '#/customize')
  await links.first().waitFor({ state: 'detached' })
  assert.equal(await page.locator('.maker, form [type=submit], a[download="trip.json"]').count(), 0)

  if(width===390){
    await audit(page,portugal,lang)
    await audit(page,europe,other)
  }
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
    await checkCreator(page, base, language, width, press)
  }
  await page.goto(europe + '#/place/6/0')
  await heading(story.title[other])
  await layout(page, width)
  await page.goto(europe+'#/search')
  await query.fill('karluv most')
  await page.locator('[data-results] a[href="#/place/11/0"]').waitFor()
  await context.close()
  console.log(lang, width, 'passed both guides and offline reopen')
}

try {
  server.listen(4173, '127.0.0.1')
  await once(server, 'listening')
  browser = await chromium.launch()
  for (const lang of ['en', 'zh-TW']) {
    for (const width of [390, 320, 1440]) await run(lang, width)
    for (const ios of [true,false])for(const width of [390,320]) await lineTest(lang,ios,width)
  }
  assert.deepEqual(errors, [])
  console.log('Showcase passed. 44 screenshots in .artifacts/screens/')
} finally {
  try { await browser?.close() } finally {
    server.close()
    server.closeAllConnections()
  }
}
