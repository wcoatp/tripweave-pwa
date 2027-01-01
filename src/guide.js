import { validateTrip } from './core.js';
const repo='https://github.com/wcoatp/tripweave-pwa';
const external=(href,text)=>`<a target="_blank" rel="noopener noreferrer" href="${href}">${text} ↗</a>`;
function instructions(steps,icon) {
  return `<ol class="steps">${steps.map(([symbol,title,copy])=>`<li><span>${icon(symbol)}</span><div><strong>${title}</strong><p>${copy}</p></div></li>`).join('')}</ol>`;
}
function installation({t,icon,installed,prompt}) {
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  const line=/Line\//i.test(navigator.userAgent);
  const guide=(ios,steps)=>`<details ${ios===apple?'open':''}><summary>${ios?'iPhone · Safari':'Android · Chrome'}</summary>${instructions(steps,icon)}</details>`;
  return `<p>${t('Open your guide from the Home Screen, even on the train.','把行程放在手機主畫面，以後搭車時點一下圖示就能開啟。')}</p>
    <div class="hint install-banner">${icon('phone')}<div>${t('Opening from LINE?','從 LINE 點進來？')}
      <p>${t('Copy this link. Paste it into the address bar in Safari or Chrome and open it.','複製連結，切換到 Safari 或 Chrome，貼到網址列並開啟。')}</p>
      <button class="under" data-copy>${t('Copy link','複製網址')}</button><div data-copy-result role="status"></div></div></div>
    <div role="status" data-install-message>${installed()?t('Already running as an app.','已從 App 開啟。'):
      prompt && !line ? `<button class="action" data-install>${icon('download')}${t('Install now','立即安裝')}</button>`:''}</div>
    ${guide(true,[
      ['share',t('Open Share','點選分享'),t('In Safari, tap Share or find it in More.','在 Safari 工具列或「更多」中點選分享圖示。')],
      ['plus',t('Add to Home Screen','加入主畫面'),t('Scroll through the actions to find it.','往下滑動分享選單，找到「加入主畫面」。')],
      ['check',t('Confirm Add','確認加入'),t('Keep Open as Web App on if offered, then tap Add.','若有「打開為網頁 App」選項，請保持開啟，再按「加入」。')]
    ])}
    ${guide(false,[
      ['dots',t('Open the menu','開啟選單'),t('In Chrome, tap the three dots.','點 Chrome 的三點選單。')],
      ['download',t('Choose Install app','選擇安裝應用程式'),t('Look under Install and create shortcut or Add to Home screen.','在「安裝並建立捷徑」或「加到主畫面」裡找「安裝」。')],
      ['check',t('Confirm Install','按下安裝'),t('If offered only a shortcut, use it to reopen in Chrome.','如果只提供捷徑，點捷徑會在 Chrome 中開啟。')]
    ])}`;
}
export function toolsPage(ctx) {
  const {view,trip,t,icon,link,names,heading,esc}=ctx;
  const row = (key,glyph)=>link(key,names[key],glyph,'row');
  const title = heading(esc(trip.brand)+' · v1.1.0',names[view]);
  const body = {
    more:()=>`<div class="menu">${row('guide','note')}${row('install','phone')}${row('offline','download')}${row('weather','sun')}${ctx.edition ? row('credits','info') : row('customize','plus')}${row('changes','day')}${row('privacy','privacy')}${row('about','info')}
      ${ctx.edition ? `<a href="../" class="row">${icon('globe')}${t('Portugal · MIT starter','葡萄牙 · MIT 範例')}</a>` : ''}
      ${external(repo+'/issues',t('Report an issue','問題回報'))}</div>`,
    guide:()=>instructions([
      ['day',t('Find the day','查看每日安排'),ctx.edition ? t('Choose Before, On the road or Back home in Overview. All dates are simulated.','從總覽切換行前、旅途中或回程後。行程與日期皆為模擬。') : t('Open a day from Overview. During the trip a fresh launch opens today in the trip time zone. Tap a stop for its story.','在總覽選日期。旅途中從首頁網址啟動會依旅程時區開啟今天的行程。點景點可閱讀介紹。')],
      ['map',t('Follow the route','查看路線'),t('Select a pin to see a stop. Locate me asks for your position once. Use Google Maps online for directions.','選編號查看景點。「我的位置」只定位一次，實際導航請連網開啟 Google 地圖。')],
      ['camera',t('Keep a memory','留下回憶'),t('Open Journal for a day, type a note or choose a photo, then save it on this device.','選好日期，在筆記寫下回憶或選張照片，按「儲存」，保存在這台裝置。')],
      ['globe',t('Read in your language','切換語言'),t('Tap 繁中 above to read in Traditional Chinese. Tap EN to switch back.','點右上角 EN 閱讀英文，按繁中切回中文。')],
      ['sun',t('Check the weather','查天氣'),ctx.edition ? t('All weather here is fictional.','這裡只提供模擬天氣。') : t('Weather uses the first stop of the selected day. Forecasts cover the next three days from now.','以所選日第一站作為地點，預報從查詢當天起算三天。')]
    ],icon)+row('install','phone')+row('offline','download'),
    install:()=>installation(ctx)+row('offline','download'),
    offline:()=>`<div class="hint">${icon('download')}<b data-cache></b></div>`+instructions([
      ['check',t('On a connection','先連網開啟'),t('Wait for “Saved offline” in this browser or installed app. If unavailable, reconnect and reload.','在要使用的瀏覽器或 App 中等到「已備妥離線行程」。若未完成，請連網重整。')],
      ['map',t('In airplane mode','離線時'),t('Reopen this same guide. Day plans, illustrations, route sketches and help work offline. Journal needs local storage.','用同一個入口重開，可以看行程、插圖、路線示意圖與說明。筆記需要裝置儲存空間。')],
      ['globe',t('When online again','恢復連線後'),t('Live forecasts and external links need a connection. Close all copies and reopen for an update. Your browser may reclaim storage.','即時預報與外部連結需要網路。更新時請先關閉所有分頁再開。瀏覽器可能因空間不足清除資料。')]
    ],icon)+row('day','day'),
    customize:()=>`<p>${t('Start with this itinerary. Download your settings, edit the stops in trip.json and rebuild your own copy.','用目前行程當範本，下載設定，編輯 trip.json 的景點後，重新建置自己的網站。')}</p>
      <form class="maker">
        <label>${t('Trip name · English','英文旅程名稱')}<input name="en" required maxlength="100" value="${esc(trip.title.en)}"></label>
        <label>${t('Trip name · Chinese','中文旅程名稱')}<input name="zh-TW" required maxlength="100" value="${esc(trip.title['zh-TW'])}"></label>
        <label>${t('First day','出發日')}<input name="start" required type="date" value="${trip.start}"></label>
        <label>${t('Main colour','主色')}<input type="color" name="primary" value="${trip.theme.primary}"></label>
        <button class="action" type="submit">${icon('download')}${t('Download trip.json','下載 trip.json')}</button>
        <output role="status"></output>
      </form><p>${external(repo+'/blob/main/docs/CUSTOMIZATION.md',t('Customization guide','自訂說明'))}</p>`,
    changes:()=>`<h2>${t('Two ways to explore','兩種旅行體驗')}</h2><p>${t('Preview two weeks in Central Europe or build your own guide with the Portugal example.','模擬中歐兩週散步，或用葡萄牙開源範例自訂旅程。')}</p><h2>1.0 · ${t('First open-source release','首個開源版本')}</h2><p>${t('Build a guide from one itinerary file. Switch languages, save days offline and keep a journal on this device.','一份行程檔即可建立指南，支援雙語切換、離線看行程，並在裝置保存圖文筆記。')}</p>
      ${external(repo+'/releases',t('All releases','歷次發布'))}`,
    privacy:()=>`<p>${t('Language, journal entries and reduced photos stay in this browser. Clearing site data can erase them. Delete individual entries in Journal. Save originals separately.','語言設定、筆記與縮圖存在目前的瀏覽器。清除網站資料可能刪除紀錄。可在筆記逐筆刪除，請另外保存原始照片。')}</p>
      <p>${ctx.edition ? t('Weather is simulated. Your position stays on this device. Opening an external map shares the selected destination.','天氣是模擬資料。定位只在本機使用，開啟外部地圖會傳送所選的目的地。') : t('Your position is used locally only on request. The optional forecast sends approximate stop coordinates and your IP to Open-Meteo. External maps receive the selected destination.','只有你點選時才取得目前位置，並僅在本機使用。選用預報會將景點的概略座標及 IP 傳給 Open-Meteo。外部地圖會收到所選目的地。')}</p>
      <p>${t('The host receives ordinary web requests. There is no account or analytics script.','主機會收到一般網頁請求。本程式沒有帳號或流量分析腳本。')}</p>`,
    about:()=>`<img alt="" class="badge" src="${trip.logo}"><h2>TripWeave</h2><p>${t('Your journey, your app. A bilingual travel guide you can host yourself.','你的旅程，你的專屬 App。你可以自行架設的雙語旅行指南。')}</p>
      ${ctx.edition ? row('credits','info') : ''}<p>${external(repo,'GitHub')} · <a href="./LICENSE" download>${t('Code · MIT','程式 · MIT')}</a> · <a href="./THIRD_PARTY_NOTICES.md" download>${t('Credits','授權說明')}</a></p>${row('changes','day')}`
  };
  return `<section class="tools">${view==='more'?'':`<a class="return" href="#/more">${icon('back')}${names.more}</a>`}${title}${body[view]()}</section>`;
}
export function bindTools({view,trip,t,prompt}) {
  if(view==='install') {
    document.querySelector('[data-copy]').onclick=async()=>{
      const url=new URL('.',location.href).href;
      const result=document.querySelector('[data-copy-result]');
      try { await navigator.clipboard.writeText(url); result.textContent=t('Copied','已複製'); }
      catch { result.textContent=url; }
    };
    const button=document.querySelector('[data-install]');
    if(button) button.onclick=async()=>{
      button.disabled=true;
      const message=button.parentElement;
      try { await prompt.prompt(); await prompt.userChoice; }
      catch { /* instructions below are always available */ }
      if(button.isConnected) message.textContent=t('You can also use the steps below.','也可以依下方步驟操作。');
    };
  }
  if(view==='customize') {
    const form=document.querySelector('.maker');
    form.onsubmit=e=>{
      e.preventDefault();
      const data=new FormData(form);
      const draft={...trip, title:{...trip.title,en:data.get('en').trim(),'zh-TW':data.get('zh-TW').trim()},
        start:data.get('start'),theme:{...trip.theme,primary:data.get('primary')}};
      try {
        validateTrip(draft);
        const anchor=document.createElement('a');
        anchor.href=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)+'\n'],{type:'application/json'}));
        anchor.download='trip.json';
        anchor.click();
        setTimeout(()=>URL.revokeObjectURL(anchor.href),30000);
        form.querySelector('output').textContent=t('Copy this file to src/ before rebuilding.','請放到 src/ 再重新建置。');
      } catch { form.querySelector('output').textContent=t('Check both titles and the start date.','請檢查雙語標題與日期。'); }
    };
  }
}
