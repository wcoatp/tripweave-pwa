import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {translator} from '../src/core.js';
import {shareURL,installURL,installDevice,invitation,reminderDay,installPanel,installSteps} from '../src/install.js';

const sample=JSON.parse(readFileSync(new URL('./fixtures/portugal.json',import.meta.url)));
const root='https://travel.example/guides/sample/';
const incoming=root+'index.html?lang=invalid&utm_source=tracking&openExternalBrowser=1#/place/0/0?private';
const ctx={lang:'zh-TW',view:'place',day:1,stop:1,trip:sample};
const demo={...ctx,edition:true,phase:'during',state:{index:2}};
const apple={userAgent:'Mozilla/5.0 (iPhone) Version/18.0 Mobile Line/15.1.1'};
const pixel={userAgent:'Mozilla/5.0 (Linux; Android 14) Chrome/135.0 Mobile Safari/537.36'};

test('public links preserve the page, chosen language and simulated day without copying unrelated fields',()=>{
  assert.equal(shareURL(demo,incoming),root+'?lang=zh-TW&demo=during&day=3#/place/1/1');
  for(const view of ['day','weather']){
    assert.equal(shareURL({...ctx,lang:'en',view},incoming),root+'?lang=en#/'+view+'/1');
  }
  for(const phase of ['before','after']){
    assert.equal(shareURL({...demo,phase,view:'credits'},incoming),root+'?lang=zh-TW&demo='+phase+'#/credits');
  }
  const long={...sample,days:Array(14).fill(sample.days[0])};
  const lastDay=shareURL({...demo,trip:long,state:{index:13},day:13,stop:0},incoming);
  assert.equal(lastDay,root+'?lang=zh-TW&demo=during&day=14#/place/13/0');
});
test('map links and LINE hand-offs include a valid stop but never a device position',()=>{
  const map={...demo,view:'map',coords:{latitude:1.1234,longitude:2.4567},accuracy:5};
  const line=installDevice(apple,root);
  assert.equal(shareURL(map,incoming),root+'?lang=zh-TW&demo=during&day=3#/map/1/1');
  assert.equal(installURL(map,line,incoming),root+'?lang=zh-TW&demo=during&day=3&openExternalBrowser=1#/map/1/1');
  assert.equal(shareURL({...ctx,view:'map',stop:0},incoming),root+'?lang=zh-TW#/map/1/0');
  for(const stop of [undefined,-1,1.2,sample.days[1].stops.length,'0&private']){
    assert.equal(shareURL({...ctx,view:'map',stop},incoming),root+'?lang=zh-TW#/map/1');
  }
});
test('private views, untrusted routes and unknown language values never enter the shared URL',()=>{
  for(const change of [{day:-1},{day:Infinity},{day:'2'},{view:'journal'},{view:'customize'},{view:'search'},{view:'credits'},{view:'map/1'}]){
    assert.equal(shareURL({...ctx,...change,lang:'en&note=x'},incoming),root+'?lang=en#/home');
  }
  assert.equal(shareURL({...ctx,stop:'0&private'},incoming),root+'?lang=zh-TW#/day/1');
});
test('LINE opens an invitation once eligible, an external browser can resume it, standalone and muted users skip it',()=>{
  const line=installDevice(apple,root);
  assert.deepEqual(line,{line:true,ios:true,mobile:true,attempted:false});
  assert.equal(installDevice({platform:'MacIntel',maxTouchPoints:4},root).ios,true);
  const android=installDevice(pixel,root);
  const external=installDevice(pixel,incoming);
  assert.equal(invitation(android,'day',false,null),false);
  assert.equal(invitation(external,'day',false,null),true);
  assert.equal(invitation(installDevice({},incoming),'home',false,null),false);
  for(const device of [line,external]){
    assert.equal(invitation(device,'place',false,null),true);
    assert.equal(invitation(device,'journal',false,null),false);
    assert.equal(invitation(device,'install',false,null),false);
    assert.equal(invitation(device,'home',true,null),false);
    for(const choice of ['installed','off',reminderDay()]){
      assert.equal(invitation(device,'home',false,choice),false);
    }
  }
});
test('today expires at local midnight even across a year boundary',()=>{
  const line=installDevice(apple,root);
  const before=reminderDay(new Date(2026,11,31,23,59,59));
  const after=reminderDay(new Date(2027,0,1,0,0,1));
  assert.equal(invitation(line,'home',false,before,before),false);
  assert.equal(invitation(line,'home',false,before,after),true);
});
for(const lang of ['en','zh-TW']){
  const t=translator(lang);
  test(lang+' installation illustrations and final instructions use the app icon name',()=>{
    for(const ios of [true,false]){
      const model={lang,t,device:installDevice(pixel,root),step:7,ios};
      for(const step of [5,6,7]){
        const page=installPanel(demo,{...model,step},root);
        assert.match(page,/>Central Europe<\//);
        if(step===7) assert.match(page,lang==='en'?/Look for “Central Europe”/:/請找「Central Europe」圖示/);
      }
      const custom=installPanel({...ctx,trip:{...sample,brand:'  A & B  '}},model,root);
      assert.match(custom,/>A &amp; B<\/span>/);
      assert.doesNotMatch(custom,/Central Europe/);
    }
  });
  test(lang+' iPhone and Android have seven illustrated steps, a fallback and a platform switch',()=>{
    for(const ios of [true,false]){
      const device=installDevice(apple,root);
      const model={lang,t,device,step:1,modal:true,ios};
      const steps=installSteps(t,ios);
      assert.equal(steps.length,7);
      assert.match(steps[3].title,ios?/Safari/:/Chrome/);
      steps.forEach((step,i)=>{
        const page=installPanel(demo,{...model,step:i+1},incoming);
        assert.ok(page.includes(step.title) && page.includes(step.body));
        assert.match(page,/data-ig-platform="ios"/);
        assert.match(page,/data-ig-platform="android"/);
        assert.match(page,/data-ig="external"/);
        assert.match(page,/openExternalBrowser=1#\/place\/1\/1/);
        assert.match(page,/data-copy/);
        assert.match(page,/data-ig="today"/);
        assert.match(page,/data-ig="already"/);
        assert.match(page,/data-ig="off"/);
        assert.ok(page.includes('data-ig-slide="'+(i+1)+'"'));
        assert.doesNotMatch(page,/undefined|utm_source|private/);
      });
      const retry=installPanel(ctx,{...model,device:installDevice(apple,incoming)},root);
      assert.doesNotMatch(retry,/data-ig="external"/);
      assert.match(retry,/data-copy/);
    }
  });
  test(lang+' browser instructions respect preferences, assistant visibility and native installation',()=>{
    const trip={...sample,brand:'<button>',title:{en:'<script>','zh-TW':'<script>'}};
    const model={lang,t,ios:false,step:4,device:installDevice(pixel,root),native:true,preference:'off'};
    const html=installPanel({...ctx,trip,showBuddy:false},model,root);
    assert.doesNotMatch(html,/<script>|<button>|data-ig="external"/);
    assert.equal(html.includes(trip.assistant.image),false);
    assert.match(html,/data-ig="reset"/);
    assert.match(html,/data-install>/);
    assert.equal((html.match(/<details/g)||[]).length,2);
    assert.equal((html.match(/<li>/g)||[]).length,6);
    assert.match(html,/<details open><summary>Android/);
    const standalone=installPanel(ctx,{...model,installed:true},root);
    assert.doesNotMatch(standalone,/data-install>/);
  });
}

test('manual copy from LINE resumes installation at the page being read',()=>{
  const handoff=installURL(demo,installDevice(apple,root),incoming);
  assert.equal(handoff,root+'?lang=zh-TW&demo=during&day=3&openExternalBrowser=1#/place/1/1');
  const browser=installDevice(pixel,handoff);
  assert.ok(invitation(browser,'place',false,null));
  assert.equal(installURL(demo,browser,handoff),shareURL(demo,root));
});
test('accepting a browser prompt is distinct from installation and launching from the home screen',()=>{
  const model={lang:'en',t:translator('en'),ios:false,step:7,device:installDevice(pixel,root)};
  const state=props=>installPanel(ctx,{...model,...props},root).match(/data-install-message>([^<]+)/)[1];
  assert.match(state({accepted:true}),/^Request accepted/);
  assert.match(state({accepted:true,finished:true}),/^Installed\./);
  assert.match(state({installed:true}),/already using/);
});
