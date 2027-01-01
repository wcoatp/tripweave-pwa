import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {validateTrip, translator} from '../src/core.js'
import {scenario, preview, suggestedTime, readPreview, timeline, progress, tripTime, folded, makeIndex,findRows} from '../src/travel.js'
const sample=JSON.parse(readFileSync(new URL('../src/trip.json',import.meta.url)))
const trip={...sample,start:'2030-10-05',days:Array.from({length:14},(_,i)=>sample.days[i%3])}
test('trip preview supports every day and time, including the final evening',()=>{
  const t=translator('zh-TW')
  for(let i=0;i<14;i++){
    const pick=readPreview(new URLSearchParams('demo=during&day='+(i+1)),trip)
    const state=scenario(trip,pick.phase,pick.index)
    assert.deepEqual(state,{index:i,offset:i,active:true})
    const html=preview({trip,state,t,phase:pick.phase})
    assert.ok(html.includes('href="#/day/'+i+'"'))
    assert.ok(html.includes('href="#/place/'+i+'/1"'))
    assert.equal(html.split('<option ').length,15)
    assert.ok(timeline({trip,state,t,clock:'23:59'}).includes('#/journal/'+i))
  }
})
test('links override the tab, inaccessible and malformed days cannot escape the itinerary',()=>{
  const pick=(params,saved)=>readPreview(new URLSearchParams(params),trip,saved)
  assert.deepEqual(pick('demo=during&day=15'),{phase:'during',index:6,clock:''})
  assert.deepEqual(pick('',{day:1,phase:'during',clock:'11:42'}),{phase:'during',index:1,clock:'11:42'})
  assert.deepEqual(pick('demo=during&day=3',{clock:'00:00',day:2}),{phase:'during',index:2,clock:''})
  assert.equal(pick('demo=unknown',{clock:'31:00'}).clock,'')
  assert.equal(scenario(sample,'during',95).index,2)
})
test('local timeline is deterministic at boundaries and on timezone changes',()=>{
  const stops=sample.days[0].stops
  assert.deepEqual(progress(stops,'08:59'),{current:-1,next:0,wait:1})
  assert.deepEqual(progress(stops,'09:00'),{current:0,next:1,wait:150})
  assert.deepEqual(progress(stops,'16:00'),{current:2,next:-1,wait:0})
  assert.equal(suggestedTime([{time:'23:59'}]),'23:59')
  assert.equal(tripTime('Europe/Lisbon',new Date('2030-01-01T00:00Z')),'00:00')
  assert.equal(tripTime('Asia/Taipei',new Date('2030-01-01T00:00Z')),'08:00')
})
test('offline search normalizes accents, phrases and fullwidth names without indexing notes',()=>{
  const idx=makeIndex({...sample,notes:'forbidden',private:'secret'})
  assert.equal(folded('Český Krumlov'),'cesky krumlov')
  for(const phrase of ['Sao Bento','São Bento','D3São Bento','第３天São Bento'])assert.equal(findRows(idx,phrase)[0].day,2)
  assert.equal(findRows(idx,'lisboa')[0].day,0)
  assert.equal(findRows(idx,'Palacio da Pena')[0].stop,2)
  for(const q of ['secret','forbidden','', 'D4','D0'])assert.equal(findRows(idx,q).length,0)
  const invalid=structuredClone(sample)
  invalid.days[0].stops[0].localName={}
  assert.throws(()=>validateTrip(invalid),/localName/)
})
test('date filters match exact days and work in front of a multilingual search',()=>{
  const idx=makeIndex(trip)
  for(const [key,index] of [['10/5',0],['10月7日',2],['10/15',10],['2030-10-17',12],['10/05Lisboa',0],['D7里斯本',6]]){
    assert.deepEqual([...new Set(findRows(idx,key).map(r=>r.day))],[index],key)
  }
  assert.deepEqual(findRows(idx,'2028-10-17'),[])
})
