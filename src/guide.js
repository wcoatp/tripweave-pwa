import { creatorPage,bindCreator } from './creator.js';
import { validateTrip } from './core.js';
const repo='https://github.com/wcoatp/tripweave-pwa';
const external=(href,text)=>`<a target="_blank" rel="noopener noreferrer" href="${href}">${text} ↗</a>`;
function instructions(steps,icon) {
  return `<ol class="steps">${steps.map(([symbol,title,copy])=>`<li><span>${icon(symbol)}</span><div><strong>${title}</strong><p>${copy}</p></div></li>`).join('')}</ol>`;
}
export function toolsPage(ctx) {
  const {view,trip,t,icon,link,names,heading,esc}=ctx;
  const sampleOnly = !ctx.edition && trip.weather === false;
  const row = (key,glyph,label=names[key])=>link(key,label,glyph,'row');
  const title = heading(esc(trip.brand)+' · v1.7.0',names[view]);
  const body = {
    create:()=>creatorPage(ctx),
    more:()=>`<div class="menu">${row('guide','note')}${row('create','plus')}${row('install','phone')}${row('offline','download')}${row('kit','check')}${row('wallet','note')}${row('memories','download')}${row('weather','sun',sampleOnly ? t('Sample weather','模擬天氣') : names.weather)}${ctx.edition ? row('credits','info') : row('customize','plus')}${row('changes','day')}${row('privacy','privacy')}${row('about','info')}
      ${ctx.edition ? `<a href="../" class="row">${icon('globe')}${t('Portugal · MIT starter','葡萄牙 · MIT 範例')}</a>` : ''}
      ${external(repo+'/issues',t('Report a TripWeave bug','回報 TripWeave 程式問題'))}</div>
      <p><small>${t('GitHub reports are public. Leave out personal details and booking codes. For itinerary changes, contact your trip organizer.','GitHub 回報內容會公開，請勿填寫個資或訂位代碼。如需更改行程，請聯絡行程安排人。')}</small></p><div id="display-settings"></div>`,
    guide:()=>instructions([
      ['day',t('Find the day','查看每日安排'),ctx.edition ? t('In Overview (Home on small screens), choose On the road and try any of the 14 days. Today and the next stop follow a simulated clock.','在總覽選「旅途中」，任選第 1 至 14 天，查看模擬的今日行程和下一站。') : t('Open a day from Overview (Home on small screens). During the trip a fresh launch opens today in the trip time zone. Tap a stop for its story.','在總覽選日期。旅途中從首頁網址啟動會依旅程時區開啟今天的行程。點景點可閱讀介紹。')],
      ['note',t('Search offline','離線搜尋'),t('Search for a day, city or stop in English, Chinese or by its local name. Tap a result to open it.','可輸入天數、中英文地名或景點的當地名稱，點選結果就能開啟。')],
      ['plus',t('Reach the tools','旅途工具'),t('Open the floating tools at the bottom right. Adjust reading and animation settings in More.','點右下角浮動按鈕開啟旅途工具。到「更多」調整閱讀與動態效果。')],
      ['phone',t('Keep the guide close','裝進手機'),t('See the illustrated iPhone and Android instructions under Install. Then open Offline access to check files and repair missing items while online.','在安裝教學查看 iPhone 或 Android 圖解，再到「離線使用」檢查檔案，趁有網路時補齊缺漏。')],
      ['map',t('Follow the route','查看路線'),t('Choose a pin or tap Locate me for a single fix. To repeat on each map opening, opt in after granting permission.','點編號查看景點。「我的位置」只定位一次。允許定位後可選擇每次開地圖自動定位。')],
      ['check',t('Before you go','出發前'),t('In Itinerary (Days on small screens), open the checklist. Save a meeting point, tick off your list or download the public day plans to your calendar.','從行程進入「待辦、住宿與行事曆」，記錄集合地點、勾選行李清單或下載每日公開行程。')],
      ['camera',t('Keep a memory','留下回憶'),t('Open Journal for a day, type a note or choose a photo, then save it on this device.','選好日期，在筆記寫下回憶或選張照片，按「儲存」，保存在這台裝置。')],
      ['note',t('Track spending','記錄旅費'),t('Expenses & tickets keeps separate totals by currency. Download the full CSV privately. Check the original ticket before you travel.','「支出與票券」依幣別分開加總，可下載整趟旅程的 CSV。請妥善保管檔案與票券正本。')],
      ['download',t('Take your records home','帶回旅行紀錄'),t('In Memories & backup, print your journal or set a backup password. Keep it somewhere safe. To restore, check the counts before merging.','到「回憶與備份」列印回憶錄，或自訂密碼下載備份。密碼請另行保存。還原時，先核對筆數再合併。')],
      ['globe',t('Read in your language','切換語言'),t('Tap 繁中 above to read in Traditional Chinese. Tap EN to switch back.','點右上角 EN 閱讀英文，按繁中切回中文。')],
      sampleOnly ? ['sun',t('Sample weather','模擬天氣'),t('Every stop shows the same fictional example. Check a local forecast before you go.','每一站都顯示相同的示範資料。出發前請另查當地天氣預報。')] :
      ['sun',t('Check the weather','查天氣'),ctx.edition ? t('The sample is fictional. Choose Get local forecast for today’s actual outlook.','預設為示範資料。點「查詢當地實際預報」可查看從當地今天起算的三日預報。') : t('Weather uses the first stop of the selected day. Forecasts cover the next three days from now.','以所選日第一站作為地點，預報從查詢當天起算三天。')]
    ],icon)+row('install','phone')+row('offline','download'),
    install:()=>`<div class="ig" data-install-root></div>`+row('offline','download'),
    offline:()=>`<div class="hint">${icon('download')}<b data-cache></b></div><div id="offline-audit"></div>`+instructions([
      ['check',t('On a connection','先連網開啟'),t('Wait for “Saved offline” in this browser or installed app. If unavailable, reconnect and reload.','在要使用的瀏覽器或 App 中等到「已備妥離線行程」。若未完成，請連網重整。')],
      ['map',t('In airplane mode','離線時'),t('Reopen this same guide. Day plans, illustrations, route sketches and help work offline. Journal needs local storage.','用同一個入口重開，可以看行程、插圖、路線示意圖與說明。筆記需要裝置儲存空間。')],
      ['globe',t('When online again','恢復連線後'),sampleOnly ?
        t('Sample weather works offline. External links need a connection. Close all copies and reopen for an update. Your browser may reclaim storage.','模擬天氣可離線查看，外部連結需要網路。更新時請先關閉所有分頁再開。瀏覽器可能因空間不足清除資料。') :
        ctx.edition ? t('Sample weather is available offline. Live forecasts and external links require a connection. To update, close every copy and reopen the guide.','示範天氣可離線查看。即時預報和外部連結需連網。更新時請先關閉所有分頁再開。') : t('Live forecasts and external links need a connection. Close all copies and reopen for an update. Your browser may reclaim storage.','即時預報與外部連結需要網路。更新時請先關閉所有分頁再開。瀏覽器可能因空間不足清除資料。')]
    ],icon)+row('day','day'),
    customize:()=>`${link ? row('create','plus') : ''}<p>${t('Start with this itinerary. Download your settings, edit the stops in trip.json and rebuild your own copy.','用目前行程當範本，下載設定，編輯 trip.json 的景點後，重新建置自己的網站。')}</p>
      <form class="maker">
        <label>${t('Trip name · English','英文旅程名稱')}<input name="en" required maxlength="100" value="${esc(trip.title.en)}"></label>
        <label>${t('Trip name · Chinese','中文旅程名稱')}<input name="zh-TW" required maxlength="100" value="${esc(trip.title['zh-TW'])}"></label>
        <label>${t('First day','出發日')}<input name="start" required type="date" value="${trip.start}"></label>
        <label>${t('Main colour','主色')}<input type="color" name="primary" value="${trip.theme.primary}"></label>
        <button class="action" type="submit">${icon('download')}${t('Download trip.json','下載 trip.json')}</button>
        <output role="status"></output>
      </form><p>${external(repo+'/blob/main/docs/CUSTOMIZATION.md',t('Customization guide','自訂說明'))}</p>`,
    changes:()=>`<h2>1.7 · ${t('Create your own guide','做自己的旅遊 App')}</h2><p>${t('Open Build with AI for an editable starter, a trip brief and instructions tailored to the tools your AI can use.','開啟「用 AI 做旅遊 App」，取得可編輯範本、行程需求表，以及適合你使用的 AI 工具的指令。')}</p>${row('create','plus')}<h2>1.6 · ${t('Read in either language','切換語言繼續讀')}</h2><p>${t('Keep an expanded story open as you switch languages. Follow a photo credit directly to its source and license.','閱讀長文時切換語言，展開的段落會保留。點圖說可直接找到該張照片的出處與授權。')}</p><h2>1.5 · ${t('Bring your memories home','帶回旅行記憶')}</h2><p>${t('Keep tickets and track expenses locally. Print your journal, back it up with a password and restore it on another device.','在本機管理票券和旅費，列印回憶錄，用密碼備份後可在另一台裝置還原。')}</p><h2>1.4 · ${t('On the move','旅途助手')}</h2><p>${t('Find nearby stops, manage a packing list and download a calendar. Guides with live weather can also show local forecasts.','找最近的景點、管理打包清單或下載行事曆。啟用即時天氣的指南也能查詢當地預報。')}</p><h2>1.3 · ${t('Read along the route','沿途閱讀')}</h2><p>${t('Open a stop for a closer look, practical tips, photo ideas and a reference when available.','在附有延伸內容的景點點開「多看一點」，就能看到現場提醒、取景建議與參考來源。')}</p><h2>1.2.1 · ${t('Find your way','看懂路線')}</h2><p>${t('Search in either order, keep a map selection when changing languages and share a selected stop.','地名與日期可前後對調搜尋，地圖切換語言時保留選站，也可直接分享選好的地圖。')}</p><h2>1.2 · ${t('A guide at your fingertips','隨手可用的旅途工具')}</h2>
      <p>${t('Find a stop offline, share the page in your language and follow the illustrated steps from LINE to your Home Screen. Try the floating tools, tune the display and check your offline files before setting off.','離線搜尋景點，分享目前頁面與語言。跟著圖解從 LINE 加到手機主畫面，再試試浮動工具、調整閱讀偏好，出發前檢查離線檔案。')}</p>
      <h2>1.1 · ${t('Two ways to explore','兩種旅行體驗')}</h2><p>${t('Preview two weeks in Central Europe or build your own guide with the Portugal example.','模擬中歐兩週散步，或用葡萄牙開源範例自訂旅程。')}</p><h2>1.0 · ${t('First open-source release','首個開源版本')}</h2><p>${t('Build a guide from one itinerary file. Switch languages, save days offline and keep a journal on this device.','一份行程檔即可建立指南，支援雙語切換、離線看行程，並在裝置保存圖文筆記。')}</p>
      ${external(repo+'/releases',t('All releases','歷次發布'))}`,
    privacy:()=>`<p>${t('Language, journal entries and reduced photos stay in this browser. Clearing site data can erase them. Delete individual entries in Journal. Save originals separately.','語言設定、筆記與縮圖存在目前的瀏覽器。清除網站資料可能刪除紀錄。可在筆記逐筆刪除，請另外保存原始照片。')}</p>
      <p>${t('Tasks, stays, expenses and tickets also stay in this browser. Only the backup file is encrypted by the app. CSV files, printed journals and ticket downloads can expose personal data. Use sample information on a shared device.','待辦、住宿、支出和票券也存在目前瀏覽器。程式只加密匯出的備份檔。CSV、列印的回憶錄和下載的票券可能含個資，共用裝置請使用示範資料。')}</p>
      <p>${t('Install reminders are saved in this browser. A copied trip link may include your language, day, stop and preview mode. It excludes journal entries and GPS.','安裝提醒偏好記在這個瀏覽器。複製的旅行連結可包含語言、日期、景點與模擬時段，不含筆記和定位。')}</p>
      <p>${sampleOnly ?
        t('Sample weather stays on your device. No coordinates are sent to a weather service. Location is optional and used locally. External maps receive the selected destination.','模擬天氣只在本機顯示，不會將座標傳給氣象服務。定位預設關閉，啟用後僅在本機使用。外部地圖會收到所選目的地。') :
        ctx.edition ? t('Sample weather works offline. Requesting live data shares the first stop’s approximate coordinates and IP with Open-Meteo. GPS stays local. Opening Maps sends the destination.','預設顯示模擬天氣。查詢實際預報時，Open-Meteo 會收到當日首站概略座標與 IP。GPS 僅在本機使用，開啟地圖服務會傳送所選目的地。') : t('Location is opt-in and used locally. The optional forecast sends approximate stop coordinates and your IP to Open-Meteo. External maps receive the selected destination.','定位預設關閉，啟用後僅在本機使用。選用預報會將景點的概略座標及 IP 傳給 Open-Meteo。外部地圖會收到所選目的地。')}</p>
      <p>${t('The host receives ordinary web requests. There is no account or analytics script.','主機會收到一般網頁請求。本程式沒有帳號或流量分析腳本。')}</p>`,
    about:()=>`<img alt="" class="badge" src="${trip.logo}"><h2>${esc(trip.brand)}</h2>
      <p>${trip.brand !== 'TripWeave' ? t('This bilingual travel guide was built with TripWeave.','這份雙語旅行指南使用 TripWeave 製作。') :
        t('Your journey, your app. A bilingual travel guide you can host yourself.','你的旅程，你的專屬 App。你可以自行架設的雙語旅行指南。')}</p>
      ${ctx.edition ? row('credits','info') : ''}<p>${external(repo,'GitHub')} · <a href="./LICENSE" download>${t('Code · MIT','程式 · MIT')}</a> · <a href="./THIRD_PARTY_NOTICES.md" download>${t('Credits','授權說明')}</a></p>${row('changes','day')}`
  };
  return `<section class="tools">${view==='more'?'':`<a class="return" href="#/more">${icon('back')}${names.more}</a>`}${title}${body[view]()}</section>`;
}
export function bindTools({view,trip,t}) {
  if(view==='create')bindCreator(document.querySelector('[data-creator]'),t);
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
