# TripWeave · 從這裡開始 / Start here

**要做自己的旅遊 App，請用這份 MIT 葡萄牙範本。** 中歐旗艦版示範怎麼安排導讀、照片與長文。兩版共用地圖、雙語、離線行程與旅途工具。想做圖文版也從這裡開始，換上自己的內容即可。

[繁中教學](docs/AI_GUIDE.zh-TW.md) · [空白需求單](docs/TRIP_BRIEF.zh-TW.md) · [填寫範例](examples/trip-brief.zh-TW.md) · [行程檔](examples/trip.json)

**在 Starter 壓縮檔中**，解壓後可用瀏覽器開啟同一層的 `START-HERE.html`，直接選擇並複製指令。也可以照著下方文字版操作。

## 01｜第一次先做兩天

把開啟的範本副本交給能讀寫專案的 AI。先用虛構的教學行程練習，不用提供個資或 API 金鑰。

```text
請讀 START-HERE.md 和 docs/AI_GUIDE.zh-TW.md，在新副本做「河港兩日散步」。
對照 examples/trip-brief.zh-TW.md 與 examples/trip.json，先檢查兩天四站的日期、座標與圖檔。
將 examples/trip.json 複製為 src/trip.json。保留原有功能、測試、LICENSE 和第三方聲明。
執行 npm ci、npm run check:trip、npm run release，再用 npm start 提供本機預覽。
檢查中英文，搜尋 D2 Sao Bento 並打開「多看一點」。列出實測結果、未驗項目與交付檔。
只在這份副本工作，不要上傳或發布。
```

## 02｜換成自己的行程

1. 另開一份範本副本。複製[空白需求單](docs/TRIP_BRIEF.zh-TW.md)，填妥日期、時區、城市、每站時間與座標，附上可用的圖片。未確認就留待核對。
2. 依[教學](docs/AI_GUIDE.zh-TW.md)選擇能改專案或只能聊天的指令。一般聊天只需提供乾淨的 `src/trip.json`、`docs/CUSTOMIZATION.md`、可用檔名和需求單。取得 JSON 後還要放回專案建置。
3. 請 AI 先理解中文的意思，再寫旅伴讀得懂的英文。要圖文版就加上自己的導讀、照片、故事、現場提示與來源。保留 [MIT 聲明](LICENSE)，不要複製小栗或中歐文章。照片須逐張確認[使用條件](THIRD_PARTY_NOTICES.md)。
4. 預覽確認後才決定是否架站。只部署 `dist/` 的內容。公開網址能被轉傳，請移除訂位資料、證件、私人住宿地址、票券條碼和照片定位資訊。

## English · Make your first guide

**Use this MIT Portugal starter for either a simple itinerary or an illustrated guide.** Central Europe shows how day introductions, photographs and stories can fit together. Both guides use the same map, bilingual interface, offline features and travel tools.

[AI walkthrough](docs/AI_GUIDE.md) · [Blank brief](docs/TRIP_BRIEF.md) · [Completed brief](examples/trip-brief.md) · [Example itinerary](examples/trip.json)

Inside the extracted starter, open `START-HERE.html` in a browser to choose and copy a prompt offline. Or open a fresh copy in an AI coding tool and try the following request. The practice itinerary uses fictional dates and needs no private information or API key.

```text
Read START-HERE.md and docs/AI_GUIDE.md. Build the Two days by the harbour example in this copy.
Compare examples/trip-brief.md with examples/trip.json. Check the two days, four stops, coordinates and images.
Copy examples/trip.json to src/trip.json. Keep the features, tests, LICENSE and third-party notices.
Run npm ci, npm run check:trip and npm run release. Start the local preview with npm start.
Check both languages, search for D2 Sao Bento and open A closer look.
List the deliverables and separate verified results from anything you could not check.
Work locally in this copy only. Do not upload or publish.
```

For your own trip, fill in the blank brief and follow the walkthrough in a fresh copy. Chat-only assistants can return a replacement JSON file. You or a collaborator will still need to build it. Ask for natural English that conveys the meaning of the Chinese. Keep the [MIT notice](LICENSE), use original writing and check [image rights](THIRD_PARTY_NOTICES.md). The showcase character and articles are reserved. Remove private details, codes and location metadata before sharing any files. Only the contents of `dist/` belong on your web host.

## 檔案怎麼分 / Which file goes where?

| File | 用途 | Purpose |
| --- | --- | --- |
| `tripweave-starter-v1.7.0.zip` | 解壓後交給 AI 的可編輯範本 | Editable source for your AI or developer |
| `src/trip.json` | 旅程內容，改完要重新建置 | Itinerary data to edit before building |
| `release/tripweave-pwa-v1.7.0.zip` | 建置後的網站，解壓後部署 | Extract the finished website onto your host |
| `release/SHA256SUMS.txt` | 核對部署包 | Check the deployment ZIP |

使用 Node.js 22.2 以上版本，建議 24。Starter 不含自動發布流程。若要使用 GitHub Actions，請從完整原始碼開始。詳見[部署教學](docs/DEPLOYMENT.md)。

Use Node.js 22.2 or newer, preferably 24. This starter omits automatic deployment workflows. Use the full repository source if you want GitHub Actions. See [deployment options](docs/DEPLOYMENT.md).
