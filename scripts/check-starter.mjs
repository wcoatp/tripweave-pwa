// Upstream release rehearsal. Use only the unpacked kit in a fresh directory.
// Custom guides do not need the Portugal sample or these release checks.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { Script } from 'node:vm'
import { tmpdir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('../',import.meta.url))
const tag = 'v' + JSON.parse(readFileSync(join(root,'package.json'))).version
const starter = 'tripweave-starter-' + tag + '.zip'
const deployment = 'tripweave-pwa-' + tag + '.zip'
const bundle = join(root,'release',starter)
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex')
const checksum = path => sha(path) + '  ' + path.split(sep).at(-1) + '\n'
assert.equal(readFileSync(join(root,'release/SHA256SUMS.txt'),'utf8'),
  checksum(join(root,'release',deployment)) + checksum(bundle))
const files = execFileSync('unzip',['-Z1',bundle],{encoding:'utf8'}).trim().split('\n')
assert.equal(new Set(files).size,files.length)
for (const path of files) {
  assert.ok(path === '.gitignore' || path.split('/').every(part=>/^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(part)),path)
  assert.doesNotMatch(path,/^(display|central-europe|dist|release|node_modules)\/|\.(jpe?g|gif)$|\/(guide|poses)\.png$/i)
}
for (const path of ['START-HERE.html','START-HERE.md','LICENSE','THIRD_PARTY_NOTICES.md','src/trip.json','src/creator.js',
  'src/creator.css','examples/trip.json','package-lock.json','scripts/check-trip.mjs']) assert.ok(files.includes(path),path)
for (const suffix of ['','.zh-TW']) {
  for (const name of ['docs/AI_GUIDE','docs/TRIP_BRIEF','examples/trip-brief']) {
    assert.ok(files.includes(name+suffix+'.md'))
  }
}
for (const test of readdirSync(join(root,'tests')).filter(f=>f.endsWith('.test.mjs'))) {
  assert.ok(files.includes('tests/'+test),'Missing test '+test)
}

const dir = mkdtempSync(join(tmpdir(),'tripweave-starter-'))
const read = path => readFileSync(join(dir,path),'utf8')
const json = path => JSON.parse(read(path))
const load = name => import(pathToFileURL(join(dir,'dist',name)))
const npm = (...args) => {
  try { return execFileSync('npm',args,{cwd:dir,encoding:'utf8',stdio:'pipe'}) }
  catch(error) { process.stderr.write(error.stdout || ''); throw error }
}
try {
  execFileSync('unzip',['-q',bundle,'-d',dir])
  for(const file of files.filter(name=>name.endsWith('.md'))) {
    for(const [,url] of read(file).matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
      if (/^[a-z]+:/i.test(url)) continue
      const target = resolve(dir,dirname(file),url)
      assert.ok(target.startsWith(dir+sep) && files.includes(target.slice(dir.length+1)),file+' → '+url)
    }
  }
  assert.equal(json('src/trip.json').id,'portugal-by-rail')
  assert.equal(read('src/trip.json'),read('tests/fixtures/portugal.json'))
  assert.ok(read('src/creator.js').includes('/releases/download/'+tag+'/'+starter))
  npm('ci','--ignore-scripts','--offline')
  npm('run','check:trip','--','examples/trip.json')
  copyFileSync(join(dir,'examples/trip.json'),join(dir,'src/trip.json'))
  npm('run','check:trip')
  const log = npm('run','release')
  assert.equal(read('dist/trip.json'),read('examples/trip.json'))
  const trip = json('dist/trip.json')
  assert.equal(trip.id,'harbour-walk-2027')
  assert.equal(trip.start,'2027-09-18')
  assert.equal(trip.timeZone,'Europe/Lisbon')
  assert.deepEqual(trip.days.map(d=>d.stops.length),[2,2])
  assert.equal(trip.assistant,null)
  assert.equal(trip.weather,false)
  assert.equal(trip.edition,undefined)
  const manifest = json('dist/manifest.webmanifest')
  assert.equal(manifest.name,trip.brand)
  assert.equal(manifest.start_url,'./')
  const worker = read('dist/sw.js')
  for(const file of ['trip.json','creator.js','creator.css',...trip.days.flatMap(d=>d.stops.map(s=>s.image))]) {
    assert.ok(worker.includes('"'+file+'"') && readFileSync(join(dir,'dist',file)).length,file)
  }
  const {makeIndex,findRows} = await load('travel.js')
  const {translator,esc} = await load('core.js')
  const {fieldNotes} = await load('showcase.js')
  const index = makeIndex(trip)
  const page = read('START-HERE.html')
  const {creatorPrompt} = await load('creator.js')
  assert.equal(page.match(/<details>/g)?.length,10)
  assert.ok(page.includes("default-src 'none'"))
  assert.doesNotMatch(page,/\b(?:href|src)="https?:/i)
  new Script(page.match(/<script>([\s\S]*?)<\/script>/)[1])
  for(const lang of ['zh-TW','en']) for(const mode of ['project','chat']) for(const style of ['simple','illustrated']) {
    const prompt = esc(creatorPrompt(translator(lang),{mode,style}))
    assert.ok(page.includes('>'+prompt+'</textarea>'),[lang,mode,style].join('/'))
  }
  const stop = trip.days[1].stops[0]
  for (const [lang,query] of [['zh-TW','第2天 聖本篤'],['en','D2 Sao Bento']]) {
    const [match] = findRows(index,query)
    assert.equal(match?.date,'2027-09-19')
    assert.equal(match.stop,0)
    const html = fieldNotes(stop,translator(lang))
    assert.ok(html.includes(esc(stop.source)))
    for (const key of ['story','tip','shot']) assert.ok(html.includes(esc(stop[key][lang])))
  }
  assert.equal(read('release/SHA256SUMS.txt'),checksum(join(dir,'release',deployment)))
  const deployed = execFileSync('unzip',['-p',join(dir,'release',deployment),'trip.json'],{encoding:'utf8'})
  assert.equal(deployed,read('examples/trip.json'))
  console.log('Starter OK ·',files.length,'files · 2 days · 4 stops · bilingual search and stories ·',
    log.split('\n').find(line=>/pass \d+/.test(line))?.trim() || 'release passed')
} finally {
  rmSync(dir,{recursive:true,force:true})
}
