# TripWeave v1.7.0 · 功能介紹

[繁體中文](#旅途中可以做什麼) · [Central Europe](https://wcoatp.github.io/tripweave-pwa/central-europe/) · [Portugal](https://wcoatp.github.io/tripweave-pwa/) · [Screenshots](SCREENSHOTS.md) · [Field guide](USER_GUIDE.md)

## On the road

The [Central Europe showcase](VERSIONS.md) has 14 bilingual day introductions, seven transfer notes and 41 stops. Each stop pairs a photograph with a story, practical advice, a photo idea and a link to further reading. The 45 photographs include day covers. The [Portugal starter](CUSTOMIZATION.md) offers three days and nine illustrated stops to adapt.

Try the [Vienna preview](https://wcoatp.github.io/tripweave-pwa/central-europe/?lang=en&demo=during&day=7#/home). Set the local time to 10:30. The cathedral is the current stop and Graben is 30 minutes away on the schedule. Search for `Stephansdom` to open the cathedral story and copy a link to that page.

| Task | What you can do | Offline after setup |
| --- | --- | --- |
| Follow the day | In Central Europe, preview departure, any of 14 days or the return home. Portugal uses the actual date and time in the trip’s time zone. | Yes. The next stop follows the schedule, independent of GPS. |
| Find a place | Search the published guide by day, date, English or Chinese text and local names. Tap a result and return to the list. | Yes. Personal notes stay out of search. |
| Read and share | Switch languages on the same page. Copy a link to a day, place or selected map pin. Use **Share page** on supported devices. | Copying depends on browser permissions. Sending the link usually needs a connection. |
| Reach the tools | Tap Xiaoli in Central Europe or **+** in Portugal for the day, map, camera, journal, weather and install guide. The lower-left arrow returns to the top. | Yes, subject to device capabilities. |
| Read outside | **More → Reading & display** offers dark mode, larger text, high contrast and reduced motion. In the showcase, try four poses or turn off Xiaoli. | Yes |
| Get your bearings | Tap a numbered pin or a place on the route sketch. **Locate me** finds the nearest stop by straight-line distance. Opt in to repeat the check on opening a map with permission. Your selected pin stays put during automatic checks. | Position depends on the device. Google Maps directions need a connection. |
| Check the weather | Central Europe starts with a fictional sample. Both guides offer **Get local forecast** for three days from today at the first stop’s location. | Only the labeled sample |
| Keep a journal | Attach one picture to a note or save either on its own. Entries stay in this browser, newest first. | Yes, with available storage |
| Pack and plan | Add tasks and a stay or meeting point by day. Download the public itinerary as one all-day calendar event per day. | Yes. Maps and calendar imports depend on your device. |
| Track expenses | **More → Expenses & tickets** shows day and trip totals separately in EUR, CZK, HUF, TWD, USD and GBP. Export all expenses as CSV without converting currencies. | Yes |
| Keep ticket copies | Save a title, optional notes and a compressed JPEG. Enlarge the image or download text and image separately. Keep the original. | Yes, with local storage |
| Revisit the trip | **More → Memories & backup** gathers the journal by day. Save a photo or print the journal without tickets and expenses. | Yes. Print or PDF options depend on the device. |
| Move to another device | Protect an export with a 12–256 character password. Review the counts, then merge missing entries into the same trip. Passwords cannot be reset. | Yes, with Web Crypto and access to the file |
| Plan your own app | In either guide, open **More → Build with AI**. Copy the instructions for your AI tool and itinerary style or save them as a `.txt` file. | The prompt works offline. Opening GitHub or downloading the Starter needs a connection. |
| Get ready | Follow the illustrated steps from LINE, Safari or Chrome. Check every offline file and test whether images open. | The check works offline. Initial download, installation and repairs may need a connection. |

See [illustrated instructions](USER_GUIDE.md), [privacy and storage](PRIVACY.md) and [version differences](VERSIONS.md). Central Europe’s dates and schedule are simulated. A live weather request uses today at the destination. Use fictional records on either public site. CSV, ticket and photo downloads and printouts are unencrypted.

### For guide creators

- Follow the [AI walkthrough](AI_GUIDE.md) to turn a brief into an itinerary, check its structure and build a website. TripWeave prepares instructions locally. You choose what to send to your AI.
- Start with the three-day Portugal sample or [make a one-day guide](CUSTOMIZATION.md). Use 1–366 consecutive days, 1–50 stops per day and one trip time zone. Optional `localName` fields help travelers find places by the names on signs.
- In Portugal, use **More → Make it yours** to download a copy with new titles, start date and main color. Edit the stops, artwork and icons in the source, then rebuild. This download excludes personal notes.
- Publish the static files on [GitHub Pages, Firebase Hosting or another HTTPS host](DEPLOYMENT.md). No traveler accounts or application server are required. The [MIT distribution](../LICENSE) includes the core and Portugal. [Xiaoli, showcase stories and photographs](../THIRD_PARTY_NOTICES.md) have separate terms.

## 旅途中可以做什麼

[中歐旗艦展示](VERSIONS.md#兩條版本線)有 14 篇雙語導讀、7 段跨城移動提示。41 站各配一張實景照、故事、現場提醒、取景建議與延伸閱讀來源。連同每日封面，全站共 45 張照片。[葡萄牙範例](CUSTOMIZATION.md#製作新行程)提供可自行改編的 3 天 9 站插畫行程。

開啟[維也納示範行程](https://wcoatp.github.io/tripweave-pwa/central-europe/?lang=zh-TW&demo=during&day=7#/home)，把模擬當地時間調到 10:30。這時正在參觀聖史蒂芬大教堂，再過 30 分鐘就輪到格拉本大街。搜尋 `Stephansdom`，便能打開教堂介紹，把這一頁的連結傳給旅伴。

| 想做的事 | 畫面與操作 | 事先下載後能離線用嗎？ |
| --- | --- | --- |
| 跟著行程走 | 中歐可以預覽行前、旅途中的任一天和回程後。葡萄牙依旅程時區的實際日期與時間顯示。 | 可以。下一站依表定時間判斷，無須定位。 |
| 找到景點 | 依天數、日期、中英文內容或當地名稱搜尋。點開結果後可返回清單。 | 可以，搜尋範圍只涵蓋公開行程。 |
| 閱讀與分享 | 在同一頁切換中英文。複製當日行程、景點或選站地圖的連結，讓旅伴用指定語言開啟。裝置支援時也能按「分享本頁」。 | 複製功能視瀏覽器權限而定，傳送訊息通常需要連網。 |
| 叫出旅途工具 | 點右下角的小栗或「＋」，開啟行程、地圖、拍照、筆記、天氣和安裝教學。左下角箭頭可回到頁首。 | 可以，拍照視裝置支援而定。 |
| 戶外閱讀 | 到「更多 → 閱讀與顯示」切換深色、放大文字、開啟高對比或關閉動態。中歐版也能預覽小栗的四種姿勢或隱藏小栗。 | 可以 |
| 確認位置 | 點路線示意圖編號或地名查看各站。按「我的位置」查看最近一站的直線距離。也能勾選下次開地圖時自動定位，每次開啟且可確認授權時查一次，保留已選站點。 | 定位視裝置而定，Google 地圖導航需要連網。 |
| 查看天氣 | 中歐版預設顯示示範天氣。兩版都可按「查詢當地實際預報」，查看第一站所在地今天起算的三日預報。 | 可查看標明為示範資料的範例。 |
| 留下回憶 | 每筆可存一張照片、一段文字或兩者一起。筆記存在目前瀏覽器，最新一筆在最上方。 | 可以，需有本機儲存空間。 |
| 整理行李與住宿 | 依日期記錄待辦、住宿和集合地點，另把公開行程下載為行事曆，每天一個全天活動。 | 可以，開啟地圖服務和匯入行事曆視裝置支援而定。 |
| 記帳 | 在「更多 → 支出與票券」分別查看 EUR、CZK、HUF、TWD、USD、GBP 的當日與全程合計，可匯出全程 CSV，不換算匯率。 | 可以 |
| 留存票券副本 | 儲存名稱，選填備註並附上壓縮 JPEG。能放大圖片，分開下載文字與照片。請保留原始票券。 | 可以，需有本機儲存空間。 |
| 回顧旅程 | 在「更多 → 回憶與備份」依日期翻閱筆記、下載照片或列印回憶錄，列印內容不含票券與支出。 | 可以，列印與另存 PDF 視裝置支援而定。 |
| 移轉到另一台裝置 | 設定 12～256 字密碼匯出加密備份。開啟同一旅程，先檢閱筆數，再合併新紀錄。忘記密碼無法重設。 | 可以，需支援 Web Crypto 並能讀取檔案。 |
| 製作自己的 App | 兩版都能從「更多 → 用 AI 做旅遊 App」依 AI 能力及行程風格複製指令或下載 `.txt`。 | 指令可離線產生，開啟 GitHub 與下載範本需要連網。 |
| 出發前準備 | 跟著 LINE、Safari 或 Chrome 圖解加入主畫面，逐檔檢查離線行程及圖片。 | 可離線健檢，首次下載、安裝和修復可能需要連網。 |

中歐行程日期和時間為模擬，實際預報以目的地的今天為準。公開站請使用虛構紀錄。另行下載的 CSV、票券、相片與列印文件均未加密。

[看實際畫面](SCREENSHOTS.md) · [閱讀操作步驟](USER_GUIDE.md#出發前先準備好) · [隱私與儲存](PRIVACY.md#資料放在哪裡) · [兩版差異](VERSIONS.md#兩條版本線)

### 想自己製作旅行指南

- 跟著[雙語教學](AI_GUIDE.zh-TW.md)把需求單做成行程檔，檢查格式後建置網站。TripWeave 在本機準備指令，由你決定哪些資料要交給 AI。
- 可沿用葡萄牙三日行程，或依照[一日遊範例](CUSTOMIZATION.md#製作新行程)修改。每趟旅行可安排連續 1 至 366 天，每天 1 至 50 站，整趟使用同一個旅程時區。選填 `localName`，讓旅伴照著路牌上的地名搜尋。
- 在葡萄牙版點「更多 → 自訂旅程」，更換中英文標題、出發日與主色，下載行程副本。再到原始碼調整景點、圖像和安裝圖示，重新建置。下載檔不含私人筆記。
- 把靜態網站放到 [GitHub Pages、Firebase Hosting 或其他 HTTPS 主機](DEPLOYMENT.md)。核心功能無需另架後端或建立旅伴帳號。核心和葡萄牙範例採 [MIT 授權](../LICENSE)，[小栗、中歐短文及照片](../THIRD_PARTY_NOTICES.md)另有使用條件。
