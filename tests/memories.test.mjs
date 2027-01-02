import test from 'node:test'
import assert from 'node:assert/strict'
import {translator} from '../src/core.js'
import {journalHTML,previewSummary} from '../src/memories.js'
const t=translator('zh-TW')
const trip={start:'2030-10-05',days:[{city:'Day 1'},{city:'Day 2'}]}
test('journal prints in travel order, escapes notes, and excludes unsafe images',()=>{
  const output=journalHTML([{day:1,created:1,text:'<img src=x>',photo:'https://example.org'},
    {day:0,created:4,text:'<a>',photo:'data:image/jpeg;base64,/9j/2Q=='},
    {day:0,created:2,text:'first',photo:''}],{t,trip})
  assert.ok(output.indexOf('first')<output.indexOf('&lt;a&gt;'))
  assert.ok(output.indexOf('Day 1')<output.indexOf('Day 2'))
  assert.match(output,/2030-10-06/)
  assert.match(output,/download="day-1-2.jpg"/)
  assert.doesNotMatch(output,/example.org|<img src=x>/)
})
test('restore preview exposes counts only',()=>{
  const text=previewSummary({records:[{kind:'stay',title:'private'}],notes:[{text:'private',photo:'photo'}]},t)
  assert.doesNotMatch(text,/private|photo/)
  assert.match(text,/筆記照片 1/)
  assert.match(text,/住宿與集合 1/)
})
