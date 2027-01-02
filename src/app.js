import { timing, translator, esc, validateTrip, dateAt, localDate } from './core.js';
import {mountWallet} from './wallet.js';
import {mountMemories} from './memories.js';
import {mountKit} from './kit.js';
import { mountField } from './field.js';
import { icon } from './icons.js';
import { toolsPage, bindTools } from './guide.js';

import {creditLine,rights,fieldNotes} from './showcase.js';
import {phases,scenario,preview,readPreview,validClock,suggestedTime,timeline,mountSearch,tripTime} from './travel.js';
import {mountCompanion,displaySettings} from './companion.js';
import {mountInstall,shareURL} from './install.js';
import {mountAudit} from './audit.js';
const main = document.querySelector('main');
const nav = document.querySelector('nav');
const header = document.querySelector('header');
const key = 'tripweave:' + new URL('.',location.href).pathname + ':language';
let lang = navigator.language.startsWith('zh') ? 'zh-TW' : 'en';
try { if(['en','zh-TW'].includes(localStorage.getItem(key))) lang = localStorage.getItem(key); } catch { /* session only */ }
const params = new URL(location.href).searchParams;
if(['zh-TW','en'].includes(params.get('lang'))) lang=params.get('lang');
let edition=false, phase='before', selected=6, demoTime='', clock='';
let savedPreview={};
const phaseKey=key+':phase';
try {
  const saved=sessionStorage.getItem(phaseKey);
  if(phases.includes(saved)) savedPreview={phase:saved};
  else if(saved) savedPreview=JSON.parse(saved) || {};
} catch { /* no session storage */ }
let trip, t, state, day, stop, view, installPrompt, offline = 'waiting';
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const path = (target, d = day, s = 0) => '#/' + target +
  (['day','place','map','journal','weather','kit','wallet','memories'].includes(target) ? '/' + d : '') + (target === 'place' ? '/' + s : '');
const go = (...args) => { location.hash = path(...args); };
const link = (to, text, glyph, cls='action', d=day) =>
  `<a class="${cls}" href="${path(to,d)}">${icon(glyph)}${text}${cls === 'row' ? icon('chevron') : ''}</a>`;
const num = i => String(i+1).padStart(2,'0');
const date = (i, extra={}) => new Intl.DateTimeFormat(lang, { timeZone:'UTC', month:'short',day:'numeric',...extra })
  .format(new Date(dateAt(trip.start,i)+'T12:00:00Z'));
