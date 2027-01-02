// Build links from the public view model, never the raw hash or tracking parameters.
// Installation help can remember the last public page, but not a journal or search.
import {esc, translator} from './core.js';
import {icon} from './icons.js';

const routes = ['home','day','place','map','weather','credits'];
const phases = ['before','during','after'];
const indexIn = (n,list) => Number.isInteger(n) && n>=0 && n<list.length;
function publicRoute({view,day,stop,trip,edition}) {
  if(view==='credits' && edition) return '#/credits';
  if(!['day','place','map','weather'].includes(view) || !indexIn(day,trip.days)) return '#/home';
  if(view==='map' && indexIn(stop,trip.days[day].stops)) return '#/map/'+day+'/'+stop;
  if(view!=='place') return '#/'+view+'/'+day;
  return indexIn(stop,trip.days[day].stops) ? '#/place/'+day+'/'+stop : '#/day/'+day;
}
export function shareURL(ctx, href=location.href) {
  const url=new URL('.',href);
  url.username=url.password='';
  url.searchParams.set('lang',ctx.lang==='zh-TW'?'zh-TW':'en');
  if(ctx.edition && phases.includes(ctx.phase)) {
    url.searchParams.set('demo',ctx.phase);
    if(ctx.phase==='during' && indexIn(ctx.state?.index,ctx.trip.days)) {
      url.searchParams.set('day',String(ctx.state.index+1));
    }
  }
  url.hash=publicRoute(ctx);
  return url.href;
}

// The guided hand-off is distinct from sharing a public page. Consuming the
// one-time flag in a browser continues the instructions at the correct step.
export function installURL(ctx,device,href) {
  const url=new URL(shareURL(ctx,href));
  if(device.line) url.searchParams.set('openExternalBrowser','1');
  return url.href;
}

export function installDevice({userAgent='',platform='',maxTouchPoints=0},href) {
  const ios=/iPhone|iPad|iPod/i.test(userAgent) || (platform==='MacIntel' && maxTouchPoints>1);
  const line=/\bLine\//i.test(userAgent);
  const attempted=new URL(href).searchParams.get('openExternalBrowser')==='1';
  return {ios, line, attempted, mobile:ios || /Android/i.test(userAgent)};
}

// Use the device's civil day, not the destination's simulated date or UTC.
export function reminderDay(now=new Date()) {
  return [now.getFullYear(),now.getMonth()+1,now.getDate()].join('-');
}
export function invitation(device,view,installed,preference,today=reminderDay()) {
  return !installed && !['off','installed',today].includes(preference) &&
    routes.includes(view) && (device.line || (device.mobile && device.attempted));
}
function read(key) {
  try { const saved=sessionStorage.getItem(key); if(saved!==null) return saved; } catch { /* blocked */ }
  try { return localStorage.getItem(key); } catch { return null; }
}
function remember(key,value) {
  try { localStorage.setItem(key,value); }
  catch { try { sessionStorage.setItem(key,value); } catch { /* blocked */ } return false; }
  try { sessionStorage.removeItem(key); } catch { /* blocked */ }
  return true;
}

