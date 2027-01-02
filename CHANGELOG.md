# Changelog · 版本紀錄

## 1.7.0 · Build a guide with AI · 用 AI 做自己的旅遊 App

The following development checkpoints are combined into one release candidate. 中間版本為開發檢查點，統一收錄於本次候選版。

| Version | English | 繁體中文 |
| --- | --- | --- |
| 1.2.1 | Keep the selected map stop on language changes and shared links. Separate nearby pins and support more spellings. | 地圖選站可保留與分享，圖釘錯開，搜尋支援別名與語序變化。 |
| 1.3.0 | Add photo credits, field notes, 14 introductions and seven intercity transitions. | 41 站實景和延伸閱讀、14 天導讀、7 段跨城說明。 |
| 1.4.0 | Offer opt-in location, destination forecasts, calendar export, checklists and meeting points. | 可選定位、目的地預報、行事曆、行李與集合地點。 |
| 1.5.0 | Add a private ticket wallet, six-currency expense log, photo journal, print layout and encrypted backup preview. | 本機票券、六幣別支出、圖文回憶錄、列印與加密備份檢閱。 |
| 1.6.0 | Keep stories expanded across languages. Check both editions, data migration, responsive layouts and release boundaries. | 切換語言保留展開段落，擴充雙版本、資料升級、響應式排版與授權分離驗收。 |
| 1.7.0 | Add an editable MIT starter, an offline bilingual walkthrough, four AI prompts, a two-day example and a local itinerary checker. Verify a new build from the ZIP. | 新增可編輯的 MIT 範本、雙語離線教學、四種 AI 指令、兩日練習與本機行程檢查，並從下載包重新建置驗收。 |

[Get started](START-HERE.md) · [AI walkthrough](docs/AI_GUIDE.md) · [繁中教學](docs/AI_GUIDE.zh-TW.md)

## [1.2.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.2.0)

### Smart Travel Companion · 智慧旅行小幫手

- Reach six travel shortcuts and return to the top with floating controls. Choose a theme, larger text, high contrast and reduced motion. The showcase adds four Xiaoli poses.
- Open a shared stop from LINE, continue the illustrated guide in Safari or Chrome and manage reminders in that browser. The shared link keeps its destination and language.
- Preview any of 14 days and adjust local time for the next stop. Find places offline by day, date or local name. Return to the previous reading position.
- Verify stored files and image decoding. Repair only damaged items. Upgrades check file integrity before activating the new version.

小栗新增四種姿勢與浮動工具，另有回頂、大字、深色、高對比及減少動態選項。LINE 七步安裝圖解保留景點與語言，可自訂提醒。模擬日期與時間可自由調整，也能離線搜尋、返回閱讀位置，或逐檔檢查與修復離線指南。

Both URLs and journal identifiers stay the same. 兩版原網址及筆記識別碼不變。 [Upgrade guide · 更新說明](docs/VERSIONS.md) · [Screens and walkthroughs · 截圖與動畫](docs/SCREENSHOTS.md)

## [1.1.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.1.0)

### Central Europe showcase · 中歐旗艦展示

- Follow [14 days from Budapest to Prague](https://wcoatp.github.io/tripweave-pwa/central-europe/), with 41 English and Traditional Chinese stories across seven towns and cities.
- Preview the trip before departure, in Vienna on day 7 or back home. Tap Xiaoli for six travel tools. Each day links to [photograph credits](https://wcoatp.github.io/tripweave-pwa/central-europe/#/credits).
- The two READMEs lead with the showcase. The [Portugal gallery](docs/SCREENSHOTS.md) remains an archive of 24 screenshots and three walkthroughs from v1.0.0.

[中歐展示](https://wcoatp.github.io/tripweave-pwa/central-europe/)提供三國七座城鎮、14 天共 41 篇雙語短文。「行前」「旅途中」「回程後」可切換使用情境，點小栗就能用六項旅途工具。每日照片均附[作者及授權](https://wcoatp.github.io/tripweave-pwa/central-europe/#/credits)。中英文首頁以中歐為主，保留葡萄牙 v1.0.0 的 24 張畫面和 3 段動畫。

### Upgrading and reuse · 更新與使用範圍

The [Portugal starter](https://wcoatp.github.io/tripweave-pwa/) keeps its URL, trip ID and day order. Existing users can keep their bookmarks. Open the showcase separately to save it offline. The deployment ZIP still contains the MIT core and Portugal example. A separate branch serves the showcase content. Xiaoli, the Central Europe stories and the photographs fall outside MIT. See [rights and services](THIRD_PARTY_NOTICES.md).

葡萄牙範例沿用原網址、旅程識別碼與天數順序，可繼續使用原有書籤。請另開中歐版完成離線準備。部署 ZIP 仍提供 MIT 核心及葡萄牙範例。展示素材由獨立分支提供，小栗、中歐短文與照片均不在 MIT 授權範圍內。詳見[版本差異與更新](docs/VERSIONS.md#兩條版本線)。

## [1.0.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.0.0)

First open-source baseline. This edition starts its own version history. [Compare editions](docs/VERSIONS.md).

### Added · 新增

- Day-by-day itinerary with trip-zone dates, bilingual stop cards and a three-day Portugal example.
- Install guide, offline cache verification, interactive route sketches, optional weather and one-time location.
- A browser journal with local photo copies and in-memory drafts.
- Customizable JSON, icons, theme, guide character and downloadable settings.
- Static-site build, checksummed ZIP, automated checks and deployment guides.

首個開源版本提供葡萄牙三日範例、旅程時區判斷、中英雙語景點、主畫面安裝指引、離線檢查、互動路線圖、選用天氣和單次定位。圖文筆記存在瀏覽器，可自訂行程、圖示、配色及助手。附靜態網站建置工具、ZIP、校驗檔與部署文件。

### Upgrade and limitations · 升級與限制

No prior TripWeave data migration is required. Journal entries stay with their browser, site path, trip ID and day position. Back up important content before clearing site storage. See [release notes](https://github.com/wcoatp/tripweave-pwa/blob/v1.0.0/docs/RELEASE.md) for platform limits.

首版無須移轉舊資料。筆記以瀏覽器、網站路徑、旅程識別碼與日期順序區分。清除網站資料前請另行備份。[發布說明](https://github.com/wcoatp/tripweave-pwa/blob/v1.0.0/docs/RELEASE.md)列出平台限制。
