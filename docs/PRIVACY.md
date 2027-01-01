# Privacy in TripWeave v1.2.0 · 隱私與資料

[繁體中文](#資料放在哪裡) · [User guide](USER_GUIDE.md) · [Security reports](../SECURITY.md)

This page describes the code distributed in v1.2.0. Each person who hosts a copy controls its contents, hosting provider and any changes they make. The original app has no sign-in, analytics script, automatic journal upload or continuous location tracking.

The showcase remembers its preview phase, day and simulated time in this tab’s session storage when available. Its weather is fictional. Only the Portugal starter offers itinerary export and optional live weather. The two public guides use different paths on the same web origin. Use sample notes only.

## What stays on your device

| Item | Where it goes | How to manage it |
| --- | --- | --- |
| Language | Browser local storage for this site path, when available | Tap **繁中** or **EN** to change it. |
| Display | The browser can remember your theme, text size, contrast, animation and character preferences for this site path. | Change them under **More → Reading & display**. |
| Installation reminders | This browser remembers a local calendar day, a request to stop reminders or an installed status for the path and trip ID. If storage is blocked, preferences may be temporary. | **More → Install the app → Turn reminders back on**. LINE, a browser and the installed app may keep separate records. |
| Search, previous page and reading position | Search text, the last public page used in installation help and scroll positions stay in the current page’s memory. Search uses the published itinerary. | Clear the search field or reload. The app does not index your journal or location. |
| Guide files | The service worker saves the site files, including the published itinerary and artwork, for offline access. | In **More → Offline access**, check the saved files locally. Repair only downloads files that fail the check. This feature leaves journal entries and photos alone. |
| Draft text and photos | App memory in the current page, organized by day | Save before closing or reloading. Clear the text or remove the picture to discard a draft. |
| Saved journal | IndexedDB in the current browser, grouped by site path, trip identifier and day number | Open **Journal**, choose the day, tap the trash icon and confirm. This removes that entry and its saved picture. |
| Selected photo | A browser-generated JPEG copy, up to 1,440 pixels on its longest side | Keep your original separately. Removing the journal entry leaves the original photo alone. |
| Current position | **Locate me** requests one position from the browser. TripWeave computes distances on the device. | **Hide position** removes the marker. Leave the screen to discard the view. Manage location permission in the browser or device settings. |
| Downloaded itinerary | **Make it yours** creates a local JSON download with the published itinerary and your form changes. It excludes your journal and device position. | Manage the downloaded file separately. Check its contents before sharing. |

Anyone with access to an unlocked device and its browser profile may be able to read local entries. TripWeave provides no app lock or separate encryption layer. Browsers [share storage within an origin](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy#cross-origin_data_storage_access). A different path on the same host does not isolate data from other code on that origin. Use fictional notes on the public demo and a dedicated HTTPS origin for personal use.

Saved entries have no automatic expiration set by TripWeave. Storage limits, browser cleanup, private browsing sessions and lost devices can cause data loss. There is no built-in journal sync or recovery service. **Clearing site data may remove the journal, offline files and preferences together.** Copy important text and keep original photos elsewhere first.

## When information leaves the browser

- **Sharing and installation.** Use **Copy link to this page** on a day, place or map. The recipient sees the guide address, selected language, public page and, in the showcase, preview phase and active preview day where applicable. The copied URL omits the simulated clock, search terms, journal and phone position. The language in a shared link applies on opening, without replacing a saved choice. The recipient can forward the link.
- **Opening a link from LINE.** The install panel can copy or open the last public page viewed, falling back to the overview. It adds `openExternalBrowser=1` in LINE to request the browser hand-off. The host may see URL query fields such as language, preview mode, day and this flag. The section after `#` identifies the page in the browser. The app tries to remove the temporary query fields after reading them. Messaging apps and browser histories may retain the full address.
- **Repairing files.** The offline check reads the guide cache and tests images locally. When you request repair, the site receives requests for missing or damaged files, including a build identifier. Neither action sends journal entries, camera photos or coordinates from the phone.

- **Opening the site.** The host receives ordinary web requests and may log connection details. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) logs visitor IP addresses for security. Anyone who can read the public site can download its itinerary, including stop coordinates.
- **Checking live weather.** When you tap **Check forecast**, the app requests weather from Open-Meteo using the selected day’s first stop, rounded to two decimal places, and the trip time zone. The service also receives the connection’s IP address. The request excludes device location, journal text and photos. **View sample** uses built-in data. See [Open-Meteo’s terms and privacy information](https://open-meteo.com/en/terms).
- **Opening external links.** Google Maps receives the chosen stop’s coordinates. [Google](https://policies.google.com/privacy) and [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) apply their own policies when you follow their links. A public issue can expose whatever you write or attach.
- **Using device services.** The browser or operating system handles location, camera, file selection and the clipboard. Its permissions and privacy settings apply. TripWeave only writes to the clipboard when you choose a copy action. If the browser blocks access, the link is shown for manual copying.

If you suspect unexpected sharing or exposure, [report it privately](../SECURITY.md). Please use an invented example and leave out personal details.

## 資料放在哪裡

瀏覽器允許時，中歐展示版會在目前分頁保留模擬階段、日期和時刻，天氣為示範資料。只有葡萄牙範例提供行程匯出和選用的即時天氣。兩個公開範例使用不同路徑，但共用同一網站來源，請只填寫示範筆記。

以下說明適用於 v1.2.0 發布的程式。自行架站的人可以更換主機、內容或程式，請一併確認你使用的網站如何處理資料。原版無需登入，也沒有分析追蹤腳本、自動上傳筆記或持續追蹤位置的功能。

| 資料 | 保存方式 | 如何管理 |
| --- | --- | --- |
| 語言 | 瀏覽器允許時，依網站路徑儲存在本機。 | 點「繁中」或「EN」更換。 |
| 閱讀與顯示 | 瀏覽器依網站路徑記住配色、字級、對比、動態與角色設定。 | 到「更多 → 閱讀與顯示」調整。 |
| 安裝提醒 | 依網站路徑和旅程識別碼記住手機當天日期、停止提醒或已安裝狀態。若瀏覽器限制儲存，設定可能只暫時有效。 | 到「更多 → 安裝 App → 恢復安裝提醒」。LINE、手機瀏覽器和獨立 App 的紀錄可能分開。 |
| 搜尋與閱讀位置 | 搜尋詞、安裝教學記住的上一個公開頁面，以及捲動位置只留在目前網頁記憶體。搜尋使用已發布行程。 | 可清空搜尋欄或重整。搜尋範圍不含個人筆記和手機定位。 |
| 離線指南 | 瀏覽器快取網站檔案，包括已發布的行程及圖像。 | 到「更多 → 離線使用」在本機逐檔健檢。修復時只補下載檢查未通過的檔案，不會改動筆記和私人照片。 |
| 文字與照片草稿 | 暫存在當前頁面的記憶體，依日期分組。 | 關閉或重整前請儲存。若要放棄，可清空文字或移除圖片。 |
| 已存筆記 | 儲存在目前瀏覽器的 IndexedDB，依網站路徑、旅程識別碼和天數順序分組。 | 進入「筆記」選日期，點垃圾桶後確認，即可刪除該筆文字和附圖。 |
| 選取的照片 | 瀏覽器會產生一份 JPEG 副本，長邊最多 1,440 像素。 | 原圖請另行保留，刪除筆記不會刪掉原始照片。 |
| 目前位置 | 按「我的位置」才向瀏覽器請求一次定位。App 在裝置上計算距離。 | 按「隱藏位置」移除標記，離開地圖即結束這次顯示。可從瀏覽器或裝置設定管理定位權限。 |
| 下載的行程 | 「自訂旅程」下載的 JSON 包含已公開行程及表單修改內容，不含筆記及手機位置。 | 下載檔需另外管理。分享前請檢查內容。 |

能使用已解鎖裝置及該瀏覽器的人，可能讀得到筆記。TripWeave 沒有另外加上程式鎖或資料加密。瀏覽器會[依來源共享儲存空間](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy#cross-origin_data_storage_access)，同一來源的其他程式可能存取不同路徑的資料。在公開示範站請使用虛構筆記，私人使用建議另設獨立 HTTPS 網域。

TripWeave 沒有設定筆記到期日。裝置空間不足、瀏覽器清理、結束私密瀏覽或遺失手機都可能造成資料遺失。本版未提供筆記同步或雲端救援。**清除網站資料可能一併刪除筆記、離線行程與偏好設定。** 請先複製重要文字，並把照片原檔另行保存。

## 哪些操作會對外連線

- **分享行程**時，可在當日行程、景點或地圖按「複製這一頁的連結」。連結會帶入語言與公開頁面，中歐版另附模擬階段，旅途中也有模擬日期。網址不含模擬時刻、搜尋詞、筆記和手機定位。連結指定的語言只套用在開啟時，已儲存的語言偏好保持不變。收到連結的人仍可轉傳。
- **從 LINE 外開**時，安裝教學會開啟或複製最近瀏覽的公開頁面，找不到時回到總覽。在 LINE 使用此功能會加入 `openExternalBrowser=1`。主機可能收到語言、模擬階段、天數和外開旗標等查詢參數。`#` 後方的頁面位置由瀏覽器判讀。App 會嘗試在讀取後移除暫時參數，聊天軟體和瀏覽紀錄仍可能保存完整連結。
- **離線健檢**在本機讀取快取並測試圖像。按下修復時，主機會收到缺漏或損壞檔案的下載請求及建置識別碼。兩項操作都不會傳送筆記、私人照片或手機定位。

- **開啟網站**時，主機會收到正常網頁請求，也可能留下連線紀錄。[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) 會基於安全目的記錄訪客 IP。任何能讀取公開網站的人都能下載行程和景點座標。
- **查詢即時預報**時，App 會把所選日第一站的經緯度四捨五入至小數點後兩位，連同旅程時區送到 Open-Meteo。服務也會收到連線 IP。查詢不含手機定位、筆記或照片。「查看範例」使用內建資料。詳見 [Open-Meteo 服務與隱私說明](https://open-meteo.com/en/terms)。
- **開啟外部連結**時，Google 地圖會收到選定的景點座標。造訪 [Google](https://policies.google.com/privacy) 或 [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) 會適用各自的政策。公開議題中的文字與附件可能被任何人看到。
- **使用裝置功能**時，定位、相機、檔案選取及剪貼簿由瀏覽器或作業系統處理，依其權限及隱私設定運作。只有按下複製按鈕時才會把連結寫入剪貼簿。若被瀏覽器阻擋，畫面會顯示網址供手動複製。

若發現非預期的分享或資料外洩，請[私下回報](../SECURITY.md#回報方式)。請用虛構例子描述，避免附上個資。
