import { createHash } from 'node:crypto'
import { lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateTrip } from '../src/core.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const src = join(root, 'src')
const dist = join(root, 'dist')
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
const trip = JSON.parse(files.get('trip.json'))
validateTrip(trip)
const images = [trip.logo, trip.cover, ...trip.days.flatMap(day => day.stops.map(s => s.image))]
if (trip.assistant) images.push(trip.assistant.image)
for (const image of new Set(images)) {
  if (!files.get(image)?.length) throw new Error('Missing trip image: src/' + image)
}
// Do not distribute unreferenced photos, editing drafts or exported credentials.
const allowed = new Set(['trip.json','index.html','app.js','sw.js','core.js','guide.js','field.js',
  'ui.css','field.css','icons.js','assets/icon-192.png','assets/icon-512.png', ...images])
for (const name of files.keys()) {
  if (allowed.has(name)) continue
  if (name.startsWith('assets/') && /\.(svg|webp|png|jpg)$/i.test(name)) files.delete(name)
  else throw new Error('Unexpected source file: ' + name)
}
const brand = typeof trip.brand === 'string' && trip.brand.trim() || 'TripWeave'
const manifest = {
  id: './', start_url: './', scope: './', display: 'standalone',
  name: brand, short_name: brand, background_color: '#ffffff',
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
const header = 'const REVISION = ' + JSON.stringify(revision) + '\n' +
               'const ASSETS = ' + JSON.stringify(assets) + '\n'
files.set('sw.js', Buffer.concat([Buffer.from(header), files.get('sw.js')]))

// Never clear an existing preview until the new build passes validation.
rmSync(dist, { recursive: true, force: true })
for (const [name, bytes] of files) {
  const path = join(dist, name)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, bytes)
}
console.log('Built ' + files.size + ' files in dist/ (' + revision.slice(0, 12) + ')')
