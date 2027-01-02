// All instructions are assembled locally from authored text. The generator
// never reads the open itinerary, journal, location or personal records.
import {esc} from './core.js';
import {icon} from './icons.js';
import {download} from './kit.js';

const repo='https://github.com/wcoatp/tripweave-pwa';
const starter=repo+'/releases/download/v1.7.0/tripweave-starter-v1.7.0.zip';
const choice={mode:'project',style:'simple'};

export function creatorPrompt(t,{mode,style}){
  const project=mode==='project', illustrated=style==='illustrated';
  return [
    t('Help me make a bilingual, installable TripWeave guide. Start from the MIT Portugal source in tripweave-starter-v1.7.0.zip or the main branch of '+repo+'.',
      '請用 TripWeave 的 MIT 葡萄牙原始碼，幫我做一個能安裝、可離線閱讀的中英雙語旅遊 App。使用 tripweave-starter-v1.7.0.zip 或 '+repo+' 的 main 分支。'),
    project?t('Open the source folder containing package.json. Read START-HERE.md, src/trip.json, src/core.js and docs/CUSTOMIZATION.md. Work in a new copy. If you cannot access those files, ask for them first.',
      '請開啟有 package.json 的原始碼資料夾，先讀 START-HERE.md、src/trip.json、src/core.js 和 docs/CUSTOMIZATION.md。在新副本中工作。若讀不到檔案，先告訴我要提供哪些檔案。'):
      t('I am using chat only. Read the attached original src/trip.json and docs/CUSTOMIZATION.md. Ask for either file if missing. Use the existing local asset paths unless I supply new files. Do not claim to have edited files, built, tested or deployed the site.',
      '我使用的是一般聊天。請讀我附上的原始 src/trip.json 與 docs/CUSTOMIZATION.md，缺檔請先向我索取。若我沒提供新圖片，請沿用可用的本機插圖路徑。請勿聲稱已改檔、建置、測試或上線。'),
    t('First list missing facts and any contradictions. Confirm the dates, one IANA time zone, stop order, coordinates and image permissions with me. Do not invent schedules, fares, coordinates or sources. Keep private records, names, booking details, identity documents, contact details and codes out of the files.',
      '先列出缺漏和矛盾，跟我核對日期、整趟旅程採用的 IANA 時區、站序、座標和圖片權利。不要編造班次、票價、座標或出處。檔案不得含私人筆記、旅伴姓名、訂位資料、證件、聯絡方式與票券條碼。'),
    t('Use a new lowercase trip id. Replace the sample days, preserve the data structure, use 24-hour HH:MM and numeric lat/lng. Keep English and Traditional Chinese under en and zh-TW. Understand the purpose of the Chinese first, then write natural English for travellers. Preserve proper names, times and numbers.',
      '建立全新的小寫行程 id，保留資料結構，換掉範例的每日行程。時間用 24 小時制 HH:MM，lat 和 lng 使用數字。以 zh-TW、en 提供繁中與英文，先理解中文的意圖，再用旅客自然會說的英文重寫，保留專名、時間與數字。'),
    illustrated?t('For an illustrated guide, write original day introductions (intro), transition notes (connection) where helpful, and a short text per stop. Add story, tip and shot in both languages together with a verified HTTPS source. Omit this whole group if unverified. Use local photos I own or have permission to distribute.',
      '製作圖文導覽。每天寫原創導讀 intro，換城市時可加 connection。每站保留短文 text，另加雙語 story、tip、shot 及核實過的 HTTPS source，若未核實則整組略過。只用自有或獲授權的本機圖片。'):
      t('For a simple itinerary, give each stop a short practical introduction in text and a local illustration. Keep the first version small. Skip optional articles.',
      '製作精簡行程。每站用 text 寫一小段實用介紹並配上本機插圖。第一版先不加長文。'),
    project?t('Record any new image credits and permissions in THIRD_PARTY_NOTICES.md.',
      '如有新增圖片，請將署名和授權記錄在 THIRD_PARTY_NOTICES.md。'):
      t('During the initial review, list any image credits I need to add to THIRD_PARTY_NOTICES.md and checks I must perform myself. Keep them out of the final JSON.',
      '核對資料時，先列出需要我自行補進 THIRD_PARTY_NOTICES.md 的圖片署名與待驗項目，最終 JSON 不放這些說明。'),
    t('Use Central Europe only as a design reference. Do not copy Xiaoli, stories, photos, screenshots or agency prose. Do not import the display branch or add edition or credits. Keep assistant null, weather false, LICENSE and the copyright notice. Never send data to an AI service from the app.',
      '中歐展示只供體驗與設計參考。不要複製小栗、文章、展示照片、截圖或旅行社文案。不要匯入展示分支或加入 edition、credits。設 assistant 為 null、weather 為 false，保留 LICENSE 和著作權聲明。不要在 App 內加入自動傳送資料給 AI 的功能。'),
    project?t('After confirmation, update src/trip.json and any approved assets under src/assets. Keep the app features intact. Run npm ci, npm run check:trip, npm run release and npm start. Report actual results, including untested items. Check first and last days, both languages, search, map and offline reopening. Return the source changes, local preview address and deployment ZIP with its checksum. Stop before any upload, commit to a remote or publication.',
      '我確認後，更新 src/trip.json 與核准的 src/assets 圖片，保留 App 原有功能。依序執行 npm ci、npm run check:trip、npm run release、npm start。回報實際結果和未驗項目，檢查首尾日、雙語、搜尋、地圖與離線重開。交付原始碼變更、本機預覽網址、部署 ZIP 及校驗碼。未經我同意，請勿上傳、推送或公開。'):
      t('After confirmation, return one complete, valid JSON document ready to save as src/trip.json. No comments, Markdown fences or ellipses. I will use the source project to build and test it before deciding whether to publish.',
      '我確認後，只輸出一份可直接存成 src/trip.json 的完整合法 JSON，不加註解、Markdown 圍欄或省略號。我會用原始碼專案建置和測試，再決定是否公開。'),
    '',
    t('MY TRIP BRIEF · Fill in or attach the completed brief','我的行程需求 · 可直接填寫，或附上填好的需求表'),
    t('Title and audience [ ]','旅程名稱與使用對象 [ ]'),
    t('First day (YYYY-MM-DD), number of days and time zone [ ]','出發日（YYYY-MM-DD）、天數與時區 [ ]'),
    t('One row per stop [day / city / HH:MM / local name / lat / lng / what to notice]','每站一行 [第幾天／城市／HH:MM／當地名稱／緯度／經度／想介紹的重點]'),
    t('Available illustrations or photos, source and rights [ ]','可用插圖或照片、來源與使用權限 [ ]'),
    t('Public details and facts still to confirm [ ]','可公開的資料與待確認事項 [ ]')
  ].join('\n\n').replace(/\n{3,}/g,'\n\n');
}