export function installSteps(t,ios) {
  return [
    [t('Take the link with you','帶著連結離開 LINE'),
      ios ? t('Try opening the link outside LINE. Still here? Copy the link, then switch to Safari.','先試著用外部瀏覽器開啟。若仍在 LINE，請複製網址，再切換到 Safari。')
        : t('Try opening the link outside LINE. Still here? Copy the link, then switch to Chrome.','先試著用外部瀏覽器開啟。若仍在 LINE，請複製網址，再切換到 Chrome。')],
    [ios ? t('Open Safari','打開 Safari') : t('Open Chrome','打開 Chrome'),
      t('Tap the address bar, then press and hold until the paste menu appears.','點一下網址列，再長按到出現貼上選單。')],
    [t('Paste and open','貼上網址並開啟'),
      t('Paste the copied link and tap Go. When the guide appears, continue here.','貼上剛才複製的網址，點「前往」。看到行程後再繼續。')],
    ios ? ['share',t('Tap Share in Safari','在 Safari 點「分享」'),
      t('Look for the square with an up arrow. If you don’t see it, check the More menu.','找方框加向上箭頭的圖示。若沒看到，先點工具列的「更多」。')]
      : ['dots',t('Open Chrome’s menu','開啟 Chrome 選單'),
      t('Tap the three dots beside the address bar. If Install now appears here, you can use it instead.','點網址列旁邊的三點。若此頁出現「立即安裝」，也可直接點選。')],
    ios ? ['plus',t('Add to Home Screen','加入主畫面'),
      t('Scroll down in the share sheet. If needed, use Edit Actions to add this option.','往下滑動分享選單。找不到時，可到「編輯動作」加回這個選項。')]
      : ['download',t('Choose Install app','選擇安裝應用程式'),
      t('Look under Install and create shortcut or Add to Home screen. The wording varies.','在「安裝並建立捷徑」或「加到主畫面」裡找「安裝」。不同版本名稱可能不同。')],
    ios ? ['check',t('Confirm Add','確認加入'),
      t('Keep Open as Web App on if offered, then tap Add.','若有「打開為網頁 App」選項，請保持開啟，再點「加入」。')]
      : ['check',t('Confirm Install','確認安裝'),
      t('Tap Install to confirm. A shortcut alone may still open the guide in the browser.','點「安裝」確認。若只能建立捷徑，開啟時可能仍會顯示瀏覽器。')],
    [t('Open the new icon','點一下新圖示'),
      t('Use the Home Screen icon like any app. Check Offline access in that same window before travelling.','以後就像一般 App，從主畫面點一下就能開啟。出發前在同一個視窗確認離線檔案。')]
  ].map(([a,b,c])=>c ? {glyph:a,title:b,body:c} : {title:a,body:b});
}

// Crop the active guide's own artwork into a browser illustration. No visitor
// screenshot, OS branding, remote image or content from another guide is needed.
function picture({trip,t,ios,step,url,brand}) {
  const site=esc(new URL(url).host);
  const mark='<img src="./assets/icon-192.png" alt="">';
  const button=label=>'<b class="ig-highlight">'+label+'</b>';
  const cover='<div class="ig-cover"><img alt="" src="'+esc(trip.cover)+'"><strong>'+esc(t(trip.title))+'</strong></div>';
  const address='<span class="ig-address">'+site+'/…</span>';
  const bar=inside=>'<div class="ig-bar">'+inside+'</div>';
  const box=inside=>'<div class="ig-box">'+inside+'</div>';
  const paste=t('Paste','貼上');
  switch(step){
    case 1: return cover+bar(address+button(t('Copy link','複製網址')));
    case 2: return bar(icon('globe')+button(t('Address bar','網址列')))+bar('<span class="ig-callout">'+paste+'</span>');
    case 3: return bar(address+button(t('Go','前往')+icon('arrow')))+cover;
    case 4: return ios ? cover+bar(icon('back')+address+button(icon('share'))) : bar(address+button(icon('dots')))+cover;
    case 5: return box(bar(mark+'<strong>'+brand+'</strong>')+bar(button((ios ? icon('plus') : icon('download'))+
      (ios ? t('Add to Home Screen','加入主畫面') : t('Install app','安裝應用程式')))));
    case 6: return box(bar(mark+'<strong>'+brand+'</strong>')+bar(t('Cancel','取消')+button(ios?t('Add','加入'):t('Install','安裝'))));
    case 7: return '<div class="ig-screen"><i></i><span>'+mark+brand+'</span><i></i></div>';
  }
}

function summary(t,ios,open) {
  const steps=installSteps(t,ios).slice(3,6);
  return '<details'+(open?' open':'')+'><summary>'+(ios?'iPhone · Safari':'Android · Chrome')+
    '</summary><ol class="steps">'+steps.map(s=>'<li><span>'+icon(s.glyph)+'</span><div><strong>'+s.title+'</strong><p>'+s.body+'</p></div></li>').join('')+'</ol></details>';
}

