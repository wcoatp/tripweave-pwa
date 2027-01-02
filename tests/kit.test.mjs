import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {calendar} from '../src/kit.js'
import {translator} from '../src/core.js'
import {shareURL} from '../src/install.js'
const trip=JSON.parse(readFileSync(new URL('./fixtures/portugal.json',import.meta.url)))
for(const lang of ['en','zh-TW'])test(lang+' calendar preserves local days, folds UTF-8 and cannot inject events',()=>{
  const copy=structuredClone(trip)
  copy.days[0].title[lang]='試'.repeat(70)+'\r\nBEGIN:VEVENT,;'
  copy.start='2028-02-28'
  const ics=calendar({t:translator(lang),trip:copy,edition:true},new Date('2026-05-01T08:00:00Z'))
  assert.ok(ics.split('\r\n').every(line=>Buffer.byteLength(line)<=75))
  assert.equal(ics.split('\r\nBEGIN:VEVENT\r\n').length,4)
  assert.match(ics,/DTSTART;VALUE=DATE:20280229\r\nDTEND;VALUE=DATE:20280301/)
  assert.ok(ics.replaceAll('\r\n ','').includes('試'.repeat(70)+'\\nBEGIN:VEVENT\\,\\;'))
  assert.match(ics,/\[Sample\]|\[示範\]/)
})
test('private tools and query parameters never travel in a shared link',()=>{
  for(const view of ['kit','wallet','memories','backup'])
    assert.equal(shareURL({lang:'en',view,day:0,trip},'https://example.org/?where=home#/kit/0'),'https://example.org/?lang=en#/home')
})