const dayTitle = i => t('Day '+(i+1),'第 '+(i+1)+' 天');
const heading = (eyebrow,title) => `<div class="eyebrow">${eyebrow}</div><h1>${title}</h1>`;
const localized = val => esc(t(val));
function connection() {
  if (!trip || !t) return;
  const result = offline === 'ready' ? t('Saved offline','已備妥離線行程') :
    offline === 'waiting' ? t('Saving…','準備離線中…') : t('Offline unavailable','尚未備妥離線行程');
  for(const element of document.querySelectorAll('[data-cache]')) element.textContent=result;
  for(const element of document.querySelectorAll('[data-network]')) {
    element.textContent = navigator.onLine ? t('Online','已連線') : t('Offline','離線中');
    element.hidden = navigator.onLine;
  }
}
let auditFailed=false, verification=0;
async function verifyOffline(verified) {
  const id=++verification;
  if(typeof verified==='boolean') auditFailed=!verified;
  if(auditFailed){offline='failed';connection();return;}
  let timer;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration?.active || registration.scope !== new URL('.',location.href).href) throw new Error();
    const {port1,port2}=new MessageChannel();
    const complete = await new Promise(resolve=>{
      timer=setTimeout(()=>resolve(false),5000);
      port1.onmessage=e=>resolve(e.data === true);
      registration.active.postMessage('tripweave:verify',[port2]);
    });
    port1.close();
    if(id===verification) offline=complete?'ready':'failed';
  } catch { if(id===verification)offline='failed'; }
  finally { clearTimeout(timer); connection(); }
}
async function register() {
  try {
    if (!('serviceWorker' in navigator)) throw new Error();
    const reg = await navigator.serviceWorker.register('./sw.js');
    const worker = reg.installing || reg.waiting;
    if (worker) worker.addEventListener('statechange',()=>{
      if(worker.state === 'redundant' && !reg.active) { offline = 'failed'; connection(); }
    });
    // A parent Pages worker may already be ready. Wait for our own scope.
    if (!reg.active && worker && !['activated','redundant'].includes(worker.state)) {
      await new Promise(resolve=>{
        const finish=()=>{clearTimeout(timeout);worker.removeEventListener('statechange',check);resolve();};
        const check=()=>{if(['activated','redundant'].includes(worker.state))finish();};
        const timeout=setTimeout(finish,30000);
        worker.addEventListener('statechange',check);
        check();
      });
    }
    if(!reg.active && !worker) await navigator.serviceWorker.ready;
    await verifyOffline();
  } catch { offline='failed'; }
  connection();
}
function home() {
  const dynamic = edition && phase!=='before';
  const focus = trip.days[state.index];
  const cover = dynamic ? dayCover(focus) : trip.cover;
  const title = dynamic ? (state.active ? localized(focus.city) : t('Looking back','回望旅程')) : localized(trip.title);
  const subtitle = dynamic ? (state.active ? localized(focus.title) : t('From the first walk to the last riverside stop.','從第一天的散步，到最後一次去河邊。')) : localized(trip.subtitle);
  const last = trip.days.length-1;
  const count = trip.days.length;
  const status = edition && phase==='before' ? t('5 days to go · Preview','模擬 · 還有 5 天出發') : state.active ? t('Today · ','今天 · ')+dayTitle(state.index) : state.offset < 0 ?
    t(Math.abs(state.offset)+' day'+(state.offset === -1 ? '' : 's')+' to go','還有 '+Math.abs(state.offset)+' 天出發') : t('Trip complete','旅程已結束');
  return `<div class="hero">
    <img alt="${photoAlt(cover)}" src="${cover}">
    <span class="stamp">${icon('day')}${status}</span>
    <div class="intro">
      <div class="eyebrow">${localized(trip.country)} &nbsp; / &nbsp; ${t(count+' day'+(count===1?'':'s'),count+' 天')}</div>
      <h1>${title}</h1>
      <p>${subtitle}</p>
      <div class="dates">${edition?t('Sample dates · ','示範日期 · '):''}${date(0,{year:'numeric'})}${last ? ' — '+date(last,{year:'numeric'}) : ''}</div>
    </div></div>
    ${edition ? preview({trip,t,phase,state,clock}) : timeline({trip,t,state,clock})}
    <div class="sectionhead"><h2>${t('Day by day','每日行程')}</h2><a href="#/offline" data-cache></a></div>
    <div class="days">${trip.days.map((d,i)=>`<a class="tile${edition && state.offset===i?' current':''}" href="${path('day',i)}">
      <img src="${dayCover(d)}" alt="${photoAlt(dayCover(d))}" loading="lazy">
      <div><div class="eyebrow">${t('Day','第')} ${num(i)}${t('',' 天')} &nbsp; · &nbsp; ${date(i)} ${i===state.offset ? t(' · Today',' · 今天'):''}</div>
      <h3>${localized(d.city)}</h3><span>${localized(d.title)}</span></div>${icon('chevron')}</a>`).join('')}</div>
    ${edition ? `<a class="row" href="#/credits">${icon('info')}${t('Stories & photo credits','故事與影像出處')}${icon('chevron')}</a>` : trip.assistant ? `<a class="hint" href="#/offline"><img src="${trip.assistant.image}" alt="">${localized(trip.assistant.tip)}${icon('chevron')}</a>` : ''}
    <div class="duo">${link('install',t('Install guide','安裝教學'),'phone')}${edition ? portugal() : link('customize',t('Make your own','自訂旅程'),'plus')}</div>`;
}
function portugal(){
  return `<a class="action" href="../">${icon('globe')}${t('Portugal demo','葡萄牙範例')}</a>`;
}
const sampleLabel=()=>edition?`<span class="sample-label">${t('Sample itinerary · Times for illustration only','示範行程 · 時間僅供體驗')}</span>`:'';
const dayCover=d=>d.cover||d.stops[0].image;
const photoAlt=src=>edition?localized(trip.credits.find(c=>'assets/'+c.file===src)?.alt):'';
const banner = src=>`<img class="landscape" src="${src}" alt="${photoAlt(src)}">${edition?creditLine({trip,t,day,image:src,station:view==='place'}):''}`;
function switcher() {
  const current = trip.days[day];
  const options = trip.days.map((d,i)=>`<option value="${i}" ${i===day?'selected':''}>${dayTitle(i)} · ${localized(d.city)} · ${date(i)}</option>`).join('');
  return `${sampleLabel()}<div class="switch"><button type="button" data-step="-1" aria-label="${t('Previous day','前一天')}" ${day===0?'disabled':''}>${icon('back')}</button>
    <select aria-label="${t('Select day','選擇日期')}" id="day">${options}</select>
    <button type="button" data-step="1" aria-label="${t('Next day','後一天')}" ${day===trip.days.length-1?'disabled':''}>${icon('arrow')}</button></div>
    ${view==='day' ? heading((state.offset===day?t('Today · ','今天 · '):'')+date(day,{weekday:'long'})+' · '+localized(current.city),localized(current.title)) : ''}`;
}
function schedule() {
  const d=trip.days[day];
  return `${switcher()}${edition?banner(dayCover(d)):''}
  ${d.intro?`<p class="tw-lead">${localized(d.intro)}</p>`:''}
  ${d.connection?`<aside class="tw-transfer"><strong>${t('Getting here','跨城移動')}</strong> ${localized(d.connection)}</aside>`:''}
  <div class="duo">${link('map',t('Route map','路線地圖'),'map')}${link('weather',t('Weather','天氣'),'sun','action light')}</div>
  ${state.active && state.index===day ? `<div class="tw-today"><small>${edition?t('Simulated time','模擬時間'):t('Local time','當地時間')} · ${clock}</small>${timeline({trip,t,state,clock})}</div>`:''}
  <div class="timeline">${trip.days[day].stops.map((s,i)=>`<a class="stop" href="${path('place',day,i)}"><time>${s.time}</time>
    <div>${edition?'':`<img src="${s.image}" alt="">`}<h3>${localized(s.title)}${icon('chevron')}</h3></div></a>`).join('')}</div>
    ${link('kit',t('Checklist, stays & calendar','待辦、住宿與行事曆'),'check','row')}
    ${link('wallet',t('Expenses & tickets','支出與票券'),'note','row')}
    ${link('journal',t('Write in your journal','記下今天的旅行'),'note','row')}`;
}
function detail() {
  const d=trip.days[day], s=d.stops[stop];
  return `<a class="return" href="${path('day')}">${icon('back')}${dayTitle(day)} · ${localized(d.city)}</a>
    <article>${sampleLabel()}${banner(s.image)}
    ${heading(date(day)+' · '+s.time+' &nbsp; / &nbsp; '+localized(d.city),localized(s.title))}
    ${s.localName && s.localName!==t(s.title) ? `<div class="local-name">${esc(s.localName)}</div>`:''}
    <p>${localized(s.text)}</p>${fieldNotes(s,t)}</article>
    <div class="duo"><a class="action" href="https://www.google.com/maps/search/?api=1&amp;query=${s.lat},${s.lng}" target="_blank" rel="noreferrer">${icon('pin')}Google Maps</a>
    ${link('journal',t('Add a note','寫筆記'),'note','action light')}</div>`;
}
const primary = ['home','day','map','journal','more'];
const secondary = ['create','search','guide','install','offline','customize','changes','privacy','about'];
const positions=new Map();
let lastRoute='', returnTo='', current;
if('scrollRestoration' in history)history.scrollRestoration='manual';
function rememberScenario() {
  try {sessionStorage.setItem(phaseKey,JSON.stringify({phase,day:selected,clock:demoTime}));} catch { /* optional */ }
}
async function askInstall(){
  const event=installPrompt;
  installPrompt=null;
  if(!event)return 'dismissed';
  await event.prompt();
  return (await event.userChoice).outcome;
}
function openCamera(){
  if(view!=='journal'){
    history.pushState(null,'',path('journal'));
    render();
  }
  main.querySelector('[data-camera]')?.click();
}
function render(keep=false) {
  if(!trip) return;
  t = translator(lang);
  state = edition ? scenario(trip,phase,selected) : timing(trip);
  clock=edition?(demoTime||suggestedTime(trip.days[state.index].stops)):tripTime(trip.timeZone);
  const [section,a,b] = location.hash.replace(/^#\//,'').split('/');
  view = [...primary,...secondary,'weather','place','kit','wallet','memories'].includes(section) ? section : !edition && state.active?'day':'home';
  if(edition && section==='credits') view='credits';
  if(edition && view==='customize') view='more';
  const contextDay=secondary.includes(view)||view==='more'||view==='credits';
  const fallback=contextDay && current?current.day:(edition || state.active)?state.index:0;
  day = ['day','map','weather','journal','place','kit','wallet','memories','more'].includes(view) &&
    /^\d+$/.test(a) && +a<trip.days.length ? +a : fallback;
  stop = /^\d+$/.test(b) && +b<trip.days[day].stops.length ? +b : 0;
  const route=path(view,day,stop);
  const expanded=view==='place' && route===lastRoute && main.querySelector('.tw-story')?.open;
  const mapURL = target => '#/map/'+day+'/'+target;
  const selectedMap = view==='place' || (view==='map' && b!==undefined);
  const mapTarget = selectedMap ? mapURL(stop) : path('map');
  if(lastRoute)positions.set(lastRoute,window.scrollY||0);
  if(lastRoute==='#/search' && ['day','place'].includes(view)) returnTo=route;
  else if(lastRoute!==route) returnTo='';
  const y=(keep===true || route!==lastRoute) ? positions.get(route)||0 : 0;
  lastRoute=route;
  const names = { search:t('Search','搜尋'),home:t('Overview','總覽'),day:t('Itinerary','行程'),map:t('Map','地圖'),journal:t('Journal','筆記'),more:t('More','更多'),
    weather:t('Weather','天氣'),kit:t('Trip checklist','行前與住宿'),wallet:t('Expenses & tickets','支出與票券'),memories:t('Memories & backup','回憶與備份'),place:localized(trip.days[day].stops[stop].title),guide:t('Field guide','使用指南'),
    install:t('Install the app','安裝 App'),offline:t('Offline access','離線使用'),customize:t('Make it yours','自訂旅程'),create:t('Build with AI','用 AI 做旅遊 App'),
    changes:t('What’s new','版本紀錄'),privacy:t('Privacy','隱私權'),about:t('About','關於'),credits:t('Credits','影像出處') };
  document.documentElement.lang = lang;
  document.title = (view==='place' ? t(trip.days[day].stops[stop].title) : names[view])+' · '+trip.brand;
  header.innerHTML = `<a href="#/home" class="brand"><img src="${trip.logo}" alt="">${esc(trip.brand)}</a><span data-network hidden></span>
    <a class="tw-find-link" href="#/search" aria-label="${names.search}">${icon('search')}<span>${names.search}</span></a>
    <button type="button" class="language" data-lang>${icon('globe')}${t('繁中','EN')}</button>`;
  const active = (['kit','wallet','memories','credits'].includes(view)||secondary.includes(view))?'more':['weather','place'].includes(view)?'day':view;
  nav.setAttribute('aria-label',t('Main','主要選單'));
  const compact = {home:'Home',day:'Days'};
  const navLabel = n => lang==='en' && compact[n]
    ? `<span class="tw-full">${names[n]}</span><span class="tw-abbr">${compact[n]}</span>`
    : names[n];
  nav.innerHTML = primary.map(n=>`<a href="${n==='map'?mapTarget:n==='more'?'#/more/'+day:path(n)}" ${n===active?'aria-current="page"':''}>${icon(n==='journal'?'note':n)}${navLabel(n)}</a>`).join('');
  const ctx={edition,view,trip,day,lang,t,esc,icon,go,link,names,heading,installed,prompt:installPrompt,
    mapOpening:current?.view!=='map'||current.day!==day,
    state,stop,phase,clock,openCamera,askInstall,verifyOffline,mapTarget,
    onMapSelect(index) {
      if(current!==ctx || ctx.view!=='map' || !Number.isInteger(index) || !trip.days[ctx.day].stops[index])return;
      stop=ctx.stop=index;
      ctx.mapTarget=mapURL(index);
      history.replaceState(history.state,'',ctx.mapTarget);
      for (const link of document.querySelectorAll('nav a[href^="#/map/"],[data-quick="map"]'))link.setAttribute('href',ctx.mapTarget);
      const message=main.querySelector('.tw-share output');
      if(message)message.textContent='';
    }};
  current=ctx;
  if(view==='credits') main.innerHTML=rights(ctx);
  else if(view==='home') main.innerHTML=home();
  else if(view==='search') mountSearch(main,ctx);
  else if(view==='day') main.innerHTML=schedule();
  else if(view==='place'){
    main.innerHTML=detail();
    if(expanded)main.querySelector('.tw-story').open=true;
  }
  else if(['kit','wallet','memories'].includes(view)){
    const context=view==='memories'?`<a class="return" href="#/more">${icon('back')}${names.more}</a>${sampleLabel()}`:switcher();
    main.innerHTML=context+`<h1>${names[view]}</h1><section class="tw-kit"></section>`;
    const display={kit:mountKit,wallet:mountWallet,memories:mountMemories};
    display[view](main.querySelector('.tw-kit'),ctx);
  }
  else if(['map','weather','journal'].includes(view)){
    main.innerHTML=switcher()+`<h1>${names[view]}</h1><section id="field"></section>`;
    mountField(document.querySelector('#field'),ctx);
    if(view==='journal')main.insertAdjacentHTML('beforeend',link('memories',names.memories,'download','row'));
  } else {
    main.innerHTML=toolsPage(ctx);
    if(view==='more')main.querySelector('#display-settings').innerHTML=displaySettings(ctx);
    if(view==='offline')mountAudit(ctx);
    bindTools(ctx);
  }
  if(returnTo===route)main.insertAdjacentHTML('afterbegin',`<a class="return" href="#/search">${icon('back')}${t('Search results','返回搜尋結果')}</a>`);
  if(['day','place','map'].includes(view)){
    main.insertAdjacentHTML('beforeend',`<div class="tw-share"><button class="under" data-public-link>${icon('share')}${t('Copy link to this page','複製這一頁的連結')}</button><output role="status"></output></div>`);
    const button=main.querySelector('[data-public-link]');
    if(typeof navigator.share==='function'){
      const share=document.createElement('button');
      share.className='under';
      share.textContent=t('Share page','分享本頁');
      share.onclick=async()=>{
        try{await navigator.share({title:document.title,url:shareURL(ctx)});}
        catch(e){if(e.name!=='AbortError')button.nextElementSibling.textContent=shareURL(ctx);}
      };
      button.before(share);
    }
    button.onclick=async()=>{
      const url=shareURL(ctx), message=button.nextElementSibling;
      try{await navigator.clipboard.writeText(url);message.textContent=ctx.t('Link copied','已複製連結');}
      catch{message.textContent=url;}
    };
  }
  connection();
  main.focus({preventScroll:true});
  ctx.showBuddy=mountCompanion(ctx);
  window.scrollTo(0,y);
  if(view==='credits' && /^\d+$/.test(a)) main.querySelector('#photo-'+a)?.focus();
  mountInstall(ctx);
}
window.addEventListener('online',connection);
window.addEventListener('offline',()=>{connection(); verifyOffline();});
window.addEventListener('hashchange',()=>render());
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault(); installPrompt=e;
  if(current){current.prompt=e;mountInstall(current);}
});
window.addEventListener('appinstalled',()=>{
  installPrompt=null;
  if(current)current.prompt=null;
});
document.addEventListener('click',event=>{
  const el=event.target.closest('button');
  if(!el) return;
  if(edition && phases.includes(el.dataset.phase)) {
    phase=el.dataset.phase;
    rememberScenario();
    render(true);
    main.querySelector('[data-phase][aria-pressed=true]').focus({preventScroll:true});
  }
  if(el.hasAttribute('data-lang')){
    lang=lang==='en'?'zh-TW':'en';
    try { localStorage.setItem(key,lang); } catch { /* restricted browser */ }
    render(true);
  }
  if(el.dataset.step) go(view,day+Number(el.dataset.step));

});
main.addEventListener('change',e=>{
  const input=e.target;
  if(input.id==='day') go(view,Number(input.value));
  if(!edition)return;
  if(input.matches('[data-preview-day]')){
    selected=Number(input.value);
    demoTime='';
    rememberScenario();
    render(true);
    main.querySelector('[data-preview-day]').focus({preventScroll:true});
  }else if(input.matches('[data-preview-time]')){
    if(!validClock(input.value)){input.value=clock;return;}
    demoTime=clock=input.value;
    rememberScenario();
    main.querySelector('[data-now]').outerHTML=timeline({trip,t,clock,state});
  }
});
// Only update the live journey's clock. Never reset an editor or dialog.
function refreshClock(){
  if(!trip || edition || document.hidden || !['home','day'].includes(view) || document.querySelector('dialog[open]'))return;
  if(localDate(trip.timeZone)!==state.today){render();return;}
  const now=tripTime(trip.timeZone);
  if(now!==clock && main.querySelector('[data-now]')){
    clock=now;
    const stamp=main.querySelector('.tw-today>small');
    if(stamp)stamp.textContent=t('Local time','當地時間')+' · '+clock;
    main.querySelector('[data-now]').outerHTML=timeline({trip,state,t,clock});
  }
}
window.setInterval(refreshClock,15000);
document.addEventListener('visibilitychange',()=>{
  if(trip && !document.hidden) {
    refreshClock();
    if(offline==='ready') verifyOffline();
  }
});
async function start() {
  const res=await fetch('./trip.json');
  if(!res.ok) throw new Error('Trip not found');
  trip=validateTrip(await res.json());
  edition=trip.edition==='showcase' && Array.isArray(trip.credits) && trip.credits.length>=trip.days.length;
  if(edition){
    document.body.classList.add('showcase');
    ({phase,index:selected,clock:demoTime}=readPreview(params,trip,savedPreview));
    rememberScenario();
  }
  // Apply shared parameters on entry only. An old link must not undo later choices.
  const url=new URL(location.href);
  for(const k of ['lang','demo','day'])url.searchParams.delete(k);
  if(url.href!==location.href)try{history.replaceState(history.state,'',url.href);}catch{ /* optional */ }
  for(const [property,value] of Object.entries(trip.theme)) {
    if(['primary','accent'].includes(property)) document.documentElement.style.setProperty('--'+property,value);
  }
  document.querySelector('meta[name="theme-color"]').content=trip.theme.primary;
  render();
  register();
}
start().catch(()=>{
  main.textContent='Could not open this trip. Check trip.json and reconnect. · 行程無法開啟，請確認行程檔與網路連線。';
});