function banner(ctx,{t,ios,step,lang,device,modal}) {
  const showMascot=ctx.showBuddy!==false && ctx.trip.assistant;
  const guide=showMascot && ctx.edition ? t('Xiaoli’s guide','小栗圖解') : t('Install guide','圖解安裝');
  const badge=showMascot ? ctx.trip.assistant.image : ctx.trip.logo;
  const platform=(name,label)=>'<button data-ig-platform="'+name+'" aria-pressed="'+(ios===(name==='ios'))+'">'+label+'</button>';
  return '<div class="ig-head"><img src="'+esc(badge)+'" alt=""><strong id="ig-title">'+guide+'</strong>'+
    (modal?'<button data-ig="lang">'+(lang==='en'?'繁中':'EN')+'</button><button data-ig="close" autofocus aria-label="'+t('Close','關閉')+'">'+icon('close')+'</button>':'')+
    '</div><div class="ig-platform">'+platform('ios','iPhone · Safari')+platform('android','Android · Chrome')+'</div>'+
    (step===1?'<p class="ig-lead">'+t('Save this guide to your Home Screen and open it like an app.','把行程加到主畫面，以後就像一般 App，點圖示即可開啟。')+'</p>':'')+
    (step===4 && device.attempted && !device.line ? '<p class="ig-lead">'+t('Already in your browser? Start here.','已在瀏覽器開啟？從這一步開始。')+'</p>' : '');
}
function slide(ctx,model,url) {
  const {t,ios,step}=model;
  const s=installSteps(t,ios)[step-1];
  // Match the manifest short_name shown below the installed icon.
  const brand=esc(ctx.edition?'Central Europe':ctx.trip.brand.trim() || 'TripWeave');
  const name=step===7 ? t(' Look for “'+brand+'”.','請找「'+brand+'」圖示。') : '';
  return '<div class="ig-slide" data-ig-slide="'+step+'"><div class="ig-pic" aria-hidden="true">'+picture({...ctx,t,ios,step,url,brand})+'</div>'+
    '<small>'+t('Illustration','操作示意')+' · '+(ios?'Safari':'Chrome')+'</small>'+
    '<div aria-live="polite" aria-atomic="true"><h3><span>'+step+' / 7</span> '+s.title+'</h3><p>'+s.body+name+'</p></div></div>';
}

