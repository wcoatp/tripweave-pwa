// Run after assembling both versions. The baseline must be the unmodified
// v1.2.0 site including central-europe/. All changes are in a fresh context.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const project = fileURLToPath(new URL('../', import.meta.url))
const previous = resolve(process.argv[2] || process.env.TRIPWEAVE_BASELINE ||
  join(project, '.artifacts/baseline/dist'))
const next = join(project, 'dist')
const types = {
  '.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.json':'application/json',
  '.webmanifest':'application/manifest+json', '.png':'image/png', '.svg':'image/svg+xml',
  '.jpg':'image/jpeg', '.webp':'image/webp', '.md':'text/markdown'
}
const digest = data => createHash('sha256').update(data).digest('hex')
function build(folder, name) {
  const read = file => readFileSync(join(folder, name, file))
  const sw = read('sw.js')
  const header = sw.toString().split('\n',2)
  const revision = JSON.parse(header[0].split(' = ')[1])
  const assets = JSON.parse(header[1].split(' = ')[1])
  assert.match(revision,/^[a-f0-9]{64}$/)
  const files = new Map([['sw.js',sw]])
  for (const path of assets) {
    assert.match(path,/^(?:assets\/)?[A-Za-z0-9_-][A-Za-z0-9_.-]*$/)
    files.set(path,read(path))
  }
  return { revision, assets, files }
}

// Match the more specific path first, just as the browser must do.
const guides = ['central-europe/', ''].map(name=>{
  const old = build(previous,name), current = build(next,name)
  assert.ok(old.files.has('audit.js') && current.files.has('audit.js'))
  assert.notDeepEqual(old.files.get('app.js'),current.files.get('app.js'))
  const photo = JSON.parse(current.files.get('trip.json')).cover
  assert.ok(current.files.has(photo))
  return { name:name || 'Portugal', path:'/tripweave-pwa/'+name, old, current, photo,
    mode:'old', note:'Offline postcard · '+(name ? 'Vienna 維也納' : 'Lisbon 里斯本'), faults:0 }
})
const server = createServer((req,res)=>{
  const path = new URL(req.url,'http://127.0.0.1').pathname
  res.setHeader('Cache-Control','no-store')
  if (path === '/observer') {
    res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Upgrade observer</title>')
    return
  }
  const guide = guides.find(item=>path.startsWith(item.path))
  if (!guide || guide.mode === 'offline') return res.writeHead(404).end()
  const file = path.slice(guide.path.length) || 'index.html'
  let bytes = (guide.mode==='old' ? guide.old : guide.current).files.get(file)
  if (guide.mode==='missing' && file===guide.photo) {
    guide.faults++
    return res.writeHead(404).end()
  }
  if (guide.mode==='mixed' && file==='app.js') {
    guide.faults++
    bytes = guide.old.files.get(file) // Valid HTTP response from the wrong release.
  }
  if (!bytes) return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':types[extname(file)] || 'text/plain'}).end(bytes)
})

let browser, context, observer
const cacheName = (guide,version) => 'tripweave:'+guide.scope+'|'+version.revision
async function checkCache(guide,version) {
  const actual = await observer.evaluate(async ({key,scope,assets})=>{
    if (!await caches.has(key)) throw Error('Missing '+key)
    const cache = await caches.open(key)
    return Promise.all(assets.map(async file=>{
      const response = await cache.match(scope+file)
      if (!response?.ok) throw Error('Missing cached '+file)
      const sha = await crypto.subtle.digest('SHA-256',await response.arrayBuffer())
      return Array.from(new Uint8Array(sha),b=>b.toString(16).padStart(2,'0')).join('')
    }))
  },{key:cacheName(guide,version),scope:guide.scope,assets:version.assets})
  assert.deepEqual(actual,version.assets.map(name=>digest(version.files.get(name))),guide.name)
}

