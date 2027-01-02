# Design a trip · 建立自己的行程

[繁體中文](#製作新行程) · [Sample JSON](../src/trip.json) · [Validation rules](../src/core.js)

## Change the itinerary

For help from an AI, use the [walkthrough](AI_GUIDE.md) and [blank brief](TRIP_BRIEF.md). Both a simple itinerary and a richly illustrated guide use the MIT Portugal source. Compare the [completed brief](../examples/trip-brief.md) with [its JSON](../examples/trip.json) for a two-day example. Put new image credits and terms in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

Keep a copy of the sample outside `src/`. Edit [`src/trip.json`](../src/trip.json) in UTF-8. Every bundled itinerary and asset is public on a public site. Use content you can redistribute and remove photo metadata, contacts, booking references, access codes and private meeting points.

For a first exercise, keep the sample’s existing artwork and replace the entire JSON file with this one-day walk.

```json
{
  "id": "riverside-walk",
  "brand": "Slow Walks",
  "country": {"en": "Portugal", "zh-TW": "葡萄牙"},
  "title": {"en": "A day in Porto", "zh-TW": "波多一日散步"},
  "subtitle": {"en": "From the station to the river", "zh-TW": "從車站慢慢走到河岸"},
  "start": "2027-05-14",
  "timeZone": "Europe/Lisbon",
  "weather": false,
  "theme": {"primary": "#195749", "accent": "#b84c2d"},
  "logo": "assets/mark.svg",
  "cover": "assets/porto.svg",
  "assistant": null,
  "days": [
    {
      "city": {"en": "Porto", "zh-TW": "波多"},
      "localName": "Porto",
      "title": {"en": "Downhill to the Douro", "zh-TW": "沿坡道走向杜羅河"},
      "stops": [
        {
          "time": "09:30",
          "lat": 41.1456,
          "lng": -8.6109,
          "image": "assets/tiles.svg",
          "localName": "Estação de São Bento",
          "title": {"en": "São Bento", "zh-TW": "聖本篤車站"},
          "text": {"en": "Meet under the station clock.", "zh-TW": "在車站的大鐘下集合。"}
        },
        {
          "time": "11:00",
          "lat": 41.1406,
          "lng": -8.6131,
          "image": "assets/porto.svg",
          "title": {"en": "Ribeira", "zh-TW": "里貝拉河岸"},
          "text": {"en": "Pick a bench beside the water.", "zh-TW": "在水邊找張長椅休息。"}
        }
      ]
    }
  ]
}
```

### Check the itinerary before building

Run `npm ci` once in the project root. Run `npm run check:trip` to check `src/trip.json` or `npm run check:trip -- examples/trip.json` to check the two-day example without changing the active trip. Both use the images in `src/assets/`. The checker reports duplicate keys, unsupported fields, missing translations and missing or empty image files. Leave out the showcase-only `edition` and `credits` fields. For `days[1].stops[0]`, check the first stop on day two. Verify the dates, actual pin locations, readable images and permissions separately.

### Choose a stable identity

- Use a new `id` for each trip. Choose 1–60 lowercase ASCII letters, digits or hyphens. Journals, expenses, tickets, packing and stay records use the deployment path, trip ID and **day position** within the browser’s storage. Keep those stable for updates. Changing the ID can hide existing entries. Inserting or reordering days can associate entries with the wrong date. Before migrating, ask travelers to save and preview an encrypted backup. Restores require the same trip ID and number of days. Check their order separately. A backup carries personal records only. Keep your source and assets separately.
- `brand` sets the installable app name. Keep it short, up to 36 characters. Give `country`, `title`, `subtitle`, day names, city labels, stop titles and text both `en` and `zh-TW` values. A multi-country guide can use a combined destination label.

### Set the calendar and stops

- Enter a real `YYYY-MM-DD` start date and one IANA time zone such as `Europe/Lisbon`. The entire trip uses that zone for today’s date. The length of `days` sets the number of consecutive dates, from 1 to 366. For a rest day, add a single free-time stop.
- Add 1–50 stops per day in ascending `HH:MM` order, using a 24-hour clock. Use numeric coordinates, latitude from −90 to 90 and longitude from −180 to 180. West and south are negative. The route diagram connects them in list order.
- Since v1.2.0, you can add a nonempty `localName` string to a day or a stop. Use the spelling travelers will see on signs. A day’s name also applies to searches for its stops. The sample above matches `D1 estacao` without typing the accent. Omit the field if you have no local name. Both `en` and `zh-TW` titles remain required.
- Add optional `aliases` arrays of nonempty strings to days and stops. A day’s `aliases` apply to its city. For example, add `"aliases": ["Oporto", "波爾圖"]` to the Porto day. Search accepts both `D1 Oporto` and `Oporto D1`.
- Optional `intro` and `connection` fields use the same bilingual structure as `title`. The latter supplies the **Getting here** note. A day’s optional `cover` replaces its first stop’s image on the overview card.
- To add **A closer look**, provide all four stop fields together. Write `story`, `tip` and `shot` in both languages. Use a public HTTPS link without credentials for `source`. The reading card works offline. The source link requires a connection. Keep the short `text` as an introduction.
- Keep stop order stable after sharing links. Day, stop and selected map links use positions, so reordering them can send a saved link to a different place.
- Live weather is optional. The user’s request sends the first stop’s approximate coordinates for that day to Open-Meteo. The free endpoint is for [non-commercial use](https://open-meteo.com/en/terms). Set `"weather": false` to hide live requests, including on commercial sites. The labeled sample remains available.

### Replace the artwork

Use six-digit hex colors for `theme.primary` and `theme.accent`. Check contrast in both languages. Place artwork directly under `src/assets/`. Reference each file as `assets/name.webp`, with exact capitalization, ASCII letters, digits, underscores or hyphens in the base name and a `.svg`, `.png`, `.webp` or `.jpg` extension. Keep files small because the whole set is downloaded for offline use.

- Replace `logo`, `cover` and each stop’s `image`.
- For an illustrated tip on the overview, copy the `assistant` object from the sample with your own `image` and bilingual `tip`. Set it to `null` to hide the tip. The starter’s floating **+** remains available. Xiaoli’s poses and the showcase stories are [separately licensed](../THIRD_PARTY_NOTICES.md) and excluded from the MIT download.
- Replace `assets/icon-192.png` and `assets/icon-512.png` with square PNGs in those pixel sizes for installation. The app logo and installed icon are separate assets. The illustrated installation guide uses the published cover and app icon. Inspect both at phone width.

### Extend the language picker

Translating a trip and adding a UI language involve different steps. For a third locale such as `pt-PT`, retain the two existing translations and add that key to the localized objects. Extend the bilingual field list in [check-trip.mjs](../scripts/check-trip.mjs), the validator and `translator` in [core.js](../src/core.js). Update the language control, persisted choice, document language and date formatting in [app.js](../src/app.js). Check the initial labels in [index.html](../src/index.html) as well. Replace paired `t(english, traditionalChinese)` calls with keyed messages where needed, including [field views](../src/field.js), accessibility labels, error messages and the offline guide. Test the new selection after reload, with a missing translation, at phone width and offline. Add tests for fallback behavior.

### Test a shared stop before publishing

Try `?lang=en#/place/0/0` after your guide’s base URL. It should open the first stop in English. Check the same link in Chinese with `?lang=zh-TW#/place/0/0`. Try `?lang=en#/map/0/1` for the second stop in the one-day example. Change language and reopen the copied link to check the selected pin. Route positions start at zero. Keep the entire URL when testing an external browser from LINE. Confirm the correct stop opens, then check **More → Offline access** and repair any missing files while connected. Deploy each complete build together so the worker can verify the files.

After each edit, run `npm run check:trip`, `npm run build`, `npm test` and `npm start`. Open both languages, check the first and final day, inspect each image and test a fresh offline load after the initial download. See [deployment](DEPLOYMENT.md) when ready.

## 製作新行程

想請 AI 幫忙，請看[完整教學](AI_GUIDE.zh-TW.md)與[空白需求單](TRIP_BRIEF.zh-TW.md)。精簡行程與圖文導覽一律從 MIT 葡萄牙範本開始。可對照[填好的需求單](../examples/trip-brief.zh-TW.md)與[兩日行程檔](../examples/trip.json)，了解資料怎麼填。請把新增圖像的署名與授權條件記入 [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md)。

先把原始範例備份到 `src/` 以外的地方，再用 UTF-8 編輯 [`src/trip.json`](../src/trip.json)。想先試做一次，可保留範例圖像，用上方完整 JSON 覆蓋行程檔，建立「波多一日散步」。

公開架站後，所有隨網站附上的行程和檔案都可被下載。只用有權散布的素材，移除照片定位資訊、聯絡方式、訂位編號、門禁密碼與私人集合點。

### 建置前先檢查行程

初次使用先在專案根目錄執行 `npm ci`。執行 `npm run check:trip` 檢查 `src/trip.json`，或用 `npm run check:trip -- examples/trip.json` 單獨檢查教學範例，不會替換原有行程。兩者都使用 `src/assets/` 中的圖片。檢查會指出重複欄位、未支援欄位、缺漏的譯文，以及不存在或空白的圖檔。請勿加入展示專用的 `edition`、`credits`。錯誤位置若為 `days[1].stops[0]`，請看第二天第一站。日期、實際地點、圖片是否能開啟與授權仍要自行核對。

### 設定旅程識別碼與名稱

- 每趟新旅程使用獨立的 `id`，限 1–60 個小寫英文字母、數字或連字號。瀏覽器中的筆記、支出、票券、待辦與住宿紀錄依網站路徑、旅程識別碼和**天數順序**分組。更新同一趟旅程時請保留這些設定。更改識別碼可能讓舊筆記看不見，插入或重排行程也可能讓筆記對錯日期。變更前請旅伴匯出並檢閱加密備份。還原時須使用相同旅程識別碼與天數，日期順序則須自行核對。備份只含個人紀錄，網站原始碼與素材請另外保存。
- `brand` 是安裝時顯示的 App 名稱，最長 36 個字元。目的地 `country`、標題 `title`、副標題 `subtitle`，以及每日名稱、城市、景點名稱和介紹，都要填寫 `en` 與 `zh-TW`。跨國旅行可在目的地欄位並列多國名稱。

### 安排日期與景點

- `start` 請填入有效的 `YYYY-MM-DD` 日期，`timeZone` 使用 IANA 時區，例如 `Europe/Lisbon`。整段旅程以同一時區判斷今天。每多一個 `days` 項目就多一天，連續 1 至 366 天。休息日可留一站「自由活動」。
- 每天安排 1 至 50 站，依 24 小時制 `HH:MM` 順序排列。座標請填數值，緯度介於 −90 與 90，經度介於 −180 與 180。南緯、西經用負數。示意圖會依清單順序連線。
- v1.2.0 起，每一天和每個景點都可選填 `localName`。請填一個非空白字串，建議使用當地路牌上的拼法。該日地名也可用來搜尋當日各站。以上方範例來說，輸入 `D1 estacao` 就能找到聖本篤車站，無須輸入重音符號。沒有當地名稱可省略此欄，`en` 與 `zh-TW` 標題仍須填寫。
- 每日行程與景點都能加上 `aliases` 陣列，每個別名都要是非空白字串。上方波多行程若在當天加上 `"aliases": ["Oporto", "波爾圖"]`，就能搜尋 `D1 Oporto` 或 `Oporto D1`。
- 每天可用與 `title` 相同的雙語格式選填 `intro` 導讀和 `connection` 跨城移動提示。選填 `cover` 後，總覽的當日封面就會使用這張圖。省略時沿用第一站的圖片。
- 若要讓景點顯示「多看一點」，請保留 `text` 簡介，並一次填齊四個欄位。`story`、`tip`、`shot` 分別放入雙語故事、現場提醒與取景建議，`source` 填入不含登入資訊的公開 HTTPS 網址。文章可離線閱讀，開啟來源則需要網路。
- 分享後盡量保留每日站點順序。當日行程、景點與選站地圖連結都以清單位置識別，重排可能使舊連結指向另一站。
- 使用者按下查詢天氣後，才會把當日第一站的概略座標送到 Open-Meteo。免費服務[限非商業用途](https://open-meteo.com/en/terms)。商業站或不需要連線預報的網站，請設定 `"weather": false`，仍可查看有明確標示的範例。

### 更換配色與圖像

- `theme.primary` 與 `theme.accent` 使用六位十六進位色碼。請在雙語介面確認文字對比。
- 圖像直接放在 `src/assets/`，欄位填寫如 `assets/name.webp` 的相對路徑。檔名主體限英文字母、數字、底線與連字號，大小寫必須一致，副檔名可用 `.svg`、`.png`、`.webp` 或 `.jpg`。離線會下載整套素材，圖片請先壓縮。
- 分別替換 `logo`、`cover` 與每一站的 `image`。想在總覽顯示圖文提示，可依範例在 `assistant` 填入自有的 `image` 和雙語 `tip`。設為 `null` 即可隱藏提示，右下角「＋」仍可使用。小栗姿勢圖與中歐展示文章[另有使用條件](../THIRD_PARTY_NOTICES.md)，不包含在 MIT 下載包內。
- 安裝圖示另用 `assets/icon-192.png` 與 `assets/icon-512.png`，請分別製作對應尺寸的正方形 PNG。安裝圖解會使用公開封面及 App 圖示，請用手機尺寸檢查兩者。

### 新增第三種語言

若要加入葡萄牙文 `pt-PT`，請保留原有雙語，在各個多語欄位加入新語言，再修改 [check-trip.mjs](../scripts/check-trip.mjs) 的語言欄位清單和 [core.js](../src/core.js) 的驗證規則與 `translator`。在 [app.js](../src/app.js) 擴充切換選單、偏好儲存、頁面語言和日期格式，也請檢查 [index.html](../src/index.html) 的載入文字。將成對的 `t(英文, 繁中)` 改為依語言代碼取值的訊息，涵蓋[地圖、天氣與筆記](../src/field.js)、無障礙標籤、錯誤提示及離線說明。請測試重新載入、缺少譯文、手機寬度和斷網時的顯示，並補上缺少譯文時的自動測試。

### 發布前先試分享一站

在指南根網址後面加上 `?lang=en#/place/0/0`，應直接開啟第一天第一站的英文介紹。再用 `?lang=zh-TW#/place/0/0` 確認中文版。再以 `?lang=en#/map/0/1` 開啟上方範例第二站的地圖，切換語言並重新開啟複製的連結，確認選站仍然正確。網址中的天數與景點位置都從 0 開始。從 LINE 外開測試時，保留完整網址，確認到達正確景點，再到「更多 → 離線使用」檢查檔案並連網修復。每次請整批部署同一版建置結果，讓離線程式能核對內容。

每次改動後，依序執行 `npm run check:trip`、`npm run build`、`npm test`、`npm start`。切換兩種語言，檢查第一天、最後一天和所有圖像。確認首次下載完成後能離線重新開啟，再依[部署說明](DEPLOYMENT.md)架站。
