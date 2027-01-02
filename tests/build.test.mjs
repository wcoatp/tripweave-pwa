import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { runInNewContext } from 'node:vm'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const { version } = JSON.parse(readFileSync(join(root, 'package.json')))
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'tripweave-build-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const write = (path, data) => writeFileSync(join(dir, path), data)
  const read = path => readFileSync(join(dir, path))
  for (const path of ['package.json', 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'scripts/build.mjs','scripts/check-trip.mjs',
                      'scripts/release.mjs', 'scripts/serve.mjs', 'src/core.js', 'src/sw.js']) {
    cpSync(join(root, path), join(dir, path))
  }
  const text = { en: 'Examples', 'zh-TW': '範例' }
  const trip = {
    id: 'fixture', brand: 'Sample', title: text, subtitle: text, country: text,
    start: '2031-06-21', timeZone: 'Asia/Taipei', theme: { primary: '#112233', accent: '#998877' },
    logo: 'assets/logo.svg', cover: 'assets/cover.svg', assistant: { image: 'assets/tip.svg', tip: text },
    days: [{ city: text, title: text, stops: [
      { time: '10:00', lat: 1, lng: 1, title: text, text, image: 'assets/stop.svg' }
    ] }]
  }
  mkdirSync(join(dir, 'src/assets'))
  for (const name of ['logo', 'tip', 'cover', 'stop']) write('src/assets/' + name + '.svg', '<svg/>')
  for (const size of [192, 512]) cpSync(join(root, 'src/assets/icon-' + size + '.png'),
    join(dir, 'src/assets/icon-' + size + '.png'))
  write('src/trip.json', JSON.stringify(trip))
  write('src/index.html', '<!doctype html><title>Example</title>')
  write('src/app.js', 'console.log(1)')
  write('.env', 'ignored')
  const run = (script, expected = 0) => {
    const result = spawnSync(process.execPath, ['scripts/' + script + '.mjs'], { cwd: dir, encoding: 'utf8' })
    assert.equal(result.status, expected, result.stderr)
    return result.stderr
  }
  run('build')
  return { dir, read, write, trip, run }
}

test('preview serves only dist at both the root and project subpath', async t => {
  const { dir, read } = fixture(t)
  const { serve } = await import(pathToFileURL(join(dir, 'scripts/serve.mjs')).href)
  async function request(url, method = 'GET') {
    const res = {
      headers: {},
      setHeader(key, value) { this.headers[key] = value },
      writeHead(status, headers) {
        this.status = status
        Object.assign(this.headers, headers)
        return this
      },
      end(body) { this.body = body }
    }
    await serve({ url, method }, res)
    return res
  }
  for (const path of ['/', '/tripweave-pwa/']) {
    const home = await request(path + '?share=1')
    assert.equal(home.status, 200)
    assert.deepEqual(home.body, read('dist/index.html'))
    assert.equal((await request(path + 'sw.js')).headers['Content-Type'], 'text/javascript')
    assert.equal((await request(path + 'manifest.webmanifest')).headers['Content-Type'], 'application/manifest+json')
    assert.equal((await request(path + 'trip.json', 'HEAD')).body, undefined)
    assert.equal((await request(path + 'trip.json', 'PUT')).status, 405)
    for (const file of ['../package.json', '%2e%2e%2fpackage.json', '.env', 'src/trip.json']) {
      assert.equal((await request(path + file)).status, 404)
    }
  }
  assert.equal((await request('/tripweave-pwa')).headers.Location, '/tripweave-pwa/')
})

