# Editions and upgrades · 版本差異與更新

[繁體中文](#兩條版本線) · [Changelog](../CHANGELOG.md) · [Release notes](RELEASE.md) · [Screenshots](SCREENSHOTS.md)

This guide compares the two TripWeave v1.7.0 builds. Explore the Central Europe showcase, or take the Portugal starter and publish your own itinerary.

| Feature | [Central Europe showcase](https://wcoatp.github.io/tripweave-pwa/central-europe/) | [Portugal starter](https://wcoatp.github.io/tripweave-pwa/) |
| --- | --- | --- |
| Journey | 14 days, seven towns and cities, 41 stops | Three days, nine stops in Lisbon, Sintra and Porto |
| Time | Preview five days before departure, any day and time on the road or the return home | The real clock in the trip’s time zone selects today during the trip |
| Floating tools | Xiaoli has four poses. Hide the character to keep a **+** button. | **+** opens the tools without a character pack |
| Weather | Starts with fictional data. Live destination weather on request. | Choose sample or live three-day forecast. A custom build may disable live requests. |
| Reading | 14 bilingual introductions, seven transfer notes. Every stop has a story, practical tip, photo idea and a source. | Short bilingual introductions with optional extra reading fields for your own content. |
| Imagery | Each of 41 stops has its own image. There are 45 credited photographs in all, including covers. | Original vector illustrations you can replace. |
| Customization | Read the showcase online or offline | Download settings in **More → Make it yours**, edit the stops and rebuild |
| Distribution | Display materials on a separate public branch and site path | Default branch, full source, editable Starter ZIP and ready-to-host deployment ZIP |
| Rights | Xiaoli and the stories are reserved. [Photo terms](https://wcoatp.github.io/tripweave-pwa/central-europe/#/credits) vary by image. | [MIT](../LICENSE) code, documentation text and sample. [Service terms](../THIRD_PARTY_NOTICES.md) apply separately. |

Both guides support bilingual offline search, links to selected pins, route sketches, opt-in location, a photo journal, reading preferences, illustrated installation and offline checks. Initial downloads, repairs, live forecasts and external links need a connection.

| In both guides | Where to find it |
| --- | --- |
| Copy or save AI instructions for a simple or illustrated guide. [See how to build it](AI_GUIDE.md). | **More → Build with AI** |
| Packing reminders, stays, meeting points and an all-day .ics calendar of the public schedule | **More → Trip checklist** |
| Daily and trip totals by currency (EUR, CZK, HUF, TWD, USD, GBP), all expenses as CSV and local ticket copies with optional JPEG | **More → Expenses & tickets** |
| Journal by day, photo downloads, printing, password-protected JSON export, preview counts and merge | **More → Memories & backup** |

See the [user guide](USER_GUIDE.md) for the LINE fallback, [moving records](USER_GUIDE.md#move-saved-records-to-another-device) for limits and [privacy](PRIVACY.md) for what leaves the browser. Use fictional data on either public demo.

## What changed

| Version | Changes in the code |
| --- | --- |
| [v1.0.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.0.0) | The MIT core and Portugal starter with offline plans, a route sketch and local journal. The 24 Portugal images and three walkthroughs in the [gallery](SCREENSHOTS.md) show that earlier interface. |
| [v1.1.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.1.0) | The separate Central Europe showcase introduced a day 7 preview in Vienna and a header menu with Xiaoli. The [original release](https://github.com/wcoatp/tripweave-pwa/blob/v1.1.0/docs/VERSIONS.md) documents that layout. |
| v1.2.0 | The floating tools replace the header menu. Preview any day, change the clock and see what comes next. Search local names, share a stop, follow the LINE guide and repair individual offline files. |
| v1.2.1 | The selected stop survives a language change and can be shared. Closely spaced pins move apart. Day and place searches work in either order. |
| v1.3.0 | Adds day introductions, transfer notes, illustrated reading cards and sources throughout Central Europe. The core supports the optional reading fields. |
| v1.4.0 | Adds an opt-in location check each time the map opens with permission, destination forecasts, private checklists, stays and calendar export. |
| v1.5.0 | Adds six-currency expense totals, ticket copies, journal printing and encrypted export with preview and merge. |
| v1.6.0 | Brings the bilingual manuals, edition comparison, upgrade and regression checks up to date. |
| v1.7.0 | Adds four AI prompts in each language, an editable Starter ZIP, a two-day example and `npm run check:trip` for itinerary validation. |

For published tags and packages, see [Releases](https://github.com/wcoatp/tripweave-pwa/releases). The checks below describe expected results. Record actual device results separately.

### Upgrading an existing guide

1. Keep the same bookmark or Home Screen icon. Save drafts first. From v1.5.0 onward, export and review a backup before updating. On older versions, copy important text and keep original photos separately. When the new build is available, open the guide online, wait for the download, close every tab and app window for the guide, then reopen it. Check **More** for **v1.7.0**.
2. Run **More → Offline access → Check offline files** in the browser or app you plan to use. Repair reported files while connected, then test a cold start offline. Repeat separately for each guide. See [privacy and storage](PRIVACY.md) before clearing any data.
3. For a custom site, back up your source, artwork, itinerary and important entries. Test a separate preview first. Keep the same origin, site path, trip ID and day order to retain journal associations. A site backup excludes browser data. Old itineraries may omit the optional reading and search fields. See [Customization](CUSTOMIZATION.md).

### Test the old and new builds

Use isolated test profiles and fictional entries. Run `npm run build` and `npm test` in the candidate source tree. To exercise an upgrade, serve both builds in turn at the same test address. Keep a second profile for a fresh installation. Never replace a live site to run these checks.

| Check | Expected result |
| --- | --- |
| In the old build, save a note and photo under the same day number in both guides. Add a checklist in v1.4 or later. | After upgrading and reopening offline, each guide shows only its own saved entries. Both photos still open. |
| Try a missing file or mixed revision during the test update. Then offer the complete build. | The old offline copy remains usable until the complete update is ready. Close all old windows and verify the new offline files. |
| In a fresh profile, open both guides in both languages. Select and share a map pin, switch languages and deny location. | The chosen stop stays selected. The map works without location. Links omit device coordinates and private entries. |
| Save EUR and CZK expenses, a sample ticket and a photo note. Review the CSV, calendar and journal print preview. | Totals stay separate. CSV contains only expenses, the calendar contains the public plan, and the journal contains notes and photos. |
| In both guides, open **Build with AI** offline and change the AI and guide options. | The instructions reflect each choice. The copied text or saved file includes a blank brief and no private records. |
| Export a backup using 12–256 characters. Test a wrong password and another trip. Cancel a valid preview before merging twice into the same trip in a fresh profile. | Incorrect attempts and cancellation leave records unchanged. The first merge adds missing IDs. The second adds zero. A lost password cannot be reset. |

## 兩條版本線

以下比較 TripWeave v1.7.0 的兩個版本。想看完整旅程，先開中歐旗艦展示。想自己做一本指南，從葡萄牙開源範例開始。

| 項目 | [中歐旗艦展示](https://wcoatp.github.io/tripweave-pwa/central-europe/) | [葡萄牙開源範例](https://wcoatp.github.io/tripweave-pwa/) |
| --- | --- | --- |
| 旅程 | 14 天、7 座城鎮、41 站 | 3 天 9 站，涵蓋里斯本、辛特拉與波多 |
| 日期與時間 | 可模擬出發前 5 天、旅途任一天和時刻，以及回程後 | 旅程期間依旅程時區的實際日期與時間判斷今日安排 |
| 浮動工具 | 小栗有四種姿勢，隱藏角色後仍有「＋」按鈕 | 用「＋」開啟工具，無須角色圖檔 |
| 天氣 | 預設顯示示範天氣，按下查詢才連網取得目的地預報。 | 可選示範資料或三天實際預報。自訂網站可關閉查詢。 |
| 閱讀 | 14 篇雙語導讀、7 段跨城移動提示，各站有故事、現場提醒、取景建議與來源。 | 提供簡短雙語介紹，可用選填欄位加入自己的文章。 |
| 影像 | 41 站各有一張實景照，連同封面，全站共 45 張照片，逐張列出出處。 | 可自行替換的原創向量插畫。 |
| 自訂 | 供線上及離線閱覽 | 到「更多 → 自訂旅程」下載設定檔，修改景點後重新建置 |
| 發布方式 | 展示素材使用獨立公開分支及網站路徑 | 預設分支、完整原始碼、可編輯的 Starter ZIP 和可直接架站的部署 ZIP |
| 權利 | 小栗與短文保留權利，照片依[個別授權](https://wcoatp.github.io/tripweave-pwa/central-europe/#/credits)使用 | 程式、文件文字和範例採 [MIT](../LICENSE)，另見[外部服務條款](../THIRD_PARTY_NOTICES.md) |

兩版都有雙語離線搜尋、選站地圖分享、路線示意圖、選用定位、圖文筆記、閱讀設定、安裝圖解與離線健檢。首次下載、修復、實際預報與外部連結需要連網。

| 兩版共用功能 | 入口 |
| --- | --- |
| 複製或下載精簡行程、圖文導覽的 AI 指令。[查看製作教學](AI_GUIDE.zh-TW.md) | 更多 → 用 AI 做旅遊 App |
| 行李與待辦、住宿、集合地點，以及公開行程的全天活動行事曆 .ics | 更多 → 行前與住宿 |
| EUR、CZK、HUF、TWD、USD、GBP 分幣別列出當日與全程支出、匯出全程 CSV、本機票券與選填 JPEG 附圖 | 更多 → 支出與票券 |
| 依日期翻閱筆記、下載照片、列印回憶錄、匯出加密 JSON、檢閱筆數和合併 | 更多 → 回憶與備份 |

從 LINE 外開失敗時，請看[使用指南](USER_GUIDE.md#出發前先準備好)。另見[移轉紀錄與容量限制](USER_GUIDE.md#換裝置時如何移轉紀錄)和[隱私說明](PRIVACY.md#資料放在哪裡)。公開展示站請使用虛構資料。

### 歷次版本重點

| 版本 | 主要變化 |
| --- | --- |
| [v1.0.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.0.0) | 公開 MIT 核心與葡萄牙範例，提供離線行程、路線示意圖和本機筆記。[圖庫](SCREENSHOTS.md)中的葡萄牙版 24 張截圖與 3 段動畫均為當時的介面。 |
| [v1.1.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.1.0) | 加入中歐旗艦展示，以維也納第 7 天示範旅途中情境，從頁首點小栗開啟選單。詳見[當時的版本說明](https://github.com/wcoatp/tripweave-pwa/blob/v1.1.0/docs/VERSIONS.md#兩條版本線)。 |
| v1.2.0 | 旅途工具移到右下角。任選展示日期與時刻，看下一站還有多久。新增當地地名搜尋、景點分享、LINE 圖解安裝及離線檔案修復。 |
| v1.2.1 | 切換語言與分享地圖時保留選站，鄰近圖釘會錯開，地名與日期的搜尋順序可互換。 |
| v1.3.0 | 中歐加入每日導讀、跨城移動、各站圖文與來源。核心支援選填閱讀欄位。 |
| v1.4.0 | 可選擇在地圖開啟且已授權時定位一次，新增目的地預報、待辦、住宿與行事曆下載。 |
| v1.5.0 | 加入六幣別分計、票券副本、列印回憶錄、加密備份與檢閱合併。 |
| v1.6.0 | 更新雙語操作手冊、兩版差異、升級及回歸測試。 |
| v1.7.0 | 中英文各提供四種 AI 指令，新增可編輯的 Starter ZIP、兩天練習與 `npm run check:trip` 行程檢查。 |

上表整理程式各階段的變化。已發布的版本與檔案請查[正式版本紀錄](https://github.com/wcoatp/tripweave-pwa/releases)。下方列的是待執行的驗收步驟，實機結果需另行記錄。

### 從舊版更新

1. 保留原有書籤或主畫面圖示。先儲存草稿。使用 v1.5.0 以後版本時可匯出並檢閱備份，更早的版本則先複製重要文字並另存原始照片。新版上線後，連網開啟指南並等候下載，關閉所有相關分頁及 App 視窗，重開後到「更多」確認顯示 v1.7.0。
2. 從旅行時會用的入口，開啟「更多 → 離線使用 → 檢查離線檔案」。連網補齊缺漏後，再實測離線重開。兩個版本要分別檢查。清除網站資料前請先看[隱私與儲存說明](PRIVACY.md#資料放在哪裡)。
3. 自行架站時，請先備份原始碼、圖像、行程和重要筆記，在獨立環境測試。保留原有網站來源、路徑、旅程識別碼與天數順序，筆記才能對應到原本的行程。網站備份不含瀏覽器內的資料。閱讀和搜尋的新增欄位都是選填，舊行程可沿用。詳見[製作新行程](CUSTOMIZATION.md#製作新行程)。

### 新舊版驗收步驟

請在獨立測試環境使用虛構資料。先在待驗版本執行 `npm run build` 和 `npm test`。升級測試請在同一個測試網址依序提供舊版和新版，另用全新瀏覽器設定檔驗證首次開啟。請勿在正式站測試更新失敗情境。

| 測試方式 | 預期結果 |
| --- | --- |
| 在兩個舊版指南的同一天各存一筆不同的圖文筆記。若版本已達 v1.4，再加入待辦。 | 更新後離線重開，兩版各自看見原有紀錄，照片可開啟，資料不混用。 |
| 測試更新時先提供缺檔或混版內容，再換成完整新版。 | 更新成功前原本離線版本仍可開啟。關閉所有舊視窗後，驗證新版離線檔案。 |
| 用全新設定檔在兩版切換中英文，選站、分享地圖並拒絕定位。 | 選站保留，無定位也能使用地圖。連結不含手機座標或私人紀錄。 |
| 新增歐元與捷克克朗支出、示範票券和圖文筆記，查看 CSV、行事曆及回憶錄列印預覽。 | 不同幣別分開加總。CSV 只含支出，行事曆只含公開行程，回憶錄只列圖文筆記。 |
| 在兩版離線開啟「用 AI 做旅遊 App」，切換 AI 能力和行程風格。 | 指令會隨選項更新，複製或下載的文字附空白需求欄位，不含私人資料。 |
| 用 12～256 字密碼匯出。先試錯誤密碼、不同旅程，再取消一次有效檢閱，最後在新設定檔的同一旅程連續合併兩次。 | 錯誤與取消都不改動資料。首次合併只補缺少的紀錄，第二次新增 0 筆。密碼遺失無法重設。 |
