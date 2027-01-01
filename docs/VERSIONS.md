# Editions and upgrades · 版本差異與更新

[繁體中文](#兩條版本線)

**TripWeave v1.0.0 is the first open-source release.** The Central Europe guide and TripWeave have independent version histories. A larger version number on the bespoke guide does not imply an upgrade for TripWeave users.

| Area | Central Europe v3.67.1 | TripWeave v1.0.0 |
| --- | --- | --- |
| Audience | Travelers on a specific 14-day itinerary | People building and using their own guides |
| Trip | Fixed dates and regional editorial coverage | A three-day Portugal example, with configurable dates, stops and destination labels |
| Language | Traditional Chinese and English | English and Traditional Chinese, including sample content |
| Brand | A dedicated character and artwork | Replaceable logo, colors and optional guide illustration |
| Offline use | Dedicated trip materials | Built-in itinerary, local artwork and route diagram after initial download |
| Distribution | A separately managed Firebase site | Static site for GitHub Pages, Firebase Hosting or your own HTTPS server |
| Rights | Owners retain their content and character rights | MIT for the distributed project, with [separate service terms](../THIRD_PARTY_NOTICES.md) |

### What transfers?

A new installation starts with its own guide. No previous site is contacted to import its schedule, private notes or photos. Existing travelers can keep using their original address. If you maintain your own guide, start from the [sample format](CUSTOMIZATION.md) with text and artwork you have permission to distribute.

### Before a future update

Use the [release notes](https://github.com/wcoatp/tripweave-pwa/releases) for version-specific changes, limits and migration steps. Back up your source, editable trip data and artwork. Keep a copy of the currently deployed build. Check the update with sample data in a separate preview before publishing. A copy of the website files does **not** back up travelers’ local journal entries.

## 兩條版本線

**TripWeave v1.0.0 是第一個開源版本。** 中歐專屬站與 TripWeave 各自編號、各自更新，兩邊的版號無法直接比較新舊。

| 項目 | 中歐專屬版 v3.67.1 | TripWeave v1.0.0 |
| --- | --- | --- |
| 使用對象 | 參加固定 14 天旅程的旅伴 | 想製作或使用自己旅行指南的人 |
| 行程 | 既定日期及專屬地區內容 | 內附葡萄牙三日範例，可調整日期、站點及目的地名稱 |
| 語言 | 繁中、英文 | 英文、繁中，含雙語示範內容 |
| 品牌 | 專屬角色及圖像 | 可換標誌、配色及選用的助手插圖 |
| 離線使用 | 該趟旅行的專屬資料 | 首次下載後可看行程、內附插圖及路線示意圖 |
| 部署 | 獨立管理的 Firebase 網站 | 可架於 GitHub Pages、Firebase Hosting 或自己的 HTTPS 伺服器 |
| 權利 | 專屬內容和角色權利由原權利人保留 | 隨專案提供的內容採 MIT，另見[外部服務條款](../THIRD_PARTY_NOTICES.md) |

### 舊資料會跟著過來嗎？

新安裝的 App 會載入自己的行程，不會連回舊站匯入行程、筆記或照片。原有旅伴繼續使用原網址即可。想自建一份新指南，請依[範例格式](CUSTOMIZATION.md)填入有權公開散布的文字和圖像。

### 往後更新前

請先看[版本發布說明](https://github.com/wcoatp/tripweave-pwa/releases)，核對該版改動、已知限制與移轉步驟。備份原始碼、行程資料和圖像，保留目前已部署的網站檔案。先用示範資料在獨立環境驗證，再更新網站。備份網站檔案**不會**一併備份旅伴手機裡的筆記。