test('web manifest, matching icon dimensions, deterministic ZIP and checksum', t => {
  const { read, write, run, trip } = fixture(t)
  const manifest = JSON.parse(read('dist/manifest.webmanifest'))
  assert.equal(manifest.scope, './')
  assert.equal(manifest.start_url, './')
  assert.equal(manifest.name, trip.brand)
  assert.equal(manifest.theme_color, trip.theme.primary)
  for (const icon of manifest.icons) {
    const png = read('dist/' + icon.src)
    assert.equal(png.toString('ascii', 1, 4), 'PNG')
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), icon.sizes)
  }
  run('release')
  const name = 'tripweave-pwa-v' + version + '.zip'
  const archive = read('release/' + name)
  const sum = createHash('sha256').update(archive).digest('hex')
  assert.equal(read('release/SHA256SUMS.txt').toString(), sum + '  ' + name + '\n')
  write('dist/stale.txt', 'obsolete')
  run('build')
  run('release')
  assert.deepEqual(read('release/' + name), archive)

  const names = []
  let offset = 0
  while (archive.readUInt32LE(offset) === 0x04034b50) {
    const size = archive.readUInt32LE(offset + 18)
    const nameLength = archive.readUInt16LE(offset + 26)
    const path = archive.toString('utf8', offset + 30, offset + 30 + nameLength)
    names.push(path)
    offset += 30 + nameLength
    assert.deepEqual(archive.subarray(offset, offset + size), read('dist/' + path))
    offset += size
  }
  assert.equal(archive.readUInt32LE(offset), 0x02014b50)
  assert.equal(archive.readUInt32LE(archive.length - 22), 0x06054b50)
  assert.equal(archive.readUInt16LE(archive.length - 12), names.length)
  assert.equal(archive.readUInt32LE(archive.length - 6), offset)
  for (const name of ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'index.html', 'trip.json', 'sw.js']) {
    assert.ok(names.includes(name))
  }
  assert.ok(!names.some(name => name.startsWith('.') || name.startsWith('docs/')))
})

test('a one-stop custom guide uses the same brand and colour before and after installation', t => {
  const { dir, read, write, trip, run } = fixture(t)
  trip.brand = 'Hike </title> "$&" <b>'
  trip.assistant = null
  trip.logo = trip.cover = trip.days[0].stops[0].image
  write('src/trip.json', JSON.stringify(trip))
  const check = spawnSync(process.execPath, ['scripts/check-trip.mjs'], { cwd: dir, encoding: 'utf8' })
  assert.equal(check.status, 0, check.stderr)
  assert.match(check.stdout, /1 day · 1 stop · 1 image \/ 1 天 · 1 站 · 1 張圖片/)
  // Use the actual static placeholders, without importing the whole app into this fixture.
  const head = readFileSync(join(root, 'src/index.html'), 'utf8').split('\n')
    .filter(line => /<title>|name="(description|theme-color)"/.test(line)).join('\n')
  write('src/index.html', head)
  run('build')
  const html = read('dist/index.html').toString()
  assert.ok(html.includes('<title>Hike &lt;/title&gt; &quot;$&amp;&quot; &lt;b&gt;</title>'))
  assert.ok(html.includes('<meta name="theme-color" content="#112233">'))
  assert.ok(!html.includes(trip.brand))
  const manifest = JSON.parse(read('dist/manifest.webmanifest'))
  assert.equal(manifest.name, trip.brand)
  assert.equal(manifest.short_name, trip.brand)
  assert.equal(manifest.theme_color, trip.theme.primary)
  const pages = spawnSync(process.execPath, ['scripts/build.mjs', '--pages'], { cwd: dir, encoding: 'utf8' })
  assert.equal(pages.status, 0, pages.stderr)
  assert.equal(read('dist/index.html').toString(), html)
})

