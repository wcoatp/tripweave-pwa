// A local first-run page, generated from the exact prompts used in the app.
// It works straight out of the ZIP, without a web server or a module loader.
import { esc, translator } from '../src/core.js'
import { creatorPrompt } from '../src/creator.js'

export function starterPage(start, artwork, version) {
  const lessons = Array.from(start.matchAll(/\x60{3}text\n([\s\S]+?)\n\x60{3}/g),m=>m[1])
  if (lessons.length !== 2) throw Error('Expected two walkthroughs in START-HERE.md')
  const section = (lang,practice) => {
    const t = translator(lang)
    const card = (title,description,text) => `<details>
      <summary>${title}</summary>
      <p>${description}</p>
      <textarea rows="9" readonly spellcheck="false" aria-label="${title}">${esc(text)}</textarea>
      <div class="actions"><button type="button" hidden>${t('Copy instructions','複製指令')}</button><span role="status"></span></div>
    </details>`
    const project = t('Open the unzipped folder in your AI coding tool. Attach your brief and approved images.','用 AI 程式工具開啟解壓縮的專案副本，附上需求單與可用圖片。')
    const chat = t('Attach src/trip.json, docs/CUSTOMIZATION.md, the list of images and your brief. Hand the returned JSON to someone who can build the site.','附上 src/trip.json、docs/CUSTOMIZATION.md、圖片清單和需求單。取得 JSON 後，交給能建置網站的人。')
    const prompts = ['project','chat'].map(mode=>{
      const coding = mode === 'project'
      return `<h3>${coding?t('AI with project access','AI 可以編輯專案'):t('Chat only','只能聊天')}</h3>`+
        ['simple','illustrated'].map(style=>card(
          (coding?t('Project','專案'):t('Chat','聊天'))+' · '+(style==='simple'?t('Simple itinerary','精簡行程'):t('Illustrated guide','圖文導覽')),
          coding?project:chat,creatorPrompt(t,{mode,style}))).join('')
    }).join('')
    return `<section lang="${lang}" id="${lang}">
      <div class="hero"><div><small>TRIPWEAVE &nbsp; / &nbsp; MIT &nbsp; · &nbsp; v${version}</small>
      <h1>${t('Build your travel app with AI','用 AI 做自己的旅遊 App')}</h1>
      <p>${t('Start with this Portugal template. For a guide like Central Europe, add your own writing and licensed pictures.','從這份葡萄牙範本開始。喜歡中歐旗艦版的編排，就用自己的故事和有權使用的照片做圖文導覽。')}</p></div>
      <img alt="" src="data:image/svg+xml;base64,${artwork}"></div>
      <h2>${t('01 · Try a two-day guide','01 · 先試做兩天四站')}</h2>
      ${card(t('Practice with a project assistant','練習指令 · 給能改檔的 AI'),t('Open a new copy. Compare examples/trip-brief.md with examples/trip.json. The new guide should find São Bento on day two.','開啟一份新副本。對照 examples/trip-brief.zh-TW.md 與 examples/trip.json。建置後應能在第二天找到聖本篤車站。'),practice)}
      <h2>${t('02 · Prepare your trip','02 · 準備自己的行程')}</h2>
      <p>${t('Fill in docs/TRIP_BRIEF.md or complete the brackets after you paste a prompt. Include dates, a time zone, stops, times, verified coordinates and image rights.','填寫 docs/TRIP_BRIEF.zh-TW.md，或貼上指令後再填方括號。附上日期、時區、景點、時間、核對過的座標與圖片授權。')}</p>
      <p class="note">${t('Omit personal details, booking codes and tickets. This page works offline and sends nothing to an AI.','移除個資、訂位代碼與票券。這個頁面可以離線使用，不會將資料傳送給 AI。')}</p>
      <h2>${t('03 · Choose one prompt','03 · 選一份指令交給 AI')}</h2>
      ${prompts}
      <h2>${t('04 · Check before sharing','04 · 分享前驗收')}</h2>
      <ol>
        <li>${t('Ask for npm run check:trip, npm run release and a preview with npm start. Review dates, pins, both languages, search and offline reopening.','請對方執行 npm run check:trip 和 npm run release，用 npm start 預覽。核對日期、圖釘、雙語、搜尋和離線重開。')}</li>
        <li>${t('Keep LICENSE and third-party notices. Xiaoli and the showcase stories are reserved. Check each photo’s terms.','保留 LICENSE 與第三方聲明。小栗和展示文章保留權利。請逐張確認照片使用條件。')}</li>
        <li>${t('Only publish the contents of dist/ on your own HTTPS site after review. Full instructions are in docs/AI_GUIDE.md.','確認後才把 dist/ 內的網站放上自己的 HTTPS 網站。完整教學見 docs/AI_GUIDE.zh-TW.md。')}</li>
      </ol></section>`
  }
  return `<!doctype html>
<html lang="zh-TW"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>TripWeave · 用 AI 做旅遊 App · Build with AI</title>
<style>
*{box-sizing:border-box}body{background:#faf8f2;color:#142f2e;font:17px/1.75 system-ui,sans-serif;margin:auto;max-width:850px;padding:0 18px 56px;overflow-wrap:anywhere}
nav{display:flex;gap:20px;align-items:center;justify-content:end;padding:13px 0}nav strong{margin-right:auto;font:700 24px Georgia,serif}
a,summary,h2{color:#195749}a{text-underline-offset:4px}section{scroll-margin-top:58px}
#en:not(:target),#en:target+#zh-TW{display:none}
.hero{background:#154d44;color:#fffef7;display:grid;grid-template-columns:1.4fr 1fr;border-radius:20px;overflow:hidden}
.hero div{padding:clamp(18px,4vw,32px)}img{width:100%;height:100%;object-fit:cover}small{color:#ffe4b0;font-weight:650;letter-spacing:.06em}
h1,h2,h3{line-height:1.3;text-wrap:balance}h1{font-size:clamp(26px,4.8vw,36px);margin:.45em 0}h2{margin:1.45em 0 .6em;font-size:1.36rem}h3{font-size:1rem;margin:1em 0 .5em}p{margin:.6em 0}
details{background:#fffefa;border:1px solid #c9d6cc;border-radius:14px;padding:0 16px;margin:9px auto}summary{cursor:pointer;padding:13px 0;font-weight:650}details[open]{border-color:#195749}
textarea{width:100%;padding:12px;resize:vertical;font:inherit;font-size:16px;color:inherit;border:1px solid #b0c1b5;border-radius:10px}
button{border:0;padding:10px 17px;font:inherit;font-weight:bold;color:white;background:#195749;border-radius:9px;cursor:pointer}
.note{border-left:4px solid #b84c2d;background:#f5ebe1;padding:10px 16px}.actions{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin:8px 0 16px}
ol{padding-left:1.4em}li{margin:.6em 0}:focus-visible{outline:3px solid #b84c2d;outline-offset:3px}
@media(max-width:630px){.hero{grid-template-columns:1fr}img{height:135px;grid-row:1}nav{gap:14px;font-size:15px}nav strong{font-size:21px}}
</style></head><body>
<nav><strong>TripWeave</strong><a lang="zh-TW" href="#zh-TW">繁體中文</a><a lang="en" href="#en">English</a></nav>
<main>${section('en',lessons[1])}${section('zh-TW',lessons[0])}</main>
<script>
for(const button of document.querySelectorAll('button')){
  button.hidden=false
  button.onclick=async()=>{
    const card=button.closest('details'), area=card.querySelector('textarea'), status=card.querySelector('[role=status]')
    const zh=card.closest('section').lang==='zh-TW'
    try {
      await navigator.clipboard.writeText(area.value)
      status.textContent=zh?'已複製，請貼到 AI 對話中。':'Copied. Paste the instructions into your AI chat.'
    } catch {
      area.focus()
      area.select()
      area.setSelectionRange(0,area.value.length)
      status.textContent=zh?'已選取，請使用裝置的複製功能。':'Use your device’s Copy command on the selection.'
    }
  }
}
</script></body></html>\n`
}
