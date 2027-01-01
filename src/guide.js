import { validateTrip } from './core.js';
const repo='https://github.com/wcoatp/tripweave-pwa';
const external=(href,text)=>`<a target="_blank" rel="noopener noreferrer" href="${href}">${text} ↗</a>`;
function instructions(steps,icon) {
  return `<ol class="steps">${steps.map(([symbol,title,copy])=>`<li><span>${icon(symbol)}</span><div><strong>${title}</strong><p>${copy}</p></div></li>`).join('')}</ol>`;
}
export function toolsPage(ctx) {
  const {view,trip,t,icon,link,names,heading,esc}=ctx;
  const row = (key,glyph)=>link(key,names[key],glyph,'row');
  const title = heading(esc(trip.brand)+' · v1.2.0',names[view]);
  const body = {
    more:()=>`<div class="menu">${row('guide','note')}${row('install','phone')}${row('offline','download')}${row('weather','sun')}${ctx.edition ? row('credits','info') : row('customize','plus')}${row('changes','day')}${row('privacy','privacy')}${row('about','info')}
      ${ctx.edition ? `<a href="../" class="row">${icon('globe')}${t('Portugal · MIT starter','葡萄牙 · MIT 範例')}</a>` : ''}
      ${external(repo+'/issues',t('Report an issue','問題回報'))}</div><div id="display-settings"></div>`,
    guide:()=>instructions([
      ['day',t('Find the day','查看每日安排'),ctx.edition ? t('In Overview, choose On the road and try any of the 14 days. Today and the next stop follow a simulated clock.','在總覽選「旅途中」，任選第 1 至 14 天，查看模擬的今日行程和下一站。') : t('Open a day from Overview. During the trip a fresh launch opens today in the trip time zone. Tap a stop for its story.','在總覽選日期。旅途中從首頁網址啟動會依旅程時區開啟今天的行程。點景點可閱讀介紹。')],
      ['note',t('Search offline','離線搜尋'),t('Search for a day, city or stop in English, Chinese or by its local name. Tap a result to open it.','可輸入天數、中英文地名或景點的當地名稱，點選結果就能開啟。')],
      ['plus',t('Reach the tools','旅途工具'),t('Open the floating tools at the bottom right. Adjust reading and animation settings in More.','點右下角浮動按鈕開啟旅途工具。到「更多」調整閱讀與動態效果。')],
      ['phone',t('Keep the guide close','裝進手機'),t('See the illustrated iPhone and Android instructions under Install. Then open Offline access to check files and repair missing items while online.','在安裝教學查看 iPhone 或 Android 圖解，再到「離線使用」檢查檔案，趁有網路時補齊缺漏。')],
      ['map',t('Follow the route','查看路線'),t('Select a pin to see a stop. Locate me asks for your position once. Use Google Maps online for directions.','選編號查看景點。「我的位置」只定位一次，實際導航請連網開啟 Google 地圖。')],
      ['camera',t('Keep a memory','留下回憶'),t('Open Journal for a day, type a note or choose a photo, then save it on this device.','選好日期，在筆記寫下回憶或選張照片，按「儲存」，保存在這台裝置。')],
      ['globe',t('Read in your language','切換語言'),t('Tap 繁中 above to read in Traditional Chinese. Tap EN to switch back.','點右上角 EN 閱讀英文，按繁中切回中文。')],
      ['sun',t('Check the weather','查天氣'),ctx.edition ? t('All weather here is fictional.','這裡只提供模擬天氣。') : t('Weather uses the first stop of the selected day. Forecasts cover the next three days from now.','以所選日第一站作為地點，預報從查詢當天起算三天。')]
    ],icon)+row('install','phone')+row('offline','download'),
    install:()=>`<div class="ig" data-install-root></div>`+row('offline','download'),
    offline:()=>`<div class="hint">${icon('download')}<b data-cache></b></div><div id="offline-audit"></div>`+instructions([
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
    changes:()=>`<h2>1.2 · ${t('A guide at your fingertips','隨手可用的旅途工具')}</h2>
      <p>${t('Find a stop offline, share the page in your language and follow the illustrated steps from LINE to your Home Screen. Try the floating tools, tune the display and check your offline files before setting off.','離線搜尋景點，分享目前頁面與語言。跟著圖解從 LINE 加到手機主畫面，再試試浮動工具、調整閱讀偏好，出發前檢查離線檔案。')}</p>
      <h2>1.1 · ${t('Two ways to explore','兩種旅行體驗')}</h2><p>${t('Preview two weeks in Central Europe or build your own guide with the Portugal example.','模擬中歐兩週散步，或用葡萄牙開源範例自訂旅程。')}</p><h2>1.0 · ${t('First open-source release','首個開源版本')}</h2><p>${t('Build a guide from one itinerary file. Switch languages, save days offline and keep a journal on this device.','一份行程檔即可建立指南，支援雙語切換、離線看行程，並在裝置保存圖文筆記。')}</p>
      ${external(repo+'/releases',t('All releases','歷次發布'))}`,
    privacy:()=>`<p>${t('Language, journal entries and reduced photos stay in this browser. Clearing site data can erase them. Delete individual entries in Journal. Save originals separately.','語言設定、筆記與縮圖存在目前的瀏覽器。清除網站資料可能刪除紀錄。可在筆記逐筆刪除，請另外保存原始照片。')}</p>
      <p>${t('Install reminders are saved in this browser. A copied trip link may include your language, day, stop and preview mode. It excludes journal entries and GPS.','安裝提醒偏好記在這個瀏覽器。複製的旅行連結可包含語言、日期、景點與模擬時段，不含筆記和定位。')}</p>
      <p>${ctx.edition ? t('Weather is simulated. Your position stays on this device. Opening an external map shares the selected destination.','天氣是模擬資料。定位只在本機使用，開啟外部地圖會傳送所選的目的地。') : t('Your position is used locally only on request. The optional forecast sends approximate stop coordinates and your IP to Open-Meteo. External maps receive the selected destination.','只有你點選時才取得目前位置，並僅在本機使用。選用預報會將景點的概略座標及 IP 傳給 Open-Meteo。外部地圖會收到所選目的地。')}</p>
      <p>${t('The host receives ordinary web requests. There is no account or analytics script.','主機會收到一般網頁請求。本程式沒有帳號或流量分析腳本。')}</p>`,
    about:()=>`<img alt="" class="badge" src="${trip.logo}"><h2>TripWeave</h2><p>${t('Your journey, your app. A bilingual travel guide you can host yourself.','你的旅程，你的專屬 App。你可以自行架設的雙語旅行指南。')}</p>
      ${ctx.edition ? row('credits','info') : ''}<p>${external(repo,'GitHub')} · <a href="./LICENSE" download>${t('Code · MIT','程式 · MIT')}</a> · <a href="./THIRD_PARTY_NOTICES.md" download>${t('Credits','授權說明')}</a></p>${row('changes','day')}`
  };
  return `<section class="tools">${view==='more'?'':`<a class="return" href="#/more">${icon('back')}${names.more}</a>`}${title}${body[view]()}</section>`;
}
export function bindTools({view,trip,t}) {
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
