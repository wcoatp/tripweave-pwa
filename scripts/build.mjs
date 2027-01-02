import { createHash } from 'node:crypto'
import { lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { esc, validateTrip } from '../src/core.js'
import { checkTripData, parseTripJSON } from './check-trip.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const src = join(root, 'src')
const showcase = process.argv.includes('--showcase')
const dist = showcase ? join(root,'dist','central-europe') : join(root,'dist')
const exhibition = join(root,'.artifacts','edition')
const files = new Map()

function readFile(path) {
  if (!lstatSync(path).isFile()) throw new Error('Expected a regular file at ' + path)
  return readFileSync(path)
}

// Only bundle web assets. A forgotten archive, key file or symlink must fail the build.
function collect(prefix = '') {
  for (const entry of readdirSync(join(src, prefix), { withFileTypes: true })) {
    const name = prefix + entry.name
    if (entry.name === '.DS_Store') continue
    if (!/^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(entry.name))
      throw new Error('Use a URL-safe source name: ' + name)
    if (entry.isDirectory()) collect(name + '/')
    else if (entry.isFile() && /\.(?:html|css|js|json|png|svg|webp|jpe?g|avif|woff2|ico)$/.test(name)) {
      files.set(name, readFile(join(src, name)))
    } else throw new Error('Unexpected source file: ' + name)
  }
}
collect()
for (const name of ['index.html', 'app.js', 'core.js', 'trip.json', 'sw.js',
                    'assets/icon-192.png', 'assets/icon-512.png']) {
  if (!files.get(name)?.length) throw new Error('Missing required file: src/' + name)
}
if(showcase) {
  const trip = JSON.parse(readFile(join(exhibition,'trip.json')))
  const credits = JSON.parse(readFile(join(exhibition,'credits.json')))
  validateTrip(trip)
  const stops = trip.days.flatMap(day=>day.stops)
  const required = new Set([trip.cover,...trip.days.map(d=>d.cover),...stops.map(s=>s.image)])
  if (trip.id !== 'rivers-and-rail' || trip.days.length !== 14 || trip.weather !== false ||
      trip.assistant?.image !== 'assets/guide.png' || stops.length !== 41 ||
      new Set(stops.map(s=>s.image)).size !== stops.length ||
      trip.days.some(d=>!d.intro || !d.cover) || trip.days.filter(d=>d.connection).length !== 7 ||
      new Set(credits.map(c=>c.file)).size !== required.size ||
      new Set(credits.map(c=>c.url)).size !== credits.length || credits.length !== required.size)
    throw Error('Invalid showcase')
  for (const stop of stops) {
    const length = ['text','story','tip','shot'].map(k=>stop[k]?.['zh-TW'] || '').join('').length
    if (!stop.source || length<250 || length>400) throw Error('Incomplete story for '+stop.localName)
  }
  const seen = new Set()
  for(const c of credits) {
    const image = 'assets/' + c.file
    if(!/^[a-z0-9]+\.jpg$/.test(c.file) || !c.author || !c.title || !c.license ||
       !c.alt?.en?.trim() || !c.alt?.['zh-TW']?.trim() || !required.has(image) ||
       !c.url.startsWith('https://commons.wikimedia.org/wiki/File:') ||
       !c.licenseUrl.startsWith('https://creativecommons.org/')) throw Error('Credit mismatch for '+image)
    const bytes = readFile(join(exhibition,image))
    const hash = createHash('sha256').update(bytes).digest('hex')
    if (seen.has(hash)) throw Error('Repeated photograph '+image)
    seen.add(hash)
    files.set(image,bytes)
  }
  files.set('assets/guide.png',readFile(join(exhibition,'assets','guide.png')))
  files.set('assets/poses.png',readFile(join(exhibition,'assets','poses.png')))
  files.set('trip.json',Buffer.from(JSON.stringify({...trip,credits,edition:'showcase'})))
}
// Never let a custom itinerary opt into the restricted catalogue.
const trip = showcase ? validateTrip(JSON.parse(files.get('trip.json'))) :
  checkTripData(parseTripJSON(files.get('trip.json')))
const brand = trip.brand.trim()
const pageTitle = showcase ? 'TripWeave · Central Europe · 中歐，沿水而行' : brand
// Return escaped text from a callback so dollar signs in a name stay literal.
files.set('index.html', Buffer.from(files.get('index.html').toString()
  .replace('<meta name="theme-color" content="#195749">', () => '<meta name="theme-color" content="'+trip.theme.primary+'">')
  .replace('<title>TripWeave</title>', () => '<title>'+esc(pageTitle)+'</title>')))
// Deployment-specific metadata stays out of the portable ZIP and forks.
const portugal = trip.id === 'portugal-by-rail' && brand === 'TripWeave' && trip.title.en === 'Portugal by rail'
if (process.argv.includes('--pages') && (showcase || portugal)) {
  const url = 'https://wcoatp.github.io/tripweave-pwa/' + (showcase ? 'central-europe/' : '')
  const title = showcase ? '中歐，沿水而行 · Central Europe | TripWeave' : '葡萄牙鐵道之旅 · Portugal by Rail | TripWeave'
  const description = showcase ? '跟著小栗走訪中歐 14 天，閱讀雙語故事，離線查看每日路線。 · Explore Central Europe in 14 days with Xiaoli.' :
    '用雙語行程、離線路線與旅行筆記，開始你的葡萄牙之旅。 · Try the open-source bilingual travel guide.'
  const values = {type:'website',title,description,url,image:url+'assets/icon-512.png',site_name:'TripWeave'}
  const meta = Object.entries(values).map(([key,v])=>'<meta property="og:'+key+'" content="'+v+'">').join('\n  ')
  files.set('index.html',Buffer.from(files.get('index.html').toString()
    .replace(/<meta name="description"[^>]*>/, '<meta name="description" content="'+description+'">\n  '+meta)))
}
const images = [trip.logo, trip.cover, ...trip.days.flatMap(day => [day.cover,...day.stops.map(s=>s.image)].filter(Boolean))]
if (trip.assistant) images.push(trip.assistant.image)
if (showcase) images.push('assets/poses.png')
for (const image of new Set(images)) {
  if (!files.get(image)?.length) throw new Error('Missing trip image: src/' + image)
}
// Do not distribute unreferenced photos, editing drafts or exported credentials.
const allowed = new Set(['trip.json','index.html','app.js','sw.js','core.js','guide.js','field.js',
  'wallet.js','wallet.css','memories.js','kit.js','kit.css','vault.js','companion.js','companion.css','install.js','install.css','travel.js','travel.css','audit.js',
  'creator.js','creator.css','ui.css','field.css','showcase.js','showcase.css','icons.js','assets/icon-192.png','assets/icon-512.png', ...images])
for (const name of files.keys()) {
  if (allowed.has(name)) continue
  if (name.startsWith('assets/') && /\.(svg|webp|png|jpg)$/i.test(name)) files.delete(name)
  else throw new Error('Unexpected source file: ' + name)
}
const manifest = {
  id: './', start_url: './', scope: './', display: 'standalone',
  name: showcase ? 'TripWeave · Central Europe' : brand, short_name: showcase ? 'Central Europe' : brand, background_color: '#ffffff',
  theme_color: trip.theme.primary,
  icons: [192, 512].map(size => ({
    src: './assets/icon-' + size + '.png',
    sizes: size + 'x' + size, type: 'image/png', purpose: 'any'
  }))
}
files.set('manifest.webmanifest', Buffer.from(JSON.stringify(manifest, null, 2) + '\n'))
for (const name of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) {
  files.set(name, readFile(join(root, name)))
}

if(showcase) {
  files.set('THIRD_PARTY_NOTICES.md',Buffer.concat([readFile(join(exhibition,'RIGHTS.md')),Buffer.from('\n'),files.get('THIRD_PARTY_NOTICES.md')]))
}
// Check the local static imports used by this app, including re-exports and
// HTML links. Do this after pruning assets but before replacing the preview.
const base = 'https://build.invalid/guide/'
function requiredBy(page, path) {
  const url = new URL(path, new URL(page, base))
  if (url.origin !== new URL(base).origin) return
  if (!url.href.startsWith(base) || !files.get(url.pathname.slice('/guide/'.length))?.length)
    throw Error('Missing local dependency: ' + path + ' referenced by ' + page)
}
for (const [name,bytes] of files) {
  if (!name.endsWith('.js')) continue
  const imports = /(?:^|;)\s*(?:import\b|export\s*(?=[{*]))\s*(?:[^'";\x60]*?\bfrom\s*)?['"](\.{1,2}\/[^'"]+)['"]/gm
  for (const [,path] of bytes.toString().matchAll(imports)) requiredBy(name, path)
}
const tags = /<(?:script|link)\b[^>]*?\s(?:src|href)\s*=\s*['"]([^'"]+)['"]/gi
for (const [,path] of files.get('index.html').toString().replace(/<!--[\s\S]*?-->/g,'').matchAll(tags)) {
  requiredBy('index.html', path)
}
// Hash all resources, including the worker implementation. Moving this build to a
// different host or subdirectory does not change its bytes or its offline URLs.
const names = [...files.keys()].sort()
const hash = createHash('sha256')
for (const name of names) {
  const bytes = files.get(name)
  hash.update(JSON.stringify([name, bytes.length])).update(bytes)
}
const revision = hash.digest('hex')
const assets = names.filter(name => name !== 'sw.js')
// Bind the page to this worker, then checksum the actual bytes that will be
// served. The manifest lives in the worker so a broken cache can be restored.
if (files.has('audit.js')) {
  files.set('audit.js', Buffer.from(files.get('audit.js').toString().replace('__TRIPWEAVE_BUILD__', revision)))
}
const integrity = Object.fromEntries(assets.map(name => [
  name, 'sha256-' + createHash('sha256').update(files.get(name)).digest('base64')
]))
const header = 'const REVISION = ' + JSON.stringify(revision) + '\n' +
               'const ASSETS = ' + JSON.stringify(assets) + '\n' +
               'const INTEGRITY = ' + JSON.stringify(integrity) + '\n'
files.set('sw.js', Buffer.concat([Buffer.from(header), files.get('sw.js')]))

// Never clear an existing preview until the new build passes validation.
rmSync(dist, { recursive: true, force: true })
for (const [name, bytes] of files) {
  const path = join(dist, name)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, bytes)
}
console.log('Built ' + files.size + ' files in dist/ (' + revision.slice(0, 12) + ')')
