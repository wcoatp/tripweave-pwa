import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scenario,preview,companion,rights,creditLine} from '../src/showcase.js'
import {translator,esc} from '../src/core.js'
import {toolsPage} from '../src/guide.js'
import {icon} from '../src/icons.js'
const single={en:'Prague','zh-TW':'布拉格'}
const trip={
  days:Array.from({length:14},()=>({city:single,stops:[{image:'assets/demo.jpg'}]})),
  assistant:{image:'assets/mark.svg'},brand:'Test guide',
  credits:[{author:'A&B',file:'demo.jpg',license:'CC BY 4.0',title:'The <river>',url:'https://commons.wikimedia.org/wiki/File:A.jpg',licenseUrl:'https://creativecommons.org/licenses/by/4.0/'}]
}
test('simulated clock never depends on the date of the viewer',()=>{
  for(const [phase,index,offset,target] of [['before',0,-5,'offline'],['during',6,6,'day/6'],['after',13,14,'journal/13']]){
    const state=scenario(trip,phase)
    assert.deepEqual(state,{index,offset,active:phase==='during'})
    const output=preview({trip,t:translator('en'),state,phase})
    assert.ok(output.includes('href="#/'+target+'"'))
    assert.equal(output.split('aria-pressed="true"').length,2)
    assert.equal(output.split('data-phase=').length,4)
  }
})
for(const lang of ['zh-TW','en']){
  const t=translator(lang)
  const ctx={trip,t,day:0,lang,icon,esc,edition:true,heading:()=>'',link:key=>'['+key+']',names:{}}
  test(lang+' helper follows the selected day and credits preserve source and author',()=>{
    const helper=companion({...ctx,day:8,view:'place',phase:'during'})
    assert.match(helper,/href="#\/journal\/8"/)
    assert.match(helper,/href="#\/map\/8"/)
    assert.match(helper,/aria-labelledby="helper-title"/)
    const info=rights(ctx)
    assert.ok(info.includes('The &lt;river&gt;'))
    assert.ok(info.includes(trip.credits[0].url) && info.includes(trip.credits[0].licenseUrl))
    assert.match(creditLine(ctx),/A&amp;B/)
    const invalid={...trip,credits:[{...trip.credits[0],url:'javascript:void(0)',licenseUrl:'https://example.org/'}]}
    assert.doesNotMatch(rights({...ctx,trip:invalid}),/javascript:|example\.org/)
  })
  test(lang+' maker and online weather belong to the open example only',()=>{
    const more=toolsPage({...ctx,view:'more'})
    assert.match(more,/\[credits\]/)
    assert.doesNotMatch(more,/\[customize\]/)
    assert.doesNotMatch(toolsPage({...ctx,view:'privacy'}),/Open-Meteo/)
    assert.match(toolsPage({...ctx,view:'more',edition:false}),/\[customize\]/)
  })
}
test('default example and static documents stay independent of the showcase',()=>{
  const sample=JSON.parse(readFileSync(new URL('../src/trip.json',import.meta.url)))
  assert.equal(sample.edition,undefined)
  const html=readFileSync(new URL('../src/index.html',import.meta.url),'utf8')
  assert.match(html,/translate="no"/)
})