async function journal(page,guide,create=false) {
  await page.goto(guide.scope+'#/journal/0')
  if (create) {
    await page.locator('#field-entry').fill(guide.note)
    await page.locator('.field-book input[type=file]').setInputFiles({
      name:'postcard.png', mimeType:'image/png', buffer:guide.old.files.get('assets/icon-192.png')
    })
    await page.locator('.field-preview img').waitFor()
    await page.locator('.field-book [type=submit]').click()
  }
  await page.locator('.field-entry img').waitFor()
  assert.deepEqual(await page.locator('.field-entry p').allTextContents(),[guide.note])
  const photo = await page.locator('.field-entry img').getAttribute('src')
  assert.match(photo,/^data:image\/jpeg;base64,/)
  if (create) guide.saved = digest(photo)
  else assert.equal(digest(photo),guide.saved)
}

async function launch(guide,offline=false) {
  const page = await context.newPage()
  const response = await page.goto(guide.scope+'#/offline')
  if (offline) {
    assert.equal(response.fromServiceWorker(),true)
    assert.equal(await page.evaluate(()=>navigator.onLine),false)
  }
  await page.locator('[data-cache]').filter({hasText:'Saved offline'}).first().waitFor()
  await page.waitForFunction(url=>navigator.serviceWorker.controller?.scriptURL===url,guide.scope+'sw.js')
  if (offline) {
    await page.locator('[data-audit]').click()
    await page.locator('[data-audit-result][data-state="ready"]').waitFor()
  }
  return page
}

// Listen before requesting the update. Keep the old client open until the
// candidate either fails installation or reaches the waiting state.
async function update(guide,mode) {
  guide.mode=mode
  guide.faults=0
  const state = await observer.evaluate(async scope=>{
    const reg = await navigator.serviceWorker.getRegistration(scope)
    if (!reg?.active || reg.scope!==scope || reg.waiting || reg.installing) throw Error('Unexpected registration for '+scope)
    return new Promise((resolve,reject)=>{
      const timer = setTimeout(()=>reject(Error('No worker transition for '+scope)),20000)
      reg.addEventListener('updatefound',()=>{
        const worker = reg.installing
        if (!worker) return reject(Error('Missing update candidate'))
        const inspect = ()=>{
          if (['redundant','installed','activated'].includes(worker.state)) {
            clearTimeout(timer)
            worker.removeEventListener('statechange',inspect)
            resolve(worker.state)
          }
        }
        worker.addEventListener('statechange',inspect)
        inspect()
      },{once:true})
      reg.update().catch(reject)
    })
  },guide.scope)
  assert.equal(state,mode==='current'?'installed':'redundant',guide.name+' '+mode)
  if (mode!=='current') assert.ok(guide.faults>0,'Fault injection was not exercised')
  await checkCache(guide,guide.old)
  console.log(guide.name,mode,state,'· v1.2.0 intact')
}

try {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const origin = 'http://127.0.0.1:'+server.address().port
  browser = await chromium.launch()
  context = await browser.newContext({locale:'en-US',viewport:{width:390,height:844},reducedMotion:'reduce'})
  context.setDefaultTimeout(20000)
  const errors = []
  context.on('weberror',event=>errors.push(event.error().message))
  observer = await context.newPage()
  await observer.goto(origin+'/observer')
  for (const guide of [...guides].reverse()) {
    guide.scope = origin+guide.path
    guide.page = await launch(guide)
    await journal(guide.page,guide,true)
    await checkCache(guide,guide.old)
  }
  for (const guide of guides) {
    await update(guide,'missing')
    await update(guide,'mixed')
    await update(guide,'current')
  }

  // This page is outside both scopes. It can watch activation after all the
  // original tabs close, without keeping either old worker alive.
  await Promise.all(guides.map(guide=>guide.page.close()))
  for (const guide of guides) {
    await observer.waitForFunction(async ({scope,old,now})=>{
      const reg = await navigator.serviceWorker.getRegistration(scope)
      return reg?.scope===scope && reg.active?.state==='activated' && !reg.waiting &&
        !reg.installing && await caches.has(now) && !(await caches.has(old))
    },{scope:guide.scope,old:cacheName(guide,guide.old),now:cacheName(guide,guide.current)})
    await checkCache(guide,guide.current)
    guide.mode='offline'
  }
  await context.setOffline(true)
  for (const guide of guides) {
    const page = await launch(guide,true)
    await journal(page,guide)
    await page.close()
    console.log(guide.name,'updated guide reopened offline, all files checked and original journal photo retained')
  }
  assert.deepEqual(errors,[])
} finally {
  await browser?.close()
  server.close()
}
