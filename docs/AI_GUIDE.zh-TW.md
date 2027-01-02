# 用 AI 做自己的旅遊 App

[English](AI_GUIDE.md) · [填寫行程需求](TRIP_BRIEF.zh-TW.md) · [看一份填好的範例](../examples/trip-brief.zh-TW.md)

**複製葡萄牙 MIT 範本，用中歐旗艦版找靈感。** 兩版共用核心程式。想要每天有導讀、每站有實景照和「多看一點」，也可以從葡萄牙版做起。

| 你想做的事 | 從哪裡開始 |
| --- | --- |
| 做一份可以帶出門的 App | 下載下方的 starter 範本，或複製 [GitHub 主分支](https://github.com/wcoatp/tripweave-pwa)。保留 [LICENSE](../LICENSE) 的著作權及授權聲明，換成自己的行程。 |
| 先看看成品會怎麼用 | 試玩[葡萄牙範例](https://wcoatp.github.io/tripweave-pwa/)的雙語、地圖和筆記。到[中歐展示](https://wcoatp.github.io/tripweave-pwa/central-europe/)看圖文如何安排。 |
| 想做出中歐版的閱讀體驗 | 在 MIT 範本選用圖文欄位，用自己的照片與原創文章。展示版的模擬時鐘與小栗動作不會隨行程檔移植。 |

小栗、展示文章及含有這些內容的截圖與動畫保留權利。照片各有授權，請逐張確認來源、使用條件及署名。給 AI 看設計時，可描述「先給一段短介紹，點開後再看故事、現場提醒和取景建議」。請勿要求 AI 抓取展示分支、重畫小栗或改寫展示文章來充當自己的內容。詳見[素材與外部服務](../THIRD_PARTY_NOTICES.md)。

## 01｜拿到可編輯的範本

最簡單的方式是下載 [tripweave-starter-v1.7.0.zip](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/tripweave-starter-v1.7.0.zip)，依 `SHA256SUMS.txt` 裡同名的那一行[核對下載檔](DEPLOYMENT.md#核對下載檔)。解壓縮後，用瀏覽器開啟 `START-HERE.html`，就能離線選擇中英文、複製四種指令。只有 Starter ZIP 附這個頁面。

把範本壓縮檔和填好的需求單一起交給能讀取壓縮檔的 AI，請它先看 [START-HERE.md](../START-HERE.md)。如果 AI 只能開啟資料夾，請選擇解壓縮後內含 `package.json`、`src/` 和 `scripts/` 的資料夾。另留一份未修改的備份。

也可以在 GitHub 的 `main` 分支選 **Code → Download ZIP**，或在[版本頁](https://github.com/wcoatp/tripweave-pwa/releases)下載 **Source code (zip)**。要使用 GitHub Actions，請選這類完整原始碼。另一個 `tripweave-pwa-v1.7.0.zip` 附件則是建好的葡萄牙網站。要讓 AI 換行程、重新建置，請選檔名含 **starter** 的範本或原始碼。

## 02｜用兩天的行程練習

對照[河港兩日散步的需求單](../examples/trip-brief.zh-TW.md)和[完成的行程檔](../examples/trip.json)，看看一句行程描述怎麼變成日期、站點與兩種語言。練習的日期是 2027 年 9 月 18、19 日，時區為 `Europe/Lisbon`。第一天從里斯本的聖露西亞觀景台走到商業廣場，第二天到波多，從聖本篤車站走到里貝拉河岸。第一次可以只練習一個改動。

> 請以 examples/trip.json 為底稿，將結果寫到副本的 src/trip.json。把旅程標題改為「沿著河岸過週末」，英文用 A Weekend by the Water。保留日期、兩天的站序與座標，列出你改動的欄位。

換成自己的行程時，另開一份範本副本，再複製[空白需求單](TRIP_BRIEF.zh-TW.md)，填入旅程起日、整趟採用的一個時區、每天的城市、時間、景點與已核對的座標。附上照片檔名和授權來源。還沒選好照片，可先保留範本插畫。

**只交給 AI 可以分享的資料。** 旅行社行程可先自行整理成日期、地點和時間，另寫自己的觀察。去掉旅客姓名、訂位代碼、護照、票券條碼、私人住宿地址及照片定位資訊。公開網站上的行程與圖片都能被讀取。私密細節留在裝置端，使用者仍應保護自己的裝置和備份。

## 03｜選擇你手上的 AI

v1.7.0 兩版都可到 **更多 → 用 AI 做旅遊 App**，先選「AI 能編輯專案」或「只能聊天」，再選「精簡行程」或「圖文導覽」。按「複製 AI 指令」或「下載 .txt」。貼到 AI 後再填方括號，或附上完整需求單。App 不會自動把行程送到 AI。

### AI 可以讀寫專案和執行指令

讓 AI 開啟剛解壓縮的專案副本，附上填好的需求單和允許使用的圖檔。也可直接複製這段。

```text
請用這份 TripWeave MIT 原始碼建立我的雙語旅行 App。先讀 START-HERE.md、src/trip.json、
src/core.js、docs/CUSTOMIZATION.md 和 THIRD_PARTY_NOTICES.md，再讀我的需求單。
先回報日期、時區、天數、各日站數、缺漏及需要我確認的內容。不要猜座標、營業時間或授權。
只在這份副本操作。保留 LICENSE 與外部素材聲明，不取用中歐展示分支、小栗或展示文章。
為新旅程另取 id，assistant 先設 null、weather 設 false。不要加 edition 或 credits。
等我確認後再改 src/trip.json 和必要的 src/assets/ 圖檔，保留既有功能及測試。
先理解中文想讓旅伴做什麼、看什麼，再寫自然英文。每一站要有繁中和英文，保留當地地名。
依需求單製作精簡行程或圖文導覽。圖文版請加入導讀和可展開的段落，列出核實過的來源。
若有新增圖片，請在 THIRD_PARTY_NOTICES.md 記錄署名和授權條件。
在專案根目錄依序執行 npm ci、npm run check:trip、npm run release，再用 npm start 預覽。
交付修改清單、完整原始碼、可部署 ZIP、校驗檔和預覽方式。
分開列出已實測、未驗證與仍待我補充的項目。不要替我公開、上傳或覆蓋任何現有站台。
```

### AI 只能在對話中回覆

附上乾淨的 [src/trip.json](../src/trip.json)、[欄位說明](CUSTOMIZATION.md)、可用圖片檔名和需求單。若無法附檔，貼上相關文字。將任務縮小到產生一份行程檔。

```text
請依附件的 TripWeave 格式產生一份完整 trip.json。先詢問缺漏的必要資料，
核對後只輸出可直接存檔的 JSON，保留繁中與英文，不加註解、程式碼圍欄或省略號。
請使用新行程 id 和我列出的本機圖檔，assistant 設為 null、weather 設為 false，省略 edition 和 credits。
理解中文原意後再寫自然的英文，保留地名、時間與數字。
若不能執行測試，請在交付前明說。這一步只交付行程檔，先不要發布。
```

把結果存成 UTF-8，再放進專案副本的 `src/trip.json`。若手邊無法執行程式，把原始碼、這個檔和圖片交給能建置的 AI 或協作者，請對方照下一節交付。**只拿到 JSON，還沒有可安裝的網址。**

## 04｜從行程檔到可分享的網址

在專案根目錄使用 Node.js 22.2 以上和 npm。以下示範先檢查教學範例，再檢查並建置目前的 `src/trip.json`。

```sh
npm ci
npm run check:trip -- examples/trip.json
npm run check:trip
npm run release
npm start
```

檢查教學範例時會用到範本附的插畫。若已刪除這些圖檔，略過第二行即可。檢查不會替換行程。若要看到「河港兩日散步」，先將 [examples/trip.json](../examples/trip.json) 複製到專案副本，取代 `src/trip.json`，再建置。在兩日版搜尋 `D2 Sao Bento`，應能找到第二天的聖本篤車站。打開「多看一點」，再切英文，核對展開的段落是否仍保留。

| 拿到的成果 | 怎麼驗收 |
| --- | --- |
| 行程檔和圖片 | 對照需求單核對日期、站序、地圖位置和圖文來源。通過格式檢查仍需要看地點對不對。 |
| 原始碼和建置結果 | 到同一台電腦的[本機預覽](http://127.0.0.1:4173/)看起日與最後一天。切換語言、搜尋景點、選地圖第二站再切語言。測完按 Ctrl+C 停止預覽。 |
| 部署包 | 網站在 `dist/`，部署用 ZIP 和 `SHA256SUMS.txt` 在 `release/`。建置只打包網站。請另外保留原始碼，以後才能修改、重新建置。 |
| 旅伴可開啟的 App | 確認可以公開後，照[部署教學](DEPLOYMENT.md)把 `dist/` 的內容放在自己的 HTTPS 網站。用手機開啟網址、安裝，等「已備妥離線行程」後再斷網重開並讀一站。 |

想做圖文版，可加每日 `intro`、跨城時的 `connection`。有足夠資料的景點才加上雙語 `story`、`tip`、`shot` 及一個 HTTPS `source`，四個欄位要一起提供。詳細格式見[自訂行程](CUSTOMIZATION.md)。

遇到錯誤時，把移除個資後的錯誤訊息和相關欄位交回給 AI。

> 請先解釋錯誤指向哪一天、哪一站。例如 days[1].stops[0] 是第二天第一站。只修必要欄位，不要移除驗證或測試。重跑同一檢查和建置，回報實際結果及仍需我確認的地方。
