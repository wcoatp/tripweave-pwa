# Contributing to TripWeave · 參與開發

[繁體中文](#如何參與)

A clearer translation, an installation tip from a real phone, or a regression test can make a trip easier to follow. English and Traditional Chinese are both welcome.

## Start with a small change

- For a bug, start with the Portugal example and describe what you expected to happen. Include the app version, browser, launch mode and network state. For security or privacy concerns, use [the private reporting process](SECURITY.md).
- For a new feature, describe the traveler’s problem and what should happen offline. Discuss changes to the trip format, personal storage or permissions before implementing a migration.
- Work from the current default branch of your fork in a focused branch. See [Quick start](docs/QUICKSTART.md). Edit source files in `src/`. The build replaces `dist/`.

## Before submitting a pull request

Run these commands from the repository root with Node.js 22.2.0 or later (24 recommended).

```sh
npm ci
npm run build
npm test
npm start
```

1. Open [the nested preview](http://127.0.0.1:4173/tripweave-pwa/). Walk through the changed flow at phone width. Check keyboard focus, long labels and both languages. For text changes, translate the intent and verify the surrounding screen.
2. Allow the first online load to finish. Switch offline and reopen the itinerary. Verify that missing network access and denied permissions produce useful feedback. Use a fresh test profile with made-up journal entries.
3. Add a regression test where possible. For a visible change, attach a cropped before-and-after view using sample data. State what ran on a device, what ran in simulation and what remains untested.
4. Review every changed file. Leave out build outputs, personal itineraries, private deployment settings, tokens, contact details, original photos and screenshots with identifying information.

Explain the reason for the change, link a relevant issue and mention any effect on existing trips, cached files or saved journals. Never put private security reports in a pull request.

Contribute only material you can license. Core code uses the [MIT license](LICENSE). Include the source, license and attribution for any new third-party assets in [the notices](THIRD_PARTY_NOTICES.md). A separate travel site’s character artwork and editorial content stay with their rights holders.

## 如何參與

歡迎直接用繁體中文或英文討論。改善一句翻譯、補上手機實測經驗、寫一個避免問題再次發生的測試，都能幫助旅伴順利使用。

- 回報錯誤時，先用葡萄牙示範行程重現，說明預期結果、App 版本、瀏覽器、開啟方式與網路狀態。涉及資安或個資時，請依[私密回報流程](SECURITY.md)處理。
- 提案時，先說旅途中遇到什麼問題，以及離線時希望如何運作。涉及行程格式、個人資料儲存或權限變更，請先討論既有資料如何移轉。
- 從自己分支倉庫的最新預設分支另開工作分支，每次聚焦一件事。依[快速入門](docs/QUICKSTART.md)設定環境。程式請改在 `src/`，每次建置都會重新產生 `dist/`。

### 提交前檢查

用 Node.js 22.2.0 以上版本（建議 24），在倉庫根目錄依序執行上方四個指令。

1. 開啟[子路徑預覽](http://127.0.0.1:4173/tripweave-pwa/)，用手機寬度走一次改動流程。檢查鍵盤焦點、較長的按鈕文字與兩種語言。翻譯時先理解原意，再回到操作畫面讀一遍。
2. 首次連線載入完成後，切換離線並重新開啟行程。檢查斷網或拒絕授權時的提示。請用獨立的瀏覽器測試環境和虛構筆記。
3. 盡量補上能重現問題的測試。若介面有異動，請用示範資料附上修改前後的局部截圖，並區分真機、模擬及尚未測試的項目。
4. 逐檔核對異動，排除建置產物、私人行程、正式站設定、憑證、聯絡資料、私人照片與可識別個人的截圖。

送出 Pull Request 時，請說明修改原因、關聯議題，以及對既有行程、離線快取或已儲存筆記的影響。請勿把私密資安通報放進公開的 Pull Request。

只提交你有權授權的內容。核心程式採用 [MIT 授權](LICENSE)，第三方素材請在[授權清單](THIRD_PARTY_NOTICES.md)補上來源、授權及署名。其他旅遊網站的專屬角色和原創文章仍由原權利人保留。
