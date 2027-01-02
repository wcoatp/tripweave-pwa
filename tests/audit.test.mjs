import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runInNewContext } from 'node:vm'
import { checkGuide, mountAudit } from '../src/audit.js'

const sri = bytes => 'sha256-' + createHash('sha256').update(bytes).digest('base64')
const base = 'https://example.test/tripweave/'
const live = { 'assets/photo.jpg':'image', 'index.html':'home', 'trip.json':'route' }
const integrity = Object.fromEntries(Object.entries(live).map(([name,data])=>[name,sri(data)]))

function setup() {
  const stored = new Map(Object.entries(live))
  const requests = [], written = []
  const key = url => url.slice(base.length)
  const cache = {
    match: async url => stored.has(key(url)) ? new Response(stored.get(key(url))) : undefined,
    async put(url,response) {
      written.push(key(url))
      stored.set(key(url),await response.text())
    }
  }
  const download = async (url,options) => {
    requests.push([url,options.headers['X-TripWeave-Repair'],options.mode,options.redirect])
    return new Response(live[key(url)])
  }
  const decode = async blob => await blob.text() === 'image'
  const run = options => checkGuide({scope:base,buildId:'r2',integrity,cache,decode,download,...options})
  return {run, cache, stored, requests, written}
}

test('offline audit checks content and decodes even checksum-matching images without fetching',async()=>{
  const {run,stored,requests,written} = setup()
  const progress = []
  assert.deepEqual(await run({progress:(i,n)=>progress.push([i,n])}),{total:3,images:1,fixed:0,issues:[]})
  assert.deepEqual(progress,[[1,3],[2,3],[3,3]])
  stored.set('trip.json','wrong edition')
  stored.delete('index.html')
  assert.deepEqual((await run()).issues,['index.html','trip.json'])
  const result = await run({decode:async()=>{ throw Error('Cannot decode') }})
  assert.equal(result.images,0)
  assert.deepEqual(result.issues,Object.keys(live))
  assert.deepEqual([requests,written],[[],[]])
})

test('repair only fetches damaged assets and keeps verified progress on retry',async()=>{
  const {run,stored,requests,written} = setup()
  stored.delete('index.html')
  stored.set('trip.json','older')
  const first = await run({repair:true,download:async url=>{
    if (url.endsWith('trip.json')) throw Error('Disconnected')
    return new Response('home')
  }})
  assert.deepEqual(first,{total:3,images:1,fixed:1,issues:['trip.json']})
  assert.equal(stored.get('trip.json'),'older')
  assert.deepEqual(await run({repair:true}),{total:3,images:1,fixed:1,issues:[]})
  assert.deepEqual(written,['index.html','trip.json'])
  assert.deepEqual(requests,[[base+'trip.json','r2','same-origin','error']])
  assert.equal((await run({repair:true})).fixed,0)
  assert.equal(requests.length,1)
})

test('untrusted replacement, unreadable photo, quota failure or version switch do not erase cached data',async()=>{
  const {run,cache,stored,written} = setup()
  stored.set('assets/photo.jpg','old')
  const options = {repair:true}
  for (const bad of [new Response('html error'),new Response('image',{status:503})]) {
    assert.deepEqual((await run({...options,download:async()=>bad})).issues,['assets/photo.jpg'])
  }
  assert.deepEqual((await run({...options,decode:async()=>false})).issues,['assets/photo.jpg'])
  const full = {...cache,put:async()=>{throw Error('Storage full')}}
  assert.deepEqual((await run({...options,cache:full})).issues,['assets/photo.jpg'])
  let current = true
  await assert.rejects(run({...options,current:()=>current,download:async()=>{
    current = false
    return new Response('image')
  }}),/Guide changed/)
  assert.equal(stored.get('assets/photo.jpg'),'old')
  assert.deepEqual(written,[])
  const other = {...integrity, '../another-guide/trip.json':sri('route')}
  await assert.rejects(run({integrity:other}),/Invalid guide file/)
})

