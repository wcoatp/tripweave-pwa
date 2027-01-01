# TripWeave v1.2.0 · 功能介紹

[繁體中文](#旅途中可以做什麼) · [Central Europe](https://wcoatp.github.io/tripweave-pwa/central-europe/) · [Portugal](https://wcoatp.github.io/tripweave-pwa/) · [Screenshots](SCREENSHOTS.md) · [Field guide](USER_GUIDE.md)

## On the road

Try the [Vienna preview](https://wcoatp.github.io/tripweave-pwa/central-europe/?lang=en&demo=during&day=7#/home). Set the local time to 10:30. The cathedral is the current stop and Graben is 30 minutes away on the schedule. Search for `Stephansdom` to open the cathedral story and copy a link to that page.

| Task | What you can do | Offline after setup |
| --- | --- | --- |
| Follow the day | In Central Europe, preview departure, any of 14 days or the return home. Portugal uses the actual date and time in the trip’s time zone. | Yes. The next stop follows the schedule, independent of GPS. |
| Find a place | Search the published guide by day, date, English or Chinese text and local names. Tap a result and return to the list. | Yes. Personal notes stay out of search. |
| Read and share | Switch languages on the same page. Copy a link to a day, stop or map with the chosen language. | Copying depends on browser permissions. Sending the link usually needs a connection. |
| Reach the tools | Tap Xiaoli in Central Europe or **+** in Portugal for the day, map, camera, journal, weather and install guide. The lower-left arrow returns to the top. | Yes, subject to device capabilities. |
| Read outside | **More → Reading & display** offers dark mode, larger text, high contrast and reduced motion. In the showcase, try four poses or turn off Xiaoli. | Yes |
| Get your bearings | Tap a numbered pin or a place on the route sketch. **Locate me** requests a single fix and shows straight-line distance to the nearest stop that day. | Position depends on the device. Google Maps directions need a connection. |
| Check the weather | Central Europe shows a fictional example. Portugal optionally requests a three-day forecast from today for the selected day’s first stop. | Only the labeled sample |
| Keep a journal | Attach one picture to a note or save either on its own. Entries stay in this browser, newest first. | Yes, with available storage |
| Get ready | Follow the illustrated steps from LINE, Safari or Chrome. Check every offline file and test whether images open. | The check works offline. Initial download, installation and repairs may need a connection. |

See [illustrated instructions](USER_GUIDE.md), [privacy and storage](PRIVACY.md) and [version differences](VERSIONS.md). The Central Europe schedule and weather are for practice.

### For guide creators

- Start with the three-day Portugal sample or [make a one-day guide](CUSTOMIZATION.md). Use 1–366 consecutive days, 1–50 stops per day and one trip time zone. Optional `localName` fields help travelers find places by the names on signs.
- In Portugal, use **More → Make it yours** to download a copy with new titles, start date and main color. Edit the stops, artwork and icons in the source, then rebuild. This download excludes personal notes.
- Publish the static files on [GitHub Pages, Firebase Hosting or another HTTPS host](DEPLOYMENT.md). No traveler accounts or application server are required. The [MIT distribution](../LICENSE) includes the core and Portugal. [Xiaoli, showcase stories and photographs](../THIRD_PARTY_NOTICES.md) have separate terms.

## 旅途中可以做什麼

開啟[維也納示範行程](https://wcoatp.github.io/tripweave-pwa/central-europe/?lang=zh-TW&demo=during&day=7#/home)，把模擬當地時間調到 10:30。這時正在參觀聖史蒂芬大教堂，再過 30 分鐘就輪到格拉本大街。搜尋 `Stephansdom`，便能打開教堂介紹，把這一頁的連結傳給旅伴。

| 想做的事 | 畫面與操作 | 事先下載後能離線用嗎？ |
| --- | --- | --- |
| 跟著行程走 | 中歐可以預覽行前、旅途中的任一天和回程後。葡萄牙依旅程時區的實際日期與時間顯示。 | 可以。下一站依表定時間判斷，無須定位。 |
| 找到景點 | 依天數、日期、中英文內容或當地名稱搜尋。點開結果後可返回清單。 | 可以，搜尋範圍只涵蓋公開行程。 |
| 閱讀與分享 | 在同一頁切換中英文。複製當日行程、景點或地圖連結，讓旅伴用指定語言開啟。 | 複製功能視瀏覽器權限而定，傳送訊息通常需要連網。 |
| 叫出旅途工具 | 點右下角的小栗或「＋」，開啟行程、地圖、拍照、筆記、天氣和安裝教學。左下角箭頭可回到頁首。 | 可以，拍照視裝置支援而定。 |
| 戶外閱讀 | 到「更多 → 閱讀與顯示」切換深色、放大文字、開啟高對比或關閉動態。中歐版也能預覽小栗的四種姿勢或隱藏小栗。 | 可以 |
| 確認位置 | 點路線示意圖編號或地名查看各站。按「我的位置」單次定位，查看當天最近一站的直線距離。 | 定位視裝置而定，Google 地圖導航需要連網。 |
| 查看天氣 | 中歐版使用模擬天氣。葡萄牙版可選擇查詢當日第一站的預報，從查詢當天起算三天。 | 可查看標明為示範資料的範例。 |
| 留下回憶 | 每筆可存一張照片、一段文字或兩者一起。筆記存在目前瀏覽器，最新一筆在最上方。 | 可以，需有本機儲存空間。 |
| 出發前準備 | 跟著 LINE、Safari 或 Chrome 圖解加入主畫面，逐檔檢查離線行程及圖片。 | 可離線健檢，首次下載、安裝和修復可能需要連網。 |

[看實際畫面](SCREENSHOTS.md) · [閱讀操作步驟](USER_GUIDE.md#出發前先準備好) · [隱私與儲存](PRIVACY.md#資料放在哪裡) · [兩版差異](VERSIONS.md#兩條版本線)

### 想自己製作旅行指南

- 可沿用葡萄牙三日行程，或依照[一日遊範例](CUSTOMIZATION.md#製作新行程)修改。每趟旅行可安排連續 1 至 366 天，每天 1 至 50 站，整趟使用同一個旅程時區。選填 `localName`，讓旅伴照著路牌上的地名搜尋。
- 在葡萄牙版點「更多 → 自訂旅程」，更換中英文標題、出發日與主色，下載行程副本。再到原始碼調整景點、圖像和安裝圖示，重新建置。下載檔不含私人筆記。
- 把靜態網站放到 [GitHub Pages、Firebase Hosting 或其他 HTTPS 主機](DEPLOYMENT.md)。核心功能無需另架後端或建立旅伴帳號。核心和葡萄牙範例採 [MIT 授權](../LICENSE)，[小栗、中歐短文及照片](../THIRD_PARTY_NOTICES.md)另有使用條件。
