import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, translator } from '../src/core.js';
import { toolsPage } from '../src/guide.js';
import { icon } from '../src/icons.js';
import { cleanPreferences, companion, displaySettings, poseFor } from '../src/companion.js';

const trip = {
  days: Array.from({length:14},()=>({city:{en:'Lake & Hill','zh-TW':'湖畔 <山城>'}})),
  assistant:{image:'assets/guide.png'}
};
const ctx = {trip,day:8,view:'home',edition:true,phase:'during',t:translator('en')};

test('reading preferences ignore corrupted JSON values and unexpected keys',()=>{
  const defaults = {theme:'system',large:false,contrast:false,mascot:true,motion:true};
  for (const value of [undefined,null,true,'x',[],{theme:'blue',large:'true',contrast:1,mascot:0,motion:null,trip:'x'}]) {
    assert.deepEqual(cleanPreferences(value),defaults);
  }
  const set = {theme:'dark',large:true,contrast:true,mascot:false,motion:false};
  assert.deepEqual(cleanPreferences(set),set);
  assert.equal(cleanPreferences({theme:'light'}).theme,'light');
});

test('the launcher uses the page context without location, time or weather requests',()=>{
  for (const [view,pose] of [['home','wave'],['map','map'],['day','map'],['place','camera'],['journal','camera'],['weather','snow']]) {
    assert.equal(poseFor(view),pose);
    const html = companion({...ctx,view});
    assert.ok(html.includes('data-pose="'+pose+'"'));
    assert.ok(html.includes(pose==='wave'?'assets/guide.png':'assets/poses.png'));
  }
});

for (const lang of ['en','zh-TW']) {
  test(lang+' custom guides explain sample-only weather, branding and public bug reports',()=>{
    const t=translator(lang);
    const local={...ctx,t,icon,esc,edition:false,names:{weather:t('Weather','天氣')},
      heading:()=>'',link:(key,name)=>name || '',
      trip:{...trip,brand:'One <Day>',logo:'assets/logo.svg',assistant:null,weather:false}};
    const page=(view,options={})=>toolsPage({...local,view,...options});
    const label=t('Sample weather','模擬天氣');
    for(const view of ['more','guide','offline','privacy']) {
      const html=page(view);
      assert.ok(html.includes(label),view);
      assert.doesNotMatch(html,/Open-Meteo|Live forecasts|即時預報|查詢當地實際預報/);
    }
    const quick=companion({...local,view:'weather'});
    assert.ok(quick.includes(label+'</a>'));
    assert.ok(quick.includes(t('Check a local forecast','另查當地預報')));
    assert.match(page('about'),/<h2>One &lt;Day&gt;<\/h2>/);
    assert.doesNotMatch(page('about'),/<Day>/);
    assert.ok(page('more').includes(t('Report a TripWeave bug','回報 TripWeave 程式問題')));
    assert.ok(page('more').includes(t('GitHub reports are public','GitHub 回報內容會公開')));
    for(const options of [{edition:true},{trip:{...local.trip,weather:true}}]) {
      assert.match(page('privacy',options),/Open-Meteo/);
      assert.ok(companion({...local,...options,view:'weather'}).includes(local.names.weather+'</a>'));
    }
  });

  test(lang+' shortcuts keep the selected day and offer distinct photo and journal actions',()=>{
    const local = {...ctx,t:translator(lang)};
    const html = companion(local);
    for (const [target,path] of Object.entries({day:'day/8',map:'map/8',journal:'journal/8',weather:'weather/8',install:'install',offline:'offline',credits:'credits'})) {
      assert.ok(html.includes('href="#/'+path+'" data-quick="'+target+'"'));
    }
    assert.match(html,/<button type="button" data-quick="camera">/);
    assert.match(html,/<dialog id="quick-tools" aria-labelledby="helper-title"/);
    assert.doesNotMatch(html,/<山城>|Lake & Hill/);
    assert.ok(html.includes(lang === 'en'?'Lake &amp; Hill':'湖畔 &lt;山城&gt;'));
    assert.ok(displaySettings(local).includes(lang==='en'?'Waving':'招手'));
    for (const id of ['theme','motion','large','mascot','contrast']) {
      assert.ok(displaySettings(local).includes('data-pref="'+id+'"'));
    }
  });
}

test('plain launcher works without the reserved artwork or an assistant',()=>{
  const starter = {...ctx,edition:false,trip:{...trip,assistant:null}};
  for (const html of [companion(starter),companion(ctx,cleanPreferences({mascot:false}))]) {
    assert.doesNotMatch(html,/Xiaoli|小栗|<img|data-pose|poses\.png/);
    assert.match(html,/data-buddy/);
    assert.match(html,/data-quick="camera"/);
  }
  assert.doesNotMatch(companion(starter),/credits|Sample weather/);
  assert.doesNotMatch(displaySettings(starter),/data-pref="mascot"|<img/);
});