export function installPanel(ctx,model,href) {
  const {t,ios,step,modal,device,lang,preference,native,installed,unavailable}=model;
  const url=installURL({...ctx,...model.origin,lang},device,href);
  const offer=device.line && !device.attempted;
  const optOut=preference==='off' || preference==='installed' || preference===reminderDay();
  const status=installed ? t('You’re already using the app.','已從 App 開啟。') :
    model.finished ? t('Installed. Look for the new icon on your Home Screen.','已安裝，請到主畫面找新圖示。') :
    model.accepted ? t('Request accepted. Check your Home Screen for the new icon.','已接受安裝要求，請到主畫面確認是否出現圖示。') :
    native ? '<button class="ig-cta" data-install>'+icon('download')+t('Install now','立即安裝')+'</button>' : '';
  const next=step===7 ? (modal?t('View trip','直接看行程'):t('Start over','重新看圖解')) : t('Next','下一步');
  const pause='<button data-ig="today">'+t('Skip today','今日不再提醒')+'</button>'+
    '<button data-ig="off">'+t('Don’t remind me','以後都不提醒')+'</button>'+
    '<button data-ig="already">'+t('Already installed','我已經安裝了')+'</button>';
  const resume='<button data-ig="reset">'+t('Turn reminders back on','恢復安裝提醒')+'</button>';
  const tools='<div class="ig-actions">'+(offer?
    '<a class="ig-cta" data-ig="external" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+t('Open in browser','用外部瀏覽器開啟')+' ↗</a>' : '')+
    '<button data-copy class="ig-copy">'+t('Copy link','複製網址')+'</button></div><div data-copy-result role="status"></div>';
  return banner(ctx,model)+'<div role="status" data-install-message>'+status+'</div>'+
    slide(ctx,model,url)+(device.line || step<=3 ? tools : '')+
    '<div class="ig-turn"><button data-ig="prev"'+(step===1?' disabled':'')+'>'+icon('back')+t('Back','上一步')+'</button>'+
    '<button class="ig-cta" data-ig="next">'+next+icon('arrow')+'</button></div>'+
    (!device.line && step>3 ? tools : '')+
    '<div class="ig-prefs">'+(optOut ? resume : pause)+'</div>'+
    '<div class="ig-info" role="status">'+(unavailable ? t('Preferences last only on this page.','偏好僅能在此頁生效。') :
      optOut?t('Reminders paused in this browser.','已在這個瀏覽器暫停提醒。'):'')+'</div>'+
    (modal?'':'<p class="ig-foot">'+t('Reminders only apply to this guide in this browser. You can always return here.','提醒設定只適用於這個瀏覽器中的本行程。隨時都能回來看教學。')+'</p>'+
      summary(t,true,ios)+summary(t,false,!ios));
}

let arrived=false, attempted=false, previousPage, current, sessionChoice, activeKey;
function show(ctx,root,model,key) {
  const {modal}=model;
  const close=()=>{
    if(modal && root.open) root.close();
    if(modal) root.remove();
    if(current?.root===root) current=null;
  };
  function update(focus=''){
    root.lang=model.lang;
    root.innerHTML=installPanel(ctx,model);
    if(focus) {
      root.querySelector(focus)?.focus({preventScroll:true});
      if(modal) root.scrollTop=0;
      else if(root.getBoundingClientRect().top<0) root.scrollIntoView({block:'start'});
    }
  }
  function save(value) {
    sessionChoice=model.preference=value;
    model.unavailable=!remember(key,value);
  }
  function done() {
    save('installed');
    model.native=false;
    model.finished=true;
    if(modal) close();
    else update();
  }
  function move(by) {
    if(by>0 && model.step===7 && modal) {close(); return;}
    model.step=by>0 && model.step===7 ? 1 : Math.min(7,Math.max(1,model.step+by));
    update(by<0 && model.step>1 ? '[data-ig="prev"]' : '[data-ig="next"]');
  }
  current={root,close,done,ctx,model};
  update();
  if(modal) {
    root.addEventListener('close',close,{once:true});
    try { root.showModal(); } catch { close(); return; }
  }
  root.onclick=async e=>{
    const button=e.target.closest('button');
    if(!button) return;
    if(button.dataset.igPlatform) {
      model.ios=button.dataset.igPlatform==='ios';
      update('[data-ig-platform="'+button.dataset.igPlatform+'"]');
      return;
    }
    if(button.hasAttribute('data-copy')){
      const link=installURL({...ctx,...model.origin,lang:model.lang},model.device);
      const output=root.querySelector('[data-copy-result]');
      try { await navigator.clipboard.writeText(link); output.textContent=model.t('Link copied','已複製網址'); }
      catch {
        const field=document.createElement('input');
        field.readOnly=true;
        field.value=link;
        field.setAttribute('aria-label',model.t('Trip link','行程網址'));
        output.textContent=model.t('Select and copy this link.','請選取下方網址並複製。');
        output.append(field);
        if(field.isConnected) { field.focus(); field.select(); }
      }
      return;
    }
    if(button.hasAttribute('data-install')){
      button.disabled=true;
      model.native=false;
      let answer;
      try { answer=await ctx.askInstall(); } catch { /* manual installation remains available */ }
      if(current?.root!==root || model.installed || model.finished) return;
      // Acceptance alone does not establish that the OS completed installation.
      // The appinstalled event below is what suppresses future invitations.
      if(answer==='accepted' || answer?.outcome==='accepted') {
        model.accepted=true;
        model.step=7;
        update();
        return;
      }
      model.step=4;update();
      root.querySelector('[data-install-message]').textContent=model.t('Use the illustrated steps below.','請依下方圖解操作。');
      return;
    }
    switch(button.dataset.ig) {
      case 'close': close(); break;
      case 'lang':
        model.lang=model.lang==='en'?'zh-TW':'en';
        model.t=translator(model.lang);
        update('[data-ig="lang"]');
        break;
      case 'next': move(1); break;
      case 'prev': move(-1); break;
      case 'already': case 'off': case 'today': case 'reset':
        save(({today:reminderDay(),off:'off',already:'installed',reset:''})[button.dataset.ig]);
        if(modal) close();
        else update(button.dataset.ig==='reset'?'[data-ig="today"]':'[data-ig="reset"]');
        break;
    }
  };
  let start;
  root.ontouchstart=e=>{
    start=e.touches.length===1 && e.target.closest('[data-ig-slide]') ? e.touches[0] : null;
  };
  root.ontouchend=e=>{
    if(!start || !e.changedTouches.length) return;
    const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>52 && Math.abs(dx)>2*Math.abs(dy) &&
      (dx<0 ? model.step<7 : model.step>1)) move(dx<0 ? 1 : -1);
    start=null;
  };
  root.onkeydown=e=>{
    if(e.target.tagName==='INPUT' || e.altKey || e.ctrlKey || e.metaKey) return;
    if(e.key==='ArrowLeft' && model.step>1) move(-1);
    if(e.key==='ArrowRight' && model.step<7) move(1);
  };
}

