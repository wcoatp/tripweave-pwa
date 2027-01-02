import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkTripData, parseTripJSON } from '../scripts/check-trip.mjs'

const project = fileURLToPath(new URL('../',import.meta.url))
const label = {en:'Walk','zh-TW':'散步'}
const day = () => ({
  title:label,city:label,stops:[
    {title:label,time:'09:00',lat:25,lng:121,image:'assets/land.svg',text:label},
    {title:label,time:'10:00',lat:25,lng:121,image:'assets/land.svg',text:label}
  ]
})
const example = () => ({
  id:'walk',brand:'Walk',title:label,subtitle:label,country:label,start:'2030-01-01',timeZone:'Asia/Taipei',
  theme:{primary:'#104040',accent:'#7A2200'},logo:'assets/mark.svg',cover:'assets/land.svg',
  assistant:null,days:[day(),day()]
})

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(),'tripweave-check-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  mkdirSync(join(cwd,'scripts'))
  mkdirSync(join(cwd,'src/assets'),{recursive:true})
  for (const f of ['package.json','scripts/check-trip.mjs','src/core.js']) copyFileSync(join(project,f),join(cwd,f))
  const write = (file,value)=>writeFileSync(join(cwd,file),typeof value==='string'?value:JSON.stringify(value))
  write('src/trip.json',example())
  write('src/assets/mark.svg','<svg/>')
  write('src/assets/land.svg','<svg/>')
  const run = (...args) => {
    const result = spawnSync(process.execPath,['scripts/check-trip.mjs',...args],{cwd,encoding:'utf8'})
    assert.ifError(result.error)
    return result
  }
  return {cwd,write,run}
}

test('check:trip reads a bundled trip or another itinerary without changing either or creating a build',t=>{
  const {cwd,write,run}=fixture(t)
  const trip=example()
  trip.days.length=1
  trip.brand='SENSITIVE'
  write('lesson.json',trip)
  const before=readdirSync(cwd,{recursive:true}).sort()
  for (const [args,count] of [[[],4],[['lesson.json'],2]]){
    const {status,stdout,stderr}=run(...args)
    assert.equal(status,0,stderr)
    assert.match(stdout,new RegExp(count+' stops'))
    assert.match(stdout,/人工核對/)
    assert.doesNotMatch(stdout,/SENSITIVE/)
  }
  assert.deepEqual(readdirSync(cwd,{recursive:true}).sort(),before)
  assert.deepEqual(JSON.parse(readFileSync(join(cwd,'lesson.json'))),trip)
  assert.deepEqual(JSON.parse(readFileSync(join(cwd,'src/trip.json'))),example())
})

test('the starter rejects showcase and unknown fields, including nested private metadata, without echoing them',()=>{
  const trip=example()
  assert.equal(checkTripData(trip),trip)
  for(const field of ['edition','credits'])assert.throws(()=>checkTripData({...trip,[field]:'SENSITIVE'}),/展示專用/)
  const items=[trip,trip.title,trip.theme,trip.days[0],trip.days[1].stops[0],trip.days[1].stops[1].text]
  for(const item of items){
    item.SENSITIVE_KEY='SENSITIVE_VALUE'
    assert.throws(()=>checkTripData(trip),err=>{
      assert.match(err.message,/Unexpected field/)
      assert.doesNotMatch(err.message,/SENSITIVE/)
      return true
    })
    delete item.SENSITIVE_KEY
  }
})

test('the first bad field retains its JSON path plus human-readable day and stop numbers',()=>{
  const trip=example()
  trip.days[1].stops[0].time='SENSITIVE'
  assert.throws(()=>checkTripData(trip),err=>{
    assert.match(err.message,/days\[1\]\.stops\[0\]\.time.*第 2 天.*第 1 站/)
    assert.match(err.message,/HH:MM/)
    assert.doesNotMatch(err.message,/SENSITIVE/)
    return true
  })
  trip.days[1].stops[0]=null
  assert.throws(()=>checkTripData(trip),/days\[1\]\.stops\[0\].*Day 2.*Stop 1/)
})

test('the JSON reader rejects duplicate keys, escaped duplicates, broken UTF-8 and extra prose without quoting input',()=>{
  for(const text of ['{"name":"x","name":"SENSITIVE"}','{"a":[{"a":1,"\\u0061":2}]}']){
    assert.throws(()=>parseTripJSON(text),/Duplicate JSON key/)
  }
  const data=[{title:'{"secret": "end"}',nested:{title:'same name'}},{title:'"name":'}]
  assert.deepEqual(parseTripJSON(Buffer.from(JSON.stringify(data))),data)
  assert.throws(()=>parseTripJSON(Buffer.from([0x22,0xc2,0x22])),/UTF-8/)
  assert.throws(()=>parseTripJSON('Here is SENSITIVE'),err=>!err.message.includes('SENSITIVE')&&/JSON/.test(err.message))
})

test('unknown paths, missing, wrong-case, empty and linked images cannot pass the check',t=>{
  const {cwd,write,run}=fixture(t)
  write('src/assets/empty.svg','')
  if(process.platform!=='win32')symlinkSync('mark.svg',join(cwd,'src/assets/link.svg'))
  for(const file of ['Land.svg','empty.svg','link.svg','SENSITIVE.svg','../mark.svg']){
    const trip=example()
    trip.days[1].stops[1].image='assets/'+file
    write('test.json',trip)
    const {status,stderr}=run('test.json')
    assert.equal(status,1)
    assert.match(stderr,/days\[1\]\.stops\[1\]\.image/)
    assert.doesNotMatch(stderr,/SENSITIVE/)
  }
  const missing=run('SENSITIVE.json')
  assert.equal(missing.status,1)
  assert.doesNotMatch(missing.stderr,/SENSITIVE/)
})
