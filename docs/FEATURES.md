# What you can do with TripWeave · 功能介紹

[繁體中文](#旅途中可以做什麼) · [Try the demo](https://wcoatp.github.io/tripweave-pwa/) · [Screenshots](SCREENSHOTS.md) · [Field guide](USER_GUIDE.md)

## On the road

One link gives everyone the same itinerary. Each traveler can read it in their preferred language, save it for a train journey and keep notes on their own device.

| Task | What you’ll see | Offline after setup |
| --- | --- | --- |
| Plan the day | A departure countdown, illustrated days, timed stops and short place guides. A fresh launch during the trip opens today in the trip’s time zone. | Yes |
| Find a stop | Tap a numbered pin or place in the list. The route sketch connects stops in visiting order. | Yes |
| Get your bearings | **Locate me** asks once for a location fix, selects the nearest stop and shows straight-line distance. Open Google Maps for directions. | Location depends on the device. External maps need a connection. |
| Check weather | Request three days of weather from today for the selected day’s first stop. Some hosts turn live weather off. | The labeled fictional sample works offline. |
| Keep a journal | Add a note, a photo or both to a day. Saved entries appear newest first in that browser. | Yes, with available local storage |
| Switch languages | Change between English and Traditional Chinese while reading a stop. The date, day and place stay selected. | Yes |
| Reopen your guide | Install from a compatible browser or use the original link. **More** includes help, offline status, privacy and version information. | Check **Saved offline** in the browser or installed app you plan to use. |

### For guide creators

- Start with the three-day Portugal itinerary or [make a one-day guide](CUSTOMIZATION.md). A trip contains 1–366 consecutive days and 1–50 stops per day, all using one trip time zone.
- Use **More → Make it yours** to download a copy of the itinerary with new titles, start date and main color. Change the stops, artwork, logo, app icons and optional assistant in the source, then rebuild.
- Publish the static files on [GitHub Pages, Firebase Hosting or another HTTPS host](DEPLOYMENT.md). The core requires no application server or traveler accounts. [See what the host and external services receive](PRIVACY.md).

The itinerary is shared through the published site. Each browser keeps its own journal. The creator’s JSON download contains the itinerary and configuration only.

## 旅途中可以做什麼

把同一個行程網址傳給旅伴，每個人都能切換自己習慣的語言、預先下載行程，並在自己的裝置上留下旅途筆記。

| 想做的事 | 畫面與操作 | 事先下載後能離線用嗎？ |
| --- | --- | --- |
| 安排一天 | 查看出發倒數、每日插圖、各站時間及景點介紹。旅程期間從首頁網址開啟，會依旅程時區顯示當天安排。 | 可以 |
| 找到景點 | 點選編號或清單中的地名。路線示意圖會依遊覽順序連起各站。 | 可以 |
| 確認位置 | 點「我的位置」取得一次定位，選出最近一站並顯示直線距離。需要導航時可開啟 Google 地圖。 | 定位視裝置而定，外部地圖需連網。 |
| 查看天氣 | 查詢所選日第一站的天氣，預報從今天起算三天。網站管理者可關閉即時查詢。 | 可查看標明為示範資料的範例。 |
| 留下回憶 | 每天都能儲存文字、照片或兩者一起。最新一筆會顯示在最上方。 | 可以，需有本機儲存空間。 |
| 切換語言 | 在景點介紹中切換繁中或英文，保留原本選取的日期與景點。 | 可以 |
| 再次開啟 | 可用相容的瀏覽器安裝或直接點原網址。「更多」提供使用指南、離線狀態、隱私權和版本資訊。 | 請先從旅途中會用的瀏覽器或 App 確認「已備妥離線行程」。 |

### 想自己製作旅行指南

- 可沿用葡萄牙三日行程，或依照[一日遊範例](CUSTOMIZATION.md)修改。每趟旅行可安排連續 1 至 366 天，每天 1 至 50 站，整趟使用同一個旅程時區。
- 從「更多 → 自訂旅程」更換中英文標題、出發日與主色，下載行程副本。再到原始碼調整景點、圖像、標誌、安裝圖示和選用的助手，重新建置。
- 把靜態網站放到 [GitHub Pages、Firebase Hosting 或其他 HTTPS 主機](DEPLOYMENT.md)。核心功能無需另架後端或建立旅伴帳號。可先確認[主機與外部服務會收到哪些資訊](PRIVACY.md)。

大家透過網站讀取同一份行程，個人筆記各自存放在瀏覽器中。製作者下載的 JSON 只含行程及設定。

[體驗示範行程](https://wcoatp.github.io/tripweave-pwa/) · [看實際畫面](SCREENSHOTS.md) · [閱讀操作步驟](USER_GUIDE.md#出發前先準備好)