if(typeof window!=='undefined') {
  window.addEventListener('appinstalled',()=>{
    if(current) current.done();
    else if(activeKey) { sessionChoice='installed'; remember(activeKey,sessionChoice); }
  });
}

export function mountInstall(ctx) {
  const device=installDevice(navigator,location.href);
  // Consume the hand-off once. A reload must not replay the external prompt.
  if(device.attempted){
    attempted=true;
    const clean=new URL(location.href);
    clean.searchParams.delete('openExternalBrowser');
    try { history.replaceState(history.state,'',clean.href); } catch { /* document guard below */ }
  }
  device.attempted=attempted;
  const key='tripweave:'+new URL('.',location.href).pathname+':'+ctx.trip.id+':install';
  if(activeKey && key!==activeKey) { previousPage=null;sessionChoice=undefined;arrived=false; }
  activeKey=key;
  const publicView=routes.includes(ctx.view);
  // A map selection updates ctx.stop in place without remounting this guide.
  if(publicView) previousPage={view:ctx.view,day:ctx.day,get stop(){return ctx.stop;}};
  const modal=ctx.view!=='install';
  const preference=sessionChoice ?? read(key);
  const installed=ctx.installed();
  const old=current;
  const keep=old && old.model.modal===modal && old.ctx.view===ctx.view &&
    old.ctx.day===ctx.day && old.ctx.stop===ctx.stop;
  old?.close();
  if(modal && ((arrived && !keep) || !invitation(device,ctx.view,installed,preference))) {
    arrived=true;
    return;
  }
  arrived=true;
  if(modal && (document.querySelector('dialog[open]') || typeof HTMLDialogElement==='undefined' || !HTMLDialogElement.prototype.showModal)) return;
  const root=modal ? document.createElement('dialog') : document.querySelector('main [data-install-root]');
  if(!root) return;
  if(modal) {
    root.className='ig';
    root.setAttribute('data-install-root','');
    root.setAttribute('aria-labelledby','ig-title');
    document.body.append(root);
  }
  const ios=keep ? old.model.ios : device.ios;
  const lang=keep && modal ? old.model.lang : ctx.lang;
  const native=!!ctx.prompt && !device.line && !device.ios && !installed;
  show(ctx,root,{lang,t:translator(lang),modal,device,ios,installed,preference,native,
    origin:previousPage,step:keep ? old.model.step : (device.line?1:4)},key);
}
