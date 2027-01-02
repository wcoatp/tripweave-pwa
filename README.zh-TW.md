**繁體中文** · [English](README.md)

# TripWeave

**把行程做成能裝進手機、離線翻閱的雙語旅行指南。** 先跟小栗從布達佩斯走到布拉格，逛過三國七座城鎮的 41 個景點，再用葡萄牙範例做自己的版本。

[**體驗中歐 14 天旗艦版**](https://wcoatp.github.io/tripweave-pwa/central-europe/) · [試用葡萄牙開源版](https://wcoatp.github.io/tripweave-pwa/) · [快速上手](docs/QUICKSTART.md#在本機試用) · [版本下載](https://github.com/wcoatp/tripweave-pwa/releases)

## v1.7.0 · 用 AI 做自己的旅遊 App

**想做精簡行程或圖文導覽，都從 MIT 葡萄牙範本開始。** 喜歡中歐旗艦版的編排，可以參考它怎麼搭配照片和故事，再換上自己的作品。小栗與中歐文章保留權利。

[**繁中教學**](docs/AI_GUIDE.zh-TW.md) · [English guide](docs/AI_GUIDE.md) · [填寫需求單](docs/TRIP_BRIEF.zh-TW.md) · [先試做兩天](START-HERE.md)

1. v1.7.0 下載檔選一包就好。要改成自己的行程，選 [Starter 原始碼](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/tripweave-starter-v1.7.0.zip)。只想直接架設葡萄牙範例，選[部署 ZIP](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/tripweave-pwa-v1.7.0.zip)。另下載 [`SHA256SUMS.txt`](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/SHA256SUMS.txt)，找出同名那一行[核對檔案](docs/DEPLOYMENT.md#核對下載檔)。
2. 解壓縮 Starter 後，用瀏覽器開啟 `START-HERE.html`，就能離線切換中英文、複製四種指令。這個頁面只附在 Starter ZIP 裡。
3. v1.7.0 兩版也能從「更多 → 用 AI 做旅遊 App」選擇 AI 能做的事，再選「精簡行程」或「圖文導覽」並複製指令。若 AI 只能聊天，拿到的行程檔還要交給能建置網站的人。

若 AI 能編輯專案，請用它開啟解壓後的範本副本，附上移除個資的需求單，貼上這段話。

```text
請先讀 START-HERE.md，核對需求單缺漏，用這份 MIT 範本副本做我的中英雙語旅遊 App。
保留授權聲明，檢查並建置後交付可編輯原始碼、部署 ZIP 和預覽方式。先不要上傳或發布。
```

## 體驗中歐旗艦版

| 中歐，沿水而行 | 小栗的旅途工具 | 維也納的彩瓦 |
| :---: | :---: | :---: |
| [<img src="https://wcoatp.github.io/tripweave-pwa/central-europe/screens/zh-TW-home.png" width="210" alt="布達佩斯的多瑙河夜景與旅程時段切換">](https://wcoatp.github.io/tripweave-pwa/central-europe/) | [<img src="https://wcoatp.github.io/tripweave-pwa/central-europe/screens/zh-TW-helper.png" width="210" alt="小栗的六項旅途工具">](https://wcoatp.github.io/tripweave-pwa/central-europe/) | [<img src="https://wcoatp.github.io/tripweave-pwa/central-europe/screens/zh-TW-story.png" width="210" alt="維也納聖史蒂芬大教堂彩瓦與景點短文">](https://wcoatp.github.io/tripweave-pwa/central-europe/#/place/6/0) |

畫面照片經縮圖、裁切。多瑙河攝影 [Florian Fèvre](https://commons.wikimedia.org/wiki/File:Danube_and_Hungarian_Parliament_Building_by_night.jpg) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) · 教堂屋頂攝影 [Trafoberk~commonswiki](https://commons.wikimedia.org/wiki/File:Stephansdom_Wien_Roof.jpg) ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/))。 [完整影像出處](https://wcoatp.github.io/tripweave-pwa/central-europe/#/credits) · [小栗與故事的權利說明](THIRD_PARTY_NOTICES.md)

### 用一分鐘逛維也納

打開[旅途中第 7 天](https://wcoatp.github.io/tripweave-pwa/central-europe/?lang=zh-TW&demo=during&day=7#/home)，把時間調到 **10:58**，看看兩分鐘後要去哪裡。點右上角放大鏡，輸入 **Stephansdom**，就能找到聖史蒂芬大教堂。進入文章後，點「複製這一頁的連結」，把同一站分享給旅伴。

右下角小栗會依頁面切換姿勢。從 LINE 首次打開公開行程時，可以跟著七步圖解前往 Safari 或 Chrome，也可以選「今日不再提醒」。想直接用「＋」開啟工具，請到「更多 → 閱讀與顯示」關閉小栗。葡萄牙版預設使用「＋」。

[觀看 12 秒操作動畫](https://wcoatp.github.io/tripweave-pwa/central-europe/screens/zh-TW-tour.gif) · [44 張雙語截圖](docs/SCREENSHOTS.md) · [離線健檢](https://wcoatp.github.io/tripweave-pwa/central-europe/#/offline) · [安裝教學](https://wcoatp.github.io/tripweave-pwa/central-europe/#/install)

### 旅途中可以這樣用

- 點景點的「多看一點」，閱讀故事、到現場的提醒、取景建議與參考來源。41 站各有一張實景照，另外 4 張照片用在每日封面。
- 從「更多 → 行前與住宿」整理行李、記下集合地點或下載行事曆。地圖可選擇每次開啟時定位一次，不會在背景持續追蹤。
- 「支出與票券」依幣別分開加總，可匯出 CSV，也能在本機存放票券副本。請保留票券正本。
- 「回憶與備份」依旅程日期整理筆記與照片，可列印成冊。清除瀏覽器資料可能遺失紀錄，換機前請下載加密備份，在新裝置核對筆數後再合併。

## 一分鐘體驗三個旅程時段

在[中歐總覽](https://wcoatp.github.io/tripweave-pwa/central-europe/)切換時段，試試同一份行程在不同日子怎麼用。展示日期與時刻為模擬資料。天氣預設顯示範例，選擇查詢才會連網取得實際預報。

1. **行前** · 點「確認離線準備」，等畫面顯示「已備妥離線行程」。
2. **旅途中** · 任選一天與時刻，或開啟[第 7 天的維也納](https://wcoatp.github.io/tripweave-pwa/central-europe/#/day/6)，點小栗查看[路線地圖](https://wcoatp.github.io/tripweave-pwa/central-europe/#/map/6)。選第一站，讀一段關於教堂彩瓦的故事。按 EN 就能在原頁切換語言。
3. **回程後** · 選「寫下布拉格」，用一段範例文字記下最後一天的河景。筆記與照片存在目前瀏覽器，重要內容請另行備份。

[查看每日行程截圖](https://wcoatp.github.io/tripweave-pwa/central-europe/screens/zh-TW-day.png) · [查看地圖截圖](https://wcoatp.github.io/tripweave-pwa/central-europe/screens/zh-TW-map.png) · [手機安裝教學](docs/USER_GUIDE.md#出發前先準備好)

## 葡萄牙三日遊 · MIT 開源範例

[開啟葡萄牙版](https://wcoatp.github.io/tripweave-pwa/)，從里斯本搭火車到辛特拉與波多。這份三日行程包含在原始碼與部署包裡，可以換成自己的文字、日期、配色和插畫。

![TripWeave 的里斯本電車與塔霍河插畫](docs/cover.png)

| 出發前看總覽 | 當天跟著走 | 在圖上找景點 |
| :---: | :---: | :---: |
| [<img src="docs/media/zh-TW/01.png" width="218" alt="葡萄牙旅程總覽、日期及倒數">](docs/media/zh-TW/01.png) | [<img src="docs/media/zh-TW/02.png" width="218" alt="里斯本行程與各站時間">](docs/media/zh-TW/02.png) | [<img src="docs/media/zh-TW/05.png" width="218" alt="波多路線示意與景點卡片">](docs/media/zh-TW/05.png) |

**v1.0.0 畫面存檔** · [24 張中英文截圖](docs/SCREENSHOTS.md)與三段操作動畫，涵蓋[每日行程](docs/media/journey.gif)、[地圖與模擬定位](docs/media/route.gif)、[安裝教學與離線重開](docs/media/offline.gif)。

### 試用葡萄牙版

1. 用 Safari 或 Chrome 開啟示範站。選「里斯本」並點第一站，按右上角 EN 就能在同一頁切到英文。
2. 到「更多 → 離線使用」確認顯示「已備妥離線行程」，再試著切到飛航模式重新開啟。旅程期間，從首頁網址啟動會依旅程時區帶到當日安排。
3. 從地圖看各站順序，需要時查天氣。在筆記裡拍照或寫下心得，內容會保存在目前的瀏覽器。

路線圖只呈現站點順序，外部導航與即時預報需要連網。請用範例文字試寫筆記，重要照片記得另外備份。[隱私與儲存方式](docs/PRIVACY.md#資料放在哪裡)

## 自己做一本旅遊指南

準備 Node.js 22.2 以上版本，建議使用 24。示範站不用註冊帳號或申請 API 金鑰。

```sh
git clone https://github.com/wcoatp/tripweave-pwa.git
cd tripweave-pwa
npm ci
npm run check:trip
npm run build
npm test
npm start
```

開啟[本機預覽](http://127.0.0.1:4173/)，在「更多 → 自訂旅程」下載設定檔，取代 [src/trip.json](src/trip.json)。為新旅程取一個專屬識別碼，編輯每日景點後重新建置。執行 `npm run release` 會產生部署 ZIP 與校驗檔，請另外保留編輯過的原始碼。

| 想做的事 | 對應文件 |
| --- | --- |
| 認識功能與安裝方式 | [功能介紹](docs/FEATURES.md) · [使用指南](docs/USER_GUIDE.md#出發前先準備好) |
| 換成自己的行程和版面 | [自訂行程](docs/CUSTOMIZATION.md#製作新行程) · [快速入門](docs/QUICKSTART.md#在本機試用) |
| 上架到 GitHub Pages、Firebase 或自己的主機 | [部署教學](docs/DEPLOYMENT.md#架設自己的網站) |
| 比較版本與規劃升級 | [版本差異](docs/VERSIONS.md#兩條版本線) · [更新紀錄](CHANGELOG.md) · [後續規劃](docs/ROADMAP.md) |
| 參與開發或回報問題 | [貢獻指南](CONTRIBUTING.md) · [安全問題回報](SECURITY.md#回報方式) |

## 授權範圍

[MIT 授權](LICENSE)涵蓋程式、文件文字及葡萄牙範例。中歐展示素材由獨立分支提供，未收進 `main` 或兩份 ZIP。小栗形象與中歐短文保留權利，供線上及離線閱覽。上方截圖所含的角色、短文和照片均不適用 MIT。各張照片依[個別授權](https://wcoatp.github.io/tripweave-pwa/central-europe/#/credits)使用。

部署前請閱讀[外部服務與權利說明](THIRD_PARTY_NOTICES.md)。商業部署請關閉免費即時預報，或另行取得合適的服務授權。
