import { timing, translator, esc, validateTrip, dateAt, localDate } from './core.js';
import { mountField } from './field.js';
import { icon } from './icons.js';
import { toolsPage, bindTools } from './guide.js';

const main = document.querySelector('main');
const nav = document.querySelector('nav');
const header = document.querySelector('header');
const key = 'tripweave:' + new URL('.',location.href).pathname + ':language';
let lang = navigator.language.startsWith('zh') ? 'zh-TW' : 'en';
try { if(['en','zh-TW'].includes(localStorage.getItem(key))) lang = localStorage.getItem(key); } catch { /* session only */ }
let trip, t, state, day, stop, view, installPrompt, offline = 'waiting';
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const path = (target, d = day, s = 0) => '#/' + target +
  (['day','place','map','journal','weather'].includes(target) ? '/' + d : '') + (target === 'place' ? '/' + s : '');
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
async function verifyOffline() {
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
    offline=complete?'ready':'failed';
  } catch { offline='failed'; }
  finally { clearTimeout(timer); connection(); }
}
async function register() {
  try {
    if (!('serviceWorker' in navigator)) throw new Error();
    const reg = await navigator.serviceWorker.register('./sw.js');
    const worker = reg.installing;
    if (worker) worker.addEventListener('statechange',()=>{
      if(worker.state === 'redundant' && !reg.active) { offline = 'failed'; connection(); }
    });
    await navigator.serviceWorker.ready;
    await verifyOffline();
  } catch { offline='failed'; }
  connection();
}
function home() {
  const last = trip.days.length-1;
  const count = trip.days.length;
  const status = state.active ? t('Today · ','今天 · ')+dayTitle(state.index) : state.offset < 0 ?
    t(Math.abs(state.offset)+' day'+(state.offset === -1 ? '' : 's')+' to go','還有 '+Math.abs(state.offset)+' 天出發') : t('Trip complete','旅程已結束');
  return `<div class="hero">
    <img alt="" src="${trip.cover}">
    <span class="stamp">${icon('day')}${status}</span>
    <div class="intro">
      <div class="eyebrow">${localized(trip.country)} &nbsp; / &nbsp; ${t(count+' day'+(count===1?'':'s'),count+' 天')}</div>
      <h1>${localized(trip.title)}</h1>
      <p>${localized(trip.subtitle)}</p>
      <div class="dates">${date(0,{year:'numeric'})}${last ? ' — '+date(last,{year:'numeric'}) : ''}</div>
    </div></div>
    <div class="sectionhead"><h2>${t('Day by day','每日行程')}</h2><a href="#/offline" data-cache></a></div>
    <div class="days">${trip.days.map((d,i)=>`<a class="tile" href="${path('day',i)}">
      <img src="${d.stops[0].image}" alt="" loading="lazy">
      <div><div class="eyebrow">${t('Day','第')} ${num(i)}${t('',' 天')} &nbsp; · &nbsp; ${date(i)} ${i===state.offset ? t(' · Today',' · 今天'):''}</div>
      <h3>${localized(d.city)}</h3><span>${localized(d.title)}</span></div>${icon('chevron')}</a>`).join('')}</div>
    ${trip.assistant ? `<a class="hint" href="#/offline"><img src="${trip.assistant.image}" alt="">${localized(trip.assistant.tip)}${icon('chevron')}</a>` : ''}
    <div class="duo">${link('install',t('Install guide','安裝教學'),'phone')}${link('customize',t('Make your own','自訂旅程'),'plus')}</div>`;
}
function switcher() {
  const current = trip.days[day];
  const options = trip.days.map((d,i)=>`<option value="${i}" ${i===day?'selected':''}>${dayTitle(i)} · ${localized(d.city)} · ${date(i)}</option>`).join('');
  return `<div class="switch"><button type="button" data-step="-1" aria-label="${t('Previous day','前一天')}" ${day===0?'disabled':''}>${icon('back')}</button>
    <select aria-label="${t('Select day','選擇日期')}" id="day">${options}</select>
    <button type="button" data-step="1" aria-label="${t('Next day','後一天')}" ${day===trip.days.length-1?'disabled':''}>${icon('arrow')}</button></div>
    ${view==='day' ? heading((state.offset===day?t('Today · ','今天 · '):'')+date(day,{weekday:'long'})+' · '+localized(current.city),localized(current.title)) : ''}`;
}
function schedule() {
  return `${switcher()}<div class="duo">${link('map',t('Route map','路線地圖'),'map')}${link('weather',t('Weather','天氣'),'sun','action light')}</div>
  <div class="timeline">${trip.days[day].stops.map((s,i)=>`<a class="stop" href="${path('place',day,i)}"><time>${s.time}</time>
    <div><img src="${s.image}" alt=""><h3>${localized(s.title)}${icon('chevron')}</h3></div></a>`).join('')}</div>
    ${link('journal',t('Write in your journal','記下今天的旅行'),'note','row')}`;
}
function detail() {
  const d=trip.days[day], s=d.stops[stop];
  return `<a class="return" href="${path('day')}">${icon('back')}${dayTitle(day)} · ${localized(d.city)}</a>
    <article><img class="landscape" src="${s.image}" alt="">
    ${heading(date(day)+' · '+s.time+' &nbsp; / &nbsp; '+localized(d.city),localized(s.title))}
    <p>${localized(s.text)}</p></article>
    <div class="duo"><a class="action" href="https://www.google.com/maps/search/?api=1&amp;query=${s.lat},${s.lng}" target="_blank" rel="noreferrer">${icon('pin')}Google Maps</a>
    ${link('journal',t('Add a note','寫筆記'),'note','action light')}</div>`;
}
const primary = ['home','day','map','journal','more'];
const secondary = ['guide','install','offline','customize','changes','privacy','about'];
function render() {
  if(!trip) return;
  t = translator(lang);
  state = timing(trip);
  const [section,a,b] = location.hash.replace(/^#\//,'').split('/');
  view = [...primary,...secondary,'weather','place'].includes(section) ? section : state.active?'day':'home';
  day = ['day','map','weather','journal','place'].includes(view) && /^\d+$/.test(a) && +a<trip.days.length ? +a : state.active ? state.index : 0;
  stop = /^\d+$/.test(b) && +b<trip.days[day].stops.length ? +b : 0;
  const names = { home:t('Overview','總覽'),day:t('Itinerary','行程'),map:t('Map','地圖'),journal:t('Journal','筆記'),more:t('More','更多'),
    weather:t('Weather','天氣'),place:localized(trip.days[day].stops[stop].title),guide:t('Field guide','使用指南'),
    install:t('Install the app','安裝 App'),offline:t('Offline access','離線使用'),customize:t('Make it yours','自訂旅程'),
    changes:t('What’s new','版本紀錄'),privacy:t('Privacy','隱私權'),about:t('About','關於') };
  document.documentElement.lang = lang;
  document.title = (view==='place' ? t(trip.days[day].stops[stop].title) : names[view])+' · '+trip.brand;
  header.innerHTML = `<a href="#/home" class="brand"><img src="${trip.logo}" alt="">${esc(trip.brand)}</a><span data-network hidden></span>
    <button type="button" class="language" data-lang>${icon('globe')}${t('繁中','EN')}</button>`;
  const active = secondary.includes(view)?'more':['weather','place'].includes(view)?'day':view;
  nav.setAttribute('aria-label',t('Main','主要選單'));
  nav.innerHTML = primary.map(n=>`<a href="${path(n)}" ${n===active?'aria-current="page"':''}>${icon(n==='journal'?'note':n)}${names[n]}</a>`).join('');
  const ctx={view,trip,day,lang,t,esc,icon,go,link,names,heading,installed,prompt:installPrompt};
  if(view==='home') main.innerHTML=home();
  else if(view==='day') main.innerHTML=schedule();
  else if(view==='place') main.innerHTML=detail();
  else if(['map','weather','journal'].includes(view)){
    main.innerHTML=switcher()+`<h1>${names[view]}</h1><section id="field"></section>`;
    mountField(document.querySelector('#field'),ctx);
  } else {
    main.innerHTML=toolsPage(ctx);
    bindTools(ctx);
  }
  connection();
  main.focus({preventScroll:true});
  window.scrollTo(0,0);
}
window.addEventListener('online',connection);
window.addEventListener('offline',()=>{connection(); verifyOffline();});
window.addEventListener('hashchange',render);
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault(); installPrompt=e;
  if(view==='install') render();
});
window.addEventListener('appinstalled',()=>{
  installPrompt=null;
  if(view==='install') document.querySelector('[data-install-message]').textContent=t('Installed','已安裝');
});
document.addEventListener('click',event=>{
  const el=event.target.closest('button');
  if(!el) return;
  if(el.hasAttribute('data-lang')){
    lang=lang==='en'?'zh-TW':'en';
    try { localStorage.setItem(key,lang); } catch { /* restricted browser */ }
    render();
  }
  if(el.dataset.step) go(view,day+Number(el.dataset.step));
  if(el.hasAttribute('data-install')) installPrompt=null;
});
main.addEventListener('change',e=>{ if(e.target.id==='day') go(view,Number(e.target.value)); });
document.addEventListener('visibilitychange',()=>{
  if(trip && !document.hidden) {
    if((!location.hash || view==='home' || view==='day') && localDate(trip.timeZone)!==state.today) render();
    if(offline==='ready') verifyOffline();
  }
});
async function start() {
  const res=await fetch('./trip.json');
  if(!res.ok) throw new Error('Trip not found');
  trip=validateTrip(await res.json());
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