function radio(name,value,title,help,selected){
  return `<label><input type="radio" name="${name}" value="${value}"${selected===value?' checked':''}>
    <span><strong>${title}</strong><small>${help}</small></span></label>`;
}
export function creatorPage({t,lang}){
  const doc=name=>repo+'/blob/main/'+name+(lang==='zh-TW'?'.zh-TW':'')+'.md';
  const guide=doc('docs/AI_GUIDE');
  const link=(url,label)=>`<a href="${url}" target="_blank" rel="noreferrer">${label} ↗</a>`;
  return `<div class="creator" data-creator>
    <section class="create-start">
      <h2>${t('Start with the Portugal template','從葡萄牙 MIT 範本開始')}</h2>
      <p>${t('Both guides use the same core. Keep the map, journal and offline features. Replace the example with your own days and stops.','兩版共用同一套核心。保留地圖、筆記與離線功能，把範例的天數和景點換成自己的行程。')}</p>
      <a class="action" href="${starter}" target="_blank" rel="noreferrer">${icon('download')}${t('Get editable starter · ZIP','下載可編輯範本 · ZIP')}</a>
      <p>${t('Unzip it and open the folder containing package.json. The separate tripweave-pwa ZIP is built for hosting.','解壓縮後，開啟含 package.json 的資料夾。另一個 tripweave-pwa ZIP 是架站用的成品。')}</p>
      ${link(repo,t('Source on GitHub','GitHub 原始碼'))}
    </section>
    <details><summary>${t('Can I make it look like Central Europe?','想做得像中歐旗艦展示，可以嗎？')}</summary>
      <p>${t('Yes. Choose Illustrated guide below. Use original writing and images you can distribute. Keep the MIT license and copyright notice. Xiaoli, showcase stories and screenshots are outside that license. Each photograph has separate terms.','可以。下方選「圖文導覽」，用自己的文章和有權散布的圖片，並保留 MIT 授權和著作權聲明。小栗、展示文章與含有這些內容的截圖不在 MIT 授權內。每張照片各有使用條件。')}</p>
      <p>${t('The template uses your real trip dates. Its shortcuts use a plus button. The showcase adds a pretend clock and Xiaoli.','範本依旅程日期運作，右下角以「＋」開啟工具。展示版另外提供模擬時鐘和小栗。')}</p>
    </details>
    <h2>${t('Prepare instructions for your AI','準備給 AI 的指令')}</h2>
    <fieldset><legend>${t('1 · How will you work?','1 · 你怎麼使用 AI？')}</legend>
      ${radio('mode','project',t('AI can edit my project','AI 能編輯專案'),t('Open the unzipped folder in your coding tool.','讓 AI 讀取解壓縮的專案資料夾。'),choice.mode)}
      ${radio('mode','chat',t('Chat only','只能聊天'),t('Attach src/trip.json and docs/CUSTOMIZATION.md. You will still need to build the app.','附上 src/trip.json 和 docs/CUSTOMIZATION.md。拿到新行程檔後還要建置。'),choice.mode)}
    </fieldset>
    <fieldset><legend>${t('2 · How much detail?','2 · 想做哪一種行程？')}</legend>
      ${radio('style','simple',t('Simple itinerary','精簡行程'),t('Times, stops and short introductions.','時間、站點和短文。'),choice.style)}
      ${radio('style','illustrated',t('Illustrated guide','圖文導覽'),t('Add stories, field tips, photo ideas and sources.','加上故事、現場提醒、取景建議與出處。'),choice.style)}
    </fieldset>
    <label for="creator-text" class="create-heading">${t('3 · Copy and fill in the brief','3 · 複製後填入行程')}</label>
    <p>${t('Paste the instructions into your AI and fill the brackets there. Leave out booking codes, tickets, identity documents and phone numbers. Nothing is sent automatically.','貼到 AI 後再填寫方括號。請移除訂位代碼、票券、證件及電話。此頁只產生文字，不會自動傳送資料。')}</p>
    <p>${link(doc('docs/TRIP_BRIEF'),t('Blank brief','空白行程需求單'))} · ${link(doc('examples/trip-brief'),t('Completed example','看填寫範例'))}</p>
    <textarea id="creator-text" readonly rows="7" spellcheck="false">${esc(creatorPrompt(t,choice))}</textarea>
    <div class="create-actions"><button class="action" type="button" data-prompt-copy>${icon('note')}${t('Copy instructions','複製 AI 指令')}</button>
    <button class="action light" type="button" data-prompt-file>${icon('download')}${t('Save .txt','下載 .txt')}</button></div>
    <output role="status" aria-live="polite"></output>
    <h2>${t('Try a two-day trip first','先用兩天行程試做')}</h2>
    <p>${t('Ask your AI to compare examples/trip-brief.md with examples/trip.json. In a fresh copy, replace src/trip.json with examples/trip.json, rebuild and open the two-day guide. Search for D2 Sao Bento and open “A closer look”.','請 AI 對照 examples/trip-brief.zh-TW.md 和 examples/trip.json。在範本副本裡，用 examples/trip.json 取代 src/trip.json，重新建置並開啟兩日版。搜尋 D2 Sao Bento，點開「多看一點」。')}</p>
    <p>${t('On a phone? Fill in the brief and send it with the starter to someone who can run the project. A JSON file alone cannot be installed.','手邊只有手機？可把需求單和範本交給能建置的 AI 或朋友。單獨的 JSON 檔還無法安裝。')}</p>
    <p>${t('Before sharing, check the dates, pins, English and Chinese, and offline reopening. Anyone who can open a public site can read its itinerary.','分享前核對日期、圖釘、中英文和離線重開。能開啟公開網站的人都能讀取行程。')}</p>
    ${link(guide,t('Walkthrough and checks','完整教學與驗收步驟'))}
  </div>`;
}
export function bindCreator(root,t){
  const area=root.querySelector('textarea');
  const status=root.querySelector('output');
  let generation=0;
  root.onchange=event=>{
    const input=event.target;
    if(input.name!=='mode' && input.name!=='style')return;
    choice[input.name]=input.value;
    generation++;
    area.value=creatorPrompt(t,choice);
    area.scrollTop=0;
    status.textContent=t('Instructions updated.','指令已更新。');
  };
  root.querySelector('[data-prompt-copy]').onclick=async()=>{
    const id=++generation;
    try{
      await navigator.clipboard.writeText(area.value);
      if(id===generation)status.textContent=t('Copied. Paste into your AI and fill in the brief.','已複製。請貼給 AI，再填入你的行程。');
    }catch{
      if(id!==generation || !root.isConnected)return;
      area.focus();
      area.select();
      area.setSelectionRange(0,area.value.length);
      status.textContent=t('Copy the selected text using your device’s Copy command.','已選取指令，請用裝置的「複製」功能。');
    }
  };
  root.querySelector('[data-prompt-file]').onclick=()=>{
    generation++;
    try{
      download('tripweave-'+choice.mode+'-'+choice.style+'.txt',new Blob([area.value+'\n'],{type:'text/plain;charset=utf-8'}));
      status.textContent=t('Check your downloads for the instructions.','請到下載項目查看指令。');
    }catch{status.textContent=t('Could not download. Use Copy instructions instead.','無法下載，請改用「複製 AI 指令」。');}
  };
}