test('a rejected itinerary or stray private file never replaces the last valid preview', t => {
  const { dir, trip, read, write, run } = fixture(t)
  const before = read('dist/sw.js')
  for (const change of [
    obj => { obj.start = 'not a date' },
    obj => { obj.days[0].stops[0].bookingCode = 'private' },
    obj => { obj.edition = 'showcase' },
    obj => { obj.logo = 'assets/missing.svg' },
    obj => { obj.cover = 'assets/missing.svg' },
    obj => { obj.assistant.image = 'assets/missing.svg' },
    obj => { obj.days[0].stops[0].image = 'assets/missing.svg' }
  ]) {
    const altered = structuredClone(trip)
    change(altered)
    write('src/trip.json', JSON.stringify(altered))
    assert.match(run('build', 1), /Invalid trip field|Missing trip image/)
    assert.deepEqual(read('dist/sw.js'), before)
  }
  write('src/trip.json', JSON.stringify({ ...trip, assistant: null }))
  run('build')
  assert.notDeepEqual(read('dist/sw.js'), before)
  write('src/assets/personal.jpg', 'unused image')
  run('build')
  assert.throws(() => read('dist/assets/personal.jpg'), /ENOENT/)
  write('src/credentials.json', '{}')
  assert.match(run('build', 1), /Unexpected source file/)
  rmSync(join(dir, 'src/credentials.json'))
  write('src/backup.zip', 'archive')
  assert.match(run('build', 1), /Unexpected source file/)
})

test('worker scopes its atomic install, offline navigation, cache cleanup and request handling', async t => {
  const { read } = fixture(t)
  for (const scope of ['https://demo.example/', 'https://demo.example/tripweave-pwa/']) {
    const events = {}
    const deleted = []
    const responses = new Map()
    let cacheName, claimed = false
    const self = {
      registration: { scope },
      addEventListener: (event, callback) => { events[event] = callback },
      clients: { claim: async () => { claimed = true } }
    }
    const prefix = 'tripweave:' + scope + '|'
    const caches = {
      async open(name) {
        cacheName = name
        return { keys:async () => [...responses.keys()].map(url=>({url})), addAll(requests) {
          for (const request of requests) {
            assert.equal(request.cache, 'reload')
            assert.equal(request.mode, 'same-origin')
            assert.ok(request.url.startsWith(scope))
            responses.set(request.url, request.url)
          }
        } }
      },
      async keys() { return ['another-app', 'tripweave:' + scope + 'nested/|build', prefix + 'old', cacheName] },
      async delete(name) { deleted.push(name) },
      async match(key, options) {
        assert.equal(options.cacheName, cacheName)
        return responses.get(key)
      }
    }
    runInNewContext(read('dist/sw.js').toString(), { self, caches, URL, Request })
    let pending
    const waitUntil = promise => { pending = promise }
    events.install({ waitUntil })
    await pending
    assert.ok(cacheName.startsWith(prefix))
    assert.ok(responses.has(scope + 'index.html'))
    assert.ok(!responses.has(scope + 'sw.js'))
    events.activate({ waitUntil })
    await pending
    assert.deepEqual(deleted, [prefix + 'old'])
    assert.ok(claimed)
    async function verifyOffline() {
      let ready
      events.message({ data:'tripweave:verify', ports:[{postMessage(value){ready=value}}],waitUntil })
      await pending
      return ready
    }
    assert.equal(await verifyOffline(), true)
    responses.delete(scope+'assets/tip.svg')
    assert.equal(await verifyOffline(), false)

    function get(url, options = {}) {
      let response
      events.fetch({
        request: { url, headers: new Headers(), method: 'GET', ...options },
        respondWith(promise) { response = promise }
      })
      return response
    }
    assert.equal(await get(scope + '?from=share', { mode: 'navigate' }), scope + 'index.html')
    assert.equal(await get(scope + 'trip.json'), scope + 'trip.json')
    assert.equal(get(scope + 'trip.json?draft'), undefined)
    assert.equal(get(scope + 'trip.json', { method: 'POST' }), undefined)
    assert.equal(get(scope + 'trip.json', { headers: new Headers({ range: 'bytes=0-4' }) }), undefined)
    assert.equal(get(scope + 'other/data'), undefined)
    assert.equal(get('https://other.example/trip.json'), undefined)
  }
})
