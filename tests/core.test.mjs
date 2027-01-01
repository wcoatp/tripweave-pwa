import test from 'node:test';
import assert from 'node:assert/strict';
import { dateAt, localDate, timing, esc, translator, validateTrip } from '../src/core.js';
import { toolsPage } from '../src/guide.js';
import { icon } from '../src/icons.js';
import { readFileSync } from 'node:fs';
const sample=JSON.parse(readFileSync(new URL('../src/trip.json',import.meta.url)));
const text={ en:'City', 'zh-TW':'城市' };
const stop={ title:text,text,time:'12:00',lat:25,lng:121,image:'assets/test.svg' };
const day={ city:text,title:text,stops:[stop] };
const example={
  brand:'Rail',id:'rail',timeZone:'Europe/Lisbon',title:text,country:text,subtitle:text,start:'2027-03-27',
  logo:stop.image,cover:stop.image,theme:{primary:'#312abc',accent:'#125432'},assistant:null,days:[day,day,day]
};
test('bundled trip validates',()=>assert.equal(validateTrip(sample),sample));
test('civil days across DST, leap days, new year, UTC midnight and trip boundaries',()=>{
  assert.equal(dateAt('2028-02-28',1),'2028-02-29');
  assert.equal(dateAt('2027-12-31',1),'2028-01-01');
  const at=stamp=>timing(example,new Date(stamp));
  assert.equal(at('2027-03-26T23:59:59Z').offset,-1);
  assert.equal(at('2027-03-27T00:00:00Z').index,0);
  assert.equal(at('2027-03-28T22:59:59Z').index,1);
  assert.equal(at('2027-03-28T23:00:00Z').index,2);
  assert.equal(at('2027-03-29T23:00:00Z').active,false);
  assert.equal(localDate('Asia/Taipei',new Date('2027-03-28T16:00:00Z')),'2027-03-29');
  assert.equal(localDate('UTC',new Date('0099-01-01T00:00:00Z')),'0099-01-01');
});
test('variable trip length, optional tip and weather switch',()=>{
  for(const count of [1,14,31,366]) validateTrip({...example,weather:false,days:Array(count).fill(day)});
  assert.throws(()=>validateTrip({...example,days:Array(367).fill(day)}));
  assert.throws(()=>validateTrip({...example,start:'9999-12-31'}));
});
test('reject invalid dates, zones, coordinates, paths, colors and schedules',()=>{
  for(const change of [
    { start:'2027-02-29' }, { start:'2000-13-02' }, { start:['2027-01-01'] },{timeZone:'Planet/Mars'},
    { id:'../private' },{ weather:'false' },{title:{en:'Hi'}},{cover:'assets/../photo.jpg'},
    { logo:'https://example.org/pixel.png' },{ theme:{primary:'red',accent:'#222222'} },
    { days:[] },{ days:[{...day,stops:[]}] },{ assistant:{} }
  ]) assert.throws(()=>validateTrip({...example,...change}));
  for(const change of [{lat:-91},{lng:181},{lat:'0'},{time:'24:00'},{time:'09:30'},{time:['19:00']},{image:'assets/x.svg?1'}]) {
    assert.throws(()=>validateTrip({...example,days:[{...day,stops:[stop,{...stop,...change}]}]}));
  }
});
test('localized text fallback and escaping',()=>{
  assert.equal(translator('en')(text),'City');
  assert.equal(translator('zh-TW')(text),'城市');
  assert.equal(translator('zh-TW')('Old town','老街'),'老街');
  assert.equal(translator('pt-PT')(text),'City');
  assert.equal(esc('<img a="&">'), '&lt;img a=&quot;&amp;&quot;&gt;');
});
test('customizer treats authored markup as text, both languages contain usable controls',()=>{
  for(const lang of ['en','zh-TW']){
    const trip={...example,brand:'<script>',title:{en:'"><x>','zh-TW':'<b>'}};
    const html=toolsPage({trip,lang,view:'customize',t:translator(lang),icon,esc,names:{customize:'Trip'},heading:v=>v});
    assert.doesNotMatch(html,/<script>|<x>|<b>/);
    assert.match(html,/type="date"/);
    assert.match(html,/trip.json/);
  }
});
