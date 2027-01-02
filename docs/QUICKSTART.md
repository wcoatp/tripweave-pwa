# Quick start · 快速入門

[繁體中文](#在本機試用) · [Customize](CUSTOMIZATION.md) · [Deploy](DEPLOYMENT.md)

## Try it as a traveler

Open the [Portugal demo](https://wcoatp.github.io/tripweave-pwa/) on your phone. Open **Overview**, choose a day, tap a stop and compare it with the route. Try the language switch. Wait for **Saved offline** on the overview before you disconnect and reopen the same address. During your trip the app opens the current day by default.

Use sample notes in the demo. Journal entries belong to that browser’s storage. A different browser, device or deployment can have a separate journal.

## Start with an AI assistant

Use the editable **Portugal** template for both a short itinerary and a guide like Central Europe with your own writing and artwork. In either v1.7.0 guide, **More → Build with AI** gives you instructions to paste into your AI tool. Follow [Start here](../START-HERE.md) for a two-day practice trip or the [AI walkthrough](AI_GUIDE.md) for your own. A chat assistant can help write `trip.json`. Only a built site can be hosted.

## Run your own copy

Install [Node.js](https://nodejs.org/) 22.2.0 or later with npm (24 recommended). Download the [editable Starter](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/tripweave-starter-v1.7.0.zip), [check its checksum](DEPLOYMENT.md#verify-one-zip) and extract it. For GitHub Actions use the [full source](https://github.com/wcoatp/tripweave-pwa/archive/refs/tags/v1.7.0.zip) or clone the repository. Open a terminal in the folder containing `package.json`.

```sh
npm ci
npm run check:trip
npm run build
npm test
npm start
```

Open [the local preview](http://127.0.0.1:4173/) on the **same computer**. The [project-path preview](http://127.0.0.1:4173/tripweave-pwa/) simulates the directory layout of GitHub Pages. Check that the cover, day list and detail pages all load. The preview only listens on the computer’s loopback address. For a physical phone, use your own [HTTPS deployment](DEPLOYMENT.md).

### Make one change

1. In [`src/trip.json`](../src/trip.json), replace the top-level `title` with `{"en":"A weekend by the river","zh-TW":"河畔週末小旅行"}`. Keep the commas between fields.
2. Stop the preview with Ctrl+C. Run `npm run check:trip`, `npm run build`, `npm test` and `npm start` again.
3. Visit the preview online and check the title in **Overview** in both languages. If you still see the old guide, let the new version download, close every tab and installed window using this preview, then reopen it.

Continue with [dates, stops and branding](CUSTOMIZATION.md). For a prebuilt site, use the **tripweave-pwa-v1.7.0.zip** release asset and [deployment guide](DEPLOYMENT.md).

| Symptom | What to check |
| --- | --- |
| No `package.json` | Open the source folder. A ready-to-host ZIP contains the compiled site. |
| A field fails validation | Read the field path in the error. Index zero means the first day or stop. Check [the data guide](CUSTOMIZATION.md). |
| The port is busy | Stop the previous preview or set the `PORT` environment variable and use the printed address. |
| A blank page from a file manager | Use the preview server. The app fetches files relative to its HTTP address. |

## 在本機試用

### 只想看看旅途中的畫面

用手機開啟[葡萄牙示範行程](https://wcoatp.github.io/tripweave-pwa/)，從「總覽」選一天、點進景點，再回到地圖看各站的位置。切換語言後，等總覽出現「已備妥離線行程」，試著斷網再開啟同一個網址。旅程期間開啟首頁時，預設會顯示當天行程。

示範站請使用虛構筆記。筆記保存在目前瀏覽器的儲存空間，換瀏覽器、裝置或網站可能會看到另一份紀錄。

### 請 AI 幫忙

精簡行程和圖文導覽都用 **MIT 葡萄牙範本**，可參考中歐的版面，搭配自己的文章和圖片。v1.7.0 兩版都能到「更多 → 用 AI 做旅遊 App」複製指令，貼到自己的 AI 工具。可以[先練習兩天四站](../START-HERE.md)，也能直接照[教學](AI_GUIDE.zh-TW.md)換成自己的旅程。一般聊天能協助寫出 `trip.json`，還要經過建置才能架站。

### 在電腦上動手做

安裝含 npm 的 [Node.js](https://nodejs.org/) 22.2.0 以上版本（建議 24），下載 [Starter 可編輯範本](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/tripweave-starter-v1.7.0.zip)，[核對檔案](DEPLOYMENT.md#核對下載檔)後解壓縮。想使用 GitHub Actions，請選[完整原始碼](https://github.com/wcoatp/tripweave-pwa/archive/refs/tags/v1.7.0.zip)或複製程式倉庫。在有 `package.json` 的目錄開啟終端機，依序執行[上方五個指令](#run-your-own-copy)。

在**同一台電腦**開啟[本機預覽](http://127.0.0.1:4173/)。另有[子路徑預覽](http://127.0.0.1:4173/tripweave-pwa/)可模擬 GitHub Pages 的目錄結構。確認封面、每日清單和景點頁都能顯示。本機伺服器僅接受這台電腦的連線，手機實測請使用[自己架設的 HTTPS 網站](DEPLOYMENT.md)。

### 先改一次標題

1. 開啟 [`src/trip.json`](../src/trip.json)，將最外層的 `title` 值換成 `{"en":"A weekend by the river","zh-TW":"河畔週末小旅行"}`，保留欄位間的逗號。
2. 按 Ctrl+C 停止預覽，再依序執行 `npm run check:trip`、`npm run build`、`npm test`、`npm start`。
3. 連線開啟預覽，在「總覽」切換語言核對標題。若仍顯示舊版，等新版下載完成，關閉所有開著這份預覽的分頁與已安裝 App 視窗，再重新開啟。

接著可調整[日期、景點與品牌](CUSTOMIZATION.md)。若要直接架設葡萄牙範例，請選部署包 **tripweave-pwa-v1.7.0.zip**，並參閱[部署說明](DEPLOYMENT.md)。

| 遇到的狀況 | 建議檢查 |
| --- | --- |
| 找不到 `package.json` | 確認目前在原始碼目錄。部署用 ZIP 內是建置完成的網站。 |
| 欄位驗證失敗 | 查看錯誤指出的欄位路徑。編號 0 表示第一天或第一站。參考[資料格式](CUSTOMIZATION.md)。 |
| 連接埠已被使用 | 停止先前啟動的預覽，或設定 `PORT` 環境變數並開啟終端機顯示的網址。 |
| 從檔案總管開啟後一片空白 | 請用預覽伺服器。App 會依 HTTP 網址讀取其他檔案。 |
