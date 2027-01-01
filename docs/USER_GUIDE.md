# Your first trip · 旅行使用指南

[繁體中文](#出發前先準備好) · [Try the Portugal guide](https://wcoatp.github.io/tripweave-pwa/) · [All 12 screens](SCREENSHOTS.md)

## Before you leave

Open the link on the phone you’ll take with you. You can explore immediately in a browser. To launch the guide from your Home Screen, add it once using the steps below.

### 1. Open the right browser

If you received a link through LINE, tap **More → Install the app → Copy link** in TripWeave. Paste it into the address bar of Safari on iPhone or Chrome on Android and open it. If copying is blocked, select the address shown below the button and copy it manually.

### 2. Add the guide to your Home Screen

| Phone | Steps |
| --- | --- |
| [iPhone · Safari](https://support.apple.com/guide/iphone/iphea86e5236/ios) | Open **Share**, sometimes under the page menu. Select **Add to Home Screen**, turn on **Open as Web App** if shown, then tap **Add**. Look under **Edit Actions** if the option is missing. |
| [Android · Chrome](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en) | If TripWeave shows **Install now**, tap it and confirm. Otherwise open Chrome’s three-dot menu and choose **Install and create shortcut → Install**. Some versions show **Install app** or **Add to Home screen**. A shortcut may reopen the browser. |

[Android instructions in the app](media/en/11.png) · [iPhone instructions in the app, shown in Chinese](media/zh-TW/11.png)

### 3. Test your offline copy

Open the guide from the icon or browser you plan to use. Go to **More → Offline access** and wait for **Saved offline**. Turn on airplane mode and make sure Wi-Fi is off. Reopen the same guide and try a day and a stop. Reconnect after testing. The message confirms the cached files at the time of the check. A browser may later free up storage.

[See the offline status](media/en/09.png) · [Watch the installation guide and offline test](media/offline.gif)

## While you travel

### Follow today’s plan

1. Before departure, **Overview** shows the countdown and day cards. During the trip a fresh launch opens today according to the trip’s time zone. A direct link to a specific day or place keeps that selection.
2. Choose **Itinerary** and use the arrows or date selector. Tap any stop for its suggested visit time, illustration and description.
3. Tap **繁中** at the top to switch to Traditional Chinese, or **EN** to switch back. You can read the same stop in both languages offline.

[Watch a day unfold](media/journey.gif) · [Today in Sintra](media/en/03.png) · [Read a stop](media/en/04.png)

### Find a place

Open **Map**. Tap a numbered pin or select a place in the list. Tap its name for details. The dotted line shows visiting order. Use **Google Maps** with an internet connection to plan a walking or transit route.

Tap **Locate me** and allow access if you want a one-time position check. The blue dot marks your device’s reported position. TripWeave selects the nearest listed stop by straight-line distance. **Hide position** removes the dot. If location is unavailable, use the list.

[See the route](media/en/05.png) · [Watch a simulated location check](media/route.gif)

### Check weather for the right place

Open the day you want, then tap **Weather**. Check the first stop shown on the card. **Check forecast** requests three days of weather from today in the trip’s time zone, even if your visit is months away. This action uses the stop’s approximate coordinates. **View sample** works offline and shows fictional values. Some guides offer only the sample.

[See a labeled example](media/en/06.png) · [What the weather service receives](PRIVACY.md#when-information-leaves-the-browser)

### Keep a journal

1. Open **Journal** and check the day at the top. Write up to 4,000 characters, add one picture or do both.
2. Choose **Camera** to request the camera on supported devices or **Photo** to pick a file. Wait for the preview. Use **Remove** to discard a picture before saving.
3. Press **Save** and look for your entry below the form. Confirm it appears before closing the page. A new entry appears above older ones.
4. To delete an entry and its attached picture, tap the trash icon beside it and confirm. Save originals separately.

Notes and reduced pictures stay in that browser’s storage. Use sample entries on the public demo. Switching devices or browsers can show a different journal. **Copy important notes before clearing site data.**

[See a saved note](media/en/07.png) · [See a picture after reloading](media/en/08.png) · [Privacy and storage](PRIVACY.md)

## Make your own guide

Go to **More → Make it yours**. Enter the English and Chinese trip names, the start date and a main color. Tap **Download trip.json**. Your download contains a copy of the published itinerary with those changes. The shared website stays unchanged.

Place the file under `src/` in a separate copy of the project. Give a new trip its own ID. Replace the example stops and artwork, rebuild and publish your copy. See [the form](media/en/12.png), [Quick start](QUICKSTART.md), [Customization](CUSTOMIZATION.md) and [Deployment](DEPLOYMENT.md).

## If something goes wrong

| What happened | Try this |
| --- | --- |
| No install option | Open the full browser and expand the matching instructions in **More → Install the app**. You can keep using the link. |
| Offline access is unavailable | Reconnect and reload. Check free space, browser storage permissions and HTTPS. Retest from the same icon or browser. |
| The guide looks outdated | Save your journal drafts. Open the guide online, let the update download, close every tab and installed window for the guide, then reopen it. |
| A photo won’t load | Try a JPEG or PNG up to 12 MB. Wait for the preview and the save confirmation. |
| A note seems missing | Check the address, browser profile, installed app and selected day. Avoid clearing storage. See [Privacy](PRIVACY.md). |

**More → Field guide** works offline once the files are saved. **More → What’s new** shows this version’s highlights. For a public bug report, use fictional examples. [Report security concerns privately](../SECURITY.md).

## 出發前先準備好

用旅行時會帶的手機開啟[葡萄牙示範行程](https://wcoatp.github.io/tripweave-pwa/)。收到網址就能直接瀏覽。若希望像一般 App 一樣從主畫面點開，請依下列步驟加入一次。

### 1. 從 LINE 切換到手機瀏覽器

在 TripWeave 點「更多 → 安裝 App → 複製網址」。iPhone 開啟 Safari，Android 開啟 Chrome，把網址貼到網址列再開啟。若瀏覽器阻擋複製，按鈕下方會顯示網址，可自行選取複製。

### 2. 將指南放上主畫面

| 手機 | 操作步驟 |
| --- | --- |
| [iPhone · Safari](https://support.apple.com/zh-tw/guide/iphone/iphea86e5236/ios) | 點「分享」，部分版面需先開啟頁面選單。選「加入主畫面」，若有「打開為網頁 App」選項，請保持開啟，再按「加入」。找不到選項時，可到「編輯動作」查看。 |
| [Android · Chrome](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=zh-hant) | 若看到「立即安裝」，點一下並依提示確認。也可開啟 Chrome 三點選單，選「安裝並建立捷徑 → 安裝」。部分版本會顯示「安裝應用程式」或「加到主畫面」。如果只提供捷徑，點選後可能會在瀏覽器中開啟。 |

[iPhone 安裝說明畫面](media/zh-TW/11.png) · [Android 安裝說明畫面，英文版](media/en/11.png)

### 3. 出發前先測一次離線

從旅途中會使用的圖示或瀏覽器開啟，進入「更多 → 離線使用」。等到顯示「已備妥離線行程」，再開啟飛航模式並確認 Wi-Fi 已關閉。重新開啟同一份指南，試著查看某一天和一個景點。測試後恢復連線。離線狀態反映檢查當下的快取狀況，瀏覽器日後可能為了騰出空間而清除資料。

[查看離線狀態](media/zh-TW/09.png) · [觀看安裝說明與斷網測試](media/offline.gif)

## 旅行途中

### 查看今天的安排

1. 出發前，從「總覽」查看倒數和每日行程卡。旅程期間從首頁網址開啟，會依旅程時區顯示當天安排。若點的是特定日期或景點連結，會保留該頁面。
2. 點「行程」，用左右箭頭或日期選單換日。點任一站可查看預定時間、插圖和景點介紹。
3. 點右上角「EN」切換成英文，再點「繁中」切回來。就算離線，也可以在同一個景點對照閱讀。

[觀看行程操作](media/journey.gif) · [今天在辛特拉](media/zh-TW/03.png) · [景點介紹](media/zh-TW/04.png)

### 確認現在離哪一站最近

打開「地圖」，點選編號或下方清單，再點地名查看介紹。虛線代表遊覽順序。需要規劃步行或大眾運輸路線時，請連網開啟 Google 地圖。

想查一次所在地點，可點「我的位置」並允許定位。藍點代表裝置回報的位置，App 會按直線距離選出最近的一站。按「隱藏位置」即可移除藍點。無法定位時仍可使用景點清單。

[查看路線示意圖](media/zh-TW/05.png) · [觀看模擬定位](media/route.gif)

### 查詢天氣，先確認地點和日期

選好一天後點「天氣」，先看卡片上的第一站。按「查詢即時預報」會使用該站的概略座標，依旅程時區從**今天**起算三天。即使選到幾個月後的行程，預報也只涵蓋眼前這三天。「查看範例」離線可用，裡面是虛構數值。部分網站只提供範例。

[有標示的示範天氣](media/zh-TW/06.png) · [天氣服務收到哪些資料](PRIVACY.md#哪些操作會對外連線)

### 把回憶存進筆記

1. 打開「筆記」，確認上方日期。每一筆可寫最多 4,000 個字元、附一張圖，或圖文一起保存。
2. 在支援的裝置上按「拍照」可叫出相機，按「選圖」可挑選檔案。先等預覽出現。若想換圖，儲存前可按「移除」。
3. 按「儲存」後，確認輸入區下方已出現新紀錄再關閉頁面。最新一筆會排在最前面。
4. 點該筆旁的垃圾桶並確認，即可刪除筆記及附圖。原始照片請另外保存。

筆記和縮小後的照片存在目前瀏覽器中。公開示範站請用虛構資料。換手機或瀏覽器後可能看不到同一份筆記。**清除網站資料前，請先複製重要文字。**

[查看已儲存的文字](media/zh-TW/07.png) · [查看重開後的附圖](media/zh-TW/08.png) · [隱私與儲存方式](PRIVACY.md#資料放在哪裡)

## 自己製作一份指南

開啟「更多 → 自訂旅程」，填入英文和中文名稱、出發日期及主色，按「下載 trip.json」。下載的副本含目前公開行程與表單中的改動。原本分享給旅伴的網站會維持原樣。

準備一份獨立的專案副本，將檔案放進 `src/`。新旅程請使用新的識別碼，換上自己的景點和圖像後，重新建置並發布。參考[自訂畫面](media/zh-TW/12.png)、[快速入門](QUICKSTART.md)、[行程製作](CUSTOMIZATION.md)和[部署說明](DEPLOYMENT.md)。

## 常見問題

| 遇到的狀況 | 建議做法 |
| --- | --- |
| 沒出現安裝選項 | 開啟完整瀏覽器，到「更多 → 安裝 App」展開對應的說明。也可繼續使用網址。 |
| 離線行程尚未備妥 | 連網重整，檢查剩餘空間、儲存權限及網址是否為 HTTPS。從相同圖示或瀏覽器重試。 |
| 行程仍是舊版 | 先儲存筆記草稿。連網開啟並等更新下載完成，關閉所有相關分頁和 App 視窗，再重新開啟。 |
| 圖片無法加入 | 試用 12 MB 以內的 JPEG 或 PNG。等預覽出現後再儲存，並確認有成功提示。 |
| 找不到原有筆記 | 核對網址、瀏覽器設定檔、已安裝的 App 及選取日期。先別清除儲存空間。詳見[隱私說明](PRIVACY.md#資料放在哪裡)。 |

離線檔案備妥後，在「更多 → 使用指南」就能看操作說明。「更多 → 版本紀錄」列出本版重點。公開回報一般問題請使用虛構範例，若涉及資安請[私下回報](../SECURITY.md#回報方式)。