test('a full check without the right active worker cannot advertise an offline-ready guide',async t=>{
  const fields = new Map()
  const root = { isConnected:true, querySelector(name){
    if (!fields.has(name)) fields.set(name,{dataset:{}})
    return fields.get(name)
  } }
  const serviceWorker = {getRegistration:async()=>({scope:base,active:{}})}
  for (const [key,value] of Object.entries({
    document:{getElementById:()=>root},location:{href:base+'central-europe/'},navigator:{serviceWorker}
  })) {
    const old = Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>old ? Object.defineProperty(globalThis,key,old) : delete globalThis[key])
  }
  let status=true
  mountAudit({t:en=>en,icon:()=>'',verifyOffline:ok=>{status=ok}})
  await fields.get('[data-audit]').onclick()
  assert.equal(status,false)
  assert.equal(fields.get('[data-audit-result]').dataset.state,'error')
  assert.equal(fields.get('[data-audit]').disabled,false)
})

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(),'tripweave-audit-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  for (const name of ['src','scripts/build.mjs','scripts/check-trip.mjs','package.json','LICENSE','THIRD_PARTY_NOTICES.md']) {
    cpSync(new URL('../'+name,import.meta.url),join(dir,name),{recursive:true})
  }
  const build = () => execFileSync(process.execPath,['scripts/build.mjs'],{cwd:dir,stdio:'pipe'})
  build()
  const read = name => readFileSync(join(dir,'dist',name))
  return {dir,read,build}
}
test('missing module, style, re-export and linked script cannot replace the working guide',t=>{
  const {dir,read,build} = fixture(t)
  const before = read('sw.js')
  for (const [name, pattern] of [
    ['install.js',/install\.js referenced by app\.js/],
    ['travel.css',/travel\.css referenced by index\.html/]
  ]) {
    const target = join(dir,'src',name)
    const bytes = readFileSync(target)
    rmSync(target)
    assert.throws(build,pattern)
    assert.deepEqual(read('sw.js'),before)
    writeFileSync(target,bytes)
  }
  for (const [name,extra,pattern] of [
    ['app.js',"export {\n example\n} from './unknown.js';",/unknown\.js referenced by app\.js/],
    ['app.js',"import './other.js';",/other\.js referenced by app\.js/],
    ['index.html','<script src="./missing.js"></script>',/missing\.js referenced by index\.html/]
  ]) {
    const target = join(dir,'src',name)
    const bytes = readFileSync(target)
    writeFileSync(target,bytes+'\n'+extra)
    assert.throws(build,pattern)
    assert.deepEqual(read('sw.js'),before)
    writeFileSync(target,bytes)
  }
})

test('a mixed deployment preserves the v1.1 cache. A verified upgrade replaces only its own scope',async t=>{
  const {read} = fixture(t)
  for (const scope of [base,base+'central-europe/']) {
    const prefix = 'tripweave:'+scope+'|'
    const oldName = prefix+'v1.1.0'
    const other = 'tripweave:'+(scope===base?base+'central-europe/':base)+'|separate'
    const cache = new Map([[oldName,'previous'],[other,'independent']])
    const events = {}
    let mixed = true
    const caches = {
      async open(key) {
        return {
          async addAll(requests) {
            const staged = new Map()
            for (const request of requests) {
              const name = request.url.slice(scope.length)
              const data = mixed && name==='trip.json' ? 'old release' : read(name)
              if (request.integrity !== sri(data)) throw Error('Integrity mismatch')
              staged.set(request.url,data)
            }
            cache.set(key,staged)
          },
          keys:async()=>[...cache.get(key).keys()].map(url=>({url}))
        }
      },
      keys:async()=>[...cache.keys()],
      delete:async key=>cache.delete(key),
      match:async(key,{cacheName})=>cache.get(cacheName).get(key)
    }
    const self = {registration:{scope},clients:{claim:async()=>{}},
      addEventListener(type,callback){events[type]=callback}}
    runInNewContext(read('sw.js').toString(),{URL,Request,self,caches})
    let pending
    const waitUntil = promise=>{pending=promise}
    events.install({waitUntil})
    await assert.rejects(pending,/Integrity mismatch/)
    assert.equal(cache.get(oldName),'previous')
    mixed=false
    events.install({waitUntil})
    await pending
    assert.equal(cache.get(oldName),'previous')
    events.activate({waitUntil})
    await pending
    assert.equal(cache.has(oldName),false)
    assert.equal(cache.get(other),'independent')
    let reply
    const ports = [{postMessage:value=>{reply=value}}]
    events.message({ports,waitUntil,data:'tripweave:verify'})
    await pending
    assert.equal(reply,true)
    events.message({ports,waitUntil,data:'tripweave:audit'})
    assert.ok(read('audit.js').includes(reply.revision))
    const files = cache.get(prefix+reply.revision)
    assert.equal(files.size,Object.keys(reply.integrity).length)
    for (const [name,digest] of Object.entries(reply.integrity)) {
      assert.equal(digest,sri(files.get(scope+name)))
    }
    let response
    const get = headers => events.fetch({
      request:new Request(scope+'trip.json',{headers}),
      respondWith:result=>{response=result}
    })
    get({'X-TripWeave-Repair':reply.revision})
    assert.equal(response,undefined)
    get({})
    assert.deepEqual(await response,read('trip.json'))
  }
})
