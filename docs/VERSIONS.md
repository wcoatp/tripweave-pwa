# Editions and upgrades · 版本差異與更新

[繁體中文](#兩條版本線) · [Changelog](../CHANGELOG.md) · [Release notes](RELEASE.md) · [Screenshots](SCREENSHOTS.md)

TripWeave v1.2.0 offers two guides. Explore the Central Europe showcase, or take the Portugal starter and publish your own itinerary.

| Feature | [Central Europe showcase](https://wcoatp.github.io/tripweave-pwa/central-europe/) | [Portugal starter](https://wcoatp.github.io/tripweave-pwa/) |
| --- | --- | --- |
| Journey | 14 days, seven towns and cities, 41 bilingual stories | Three days in Lisbon, Sintra and Porto |
| Time | Preview five days before departure, any day and time on the road or the return home | The real clock in the trip’s time zone selects today during the trip |
| Floating tools | Xiaoli has four poses. Hide the character to keep a **+** button. | **+** opens the tools without a character pack |
| Weather | Fictional sample | Sample and optional live three-day forecast |
| Imagery | One credited photograph per day, from several seasons | Original vector illustrations you can replace |
| Customization | Read the showcase online or offline | Download settings in **More → Make it yours**, edit the stops and rebuild |
| Distribution | Display materials on a separate public branch and site path | Default branch, source release and deployment ZIP |
| Rights | Xiaoli and the stories are reserved. [Photo terms](https://wcoatp.github.io/tripweave-pwa/central-europe/#/credits) vary by image. | [MIT](../LICENSE) code, documentation text and sample. [Service terms](../THIRD_PARTY_NOTICES.md) apply separately. |

Both guides support bilingual offline search, page links, route sketches, optional one-time location, a photo journal, reading preferences, illustrated installation and offline checks. Initial downloads and repairs need a connection. See the [user guide](USER_GUIDE.md) for the LINE fallback.

## What changed

| Release | What travelers received |
| --- | --- |
| [v1.0.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.0.0) | The MIT core and Portugal starter with offline plans, a route sketch and local journal. The 24 Portugal images and three walkthroughs in the [gallery](SCREENSHOTS.md) show that earlier interface. |
| [v1.1.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.1.0) | The separate Central Europe showcase introduced a day 7 preview in Vienna and a header menu with Xiaoli. The [original release](https://github.com/wcoatp/tripweave-pwa/blob/v1.1.0/docs/VERSIONS.md) documents that layout. |
| v1.2.0 | The floating tools replace the header menu. Preview any day, change the clock and see what comes next. Search local names, share a stop, follow the LINE guide and repair individual offline files. |

### Upgrading from v1.0.0 or v1.1.0

1. Keep the same bookmark or Home Screen icon. The two public addresses above are unchanged. Save drafts, open the guide online, let the update download and close every tab and app window for that guide. Reopen it and look for **v1.2.0** under **More**.
2. Run **More → Offline access → Check offline files** in the browser or app you plan to use. Repair reported files while connected, then test a cold start offline. Repeat separately for each guide. See [privacy and storage](PRIVACY.md) before clearing any data.
3. For a custom site, back up your source, artwork, itinerary and important entries. Test a separate preview first. Keep the same origin, site path, trip ID and day order to retain journal associations. A site backup excludes browser data. The new `localName` field is optional, so old itineraries can omit it.

## 兩條版本線

TripWeave v1.2.0 提供兩種體驗。想看完整旅程，先開中歐旗艦展示。想自己做一本指南，從葡萄牙開源範例開始。

| 項目 | [中歐旗艦展示](https://wcoatp.github.io/tripweave-pwa/central-europe/) | [葡萄牙開源範例](https://wcoatp.github.io/tripweave-pwa/) |
| --- | --- | --- |
| 旅程 | 14 天、7 座城鎮、41 篇雙語景點短文 | 3 天遊里斯本、辛特拉與波多 |
| 日期與時間 | 可模擬出發前 5 天、旅途任一天和時刻，以及回程後 | 旅程期間依旅程時區的實際日期與時間判斷今日安排 |
| 浮動工具 | 小栗有四種姿勢，隱藏角色後仍有「＋」按鈕 | 用「＋」開啟工具，無須角色圖檔 |
| 天氣 | 模擬天氣 | 示範資料及選用的三天即時預報 |
| 影像 | 每日一張主題照片，拍攝季節各異 | 可自行替換的原創向量插畫 |
| 自訂 | 供線上及離線閱覽 | 到「更多 → 自訂旅程」下載設定檔，修改景點後重新建置 |
| 發布方式 | 展示素材使用獨立公開分支及網站路徑 | 預設分支、版本原始碼與部署 ZIP |
| 權利 | 小栗與短文保留權利，照片依[個別授權](https://wcoatp.github.io/tripweave-pwa/central-europe/#/credits)使用 | 程式、文件文字和範例採 [MIT](../LICENSE)，另見[外部服務條款](../THIRD_PARTY_NOTICES.md) |

兩版都有雙語離線搜尋、頁面分享、路線示意圖、單次定位、圖文筆記、閱讀設定、安裝圖解與離線健檢。首次下載和補檔需要連網。從 LINE 外開失敗時，請看[使用指南](USER_GUIDE.md#出發前先準備好)。

### 歷次版本重點

| 版本 | 主要變化 |
| --- | --- |
| [v1.0.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.0.0) | 公開 MIT 核心與葡萄牙範例，提供離線行程、路線示意圖和本機筆記。[圖庫](SCREENSHOTS.md)中的葡萄牙版 24 張截圖與 3 段動畫均為當時的介面。 |
| [v1.1.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.1.0) | 加入中歐旗艦展示，以維也納第 7 天示範旅途中情境，從頁首點小栗開啟選單。詳見[當時的版本說明](https://github.com/wcoatp/tripweave-pwa/blob/v1.1.0/docs/VERSIONS.md#兩條版本線)。 |
| v1.2.0 | 旅途工具移到右下角。任選展示日期與時刻，看下一站還有多久。新增當地地名搜尋、景點分享、LINE 圖解安裝及離線檔案修復。 |

### 從 v1.0.0 或 v1.1.0 更新

1. 兩個公開網址維持不變，可保留原有書籤或主畫面圖示。先存好草稿，讓指南連網下載更新。關閉該版本所有分頁及 App 視窗，重開後到「更多」確認顯示 v1.2.0。
2. 從旅行時會用的入口，開啟「更多 → 離線使用 → 檢查離線檔案」。連網補齊缺漏後，再實測離線重開。兩個版本要分別檢查。清除網站資料前請先看[隱私與儲存說明](PRIVACY.md#資料放在哪裡)。
3. 自行架站時，請先備份原始碼、圖像、行程和重要筆記，在獨立環境測試。保留原有網站來源、路徑、旅程識別碼與天數順序，筆記才能對應到原本的行程。網站備份不含瀏覽器內的資料。新欄位 `localName` 為選填，舊行程可沿用。
