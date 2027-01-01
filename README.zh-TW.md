**繁體中文** · [English](README.md)

![TripWeave 的里斯本電車與塔霍河插畫](docs/cover.png)

# TripWeave

**把一份行程表變成旅伴可以裝進手機、離線翻閱的雙語旅行指南。** 做好一次，分享一個網址，大家就能用自己的手機看行程、找景點、寫筆記。

[**試用葡萄牙三日遊**](https://wcoatp.github.io/tripweave-pwa/) · [快速上手](docs/QUICKSTART.md#在本機試用) · [手機安裝教學](docs/USER_GUIDE.md#出發前先準備好) · [下載 v1.0.0](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.0.0)

| 出發前看總覽 | 當天跟著走 | 在圖上找景點 |
| :---: | :---: | :---: |
| [<img src="docs/media/zh-TW/01.png" width="218" alt="葡萄牙旅程總覽、日期及倒數">](docs/media/zh-TW/01.png) | [<img src="docs/media/zh-TW/02.png" width="218" alt="里斯本行程與各站時間">](docs/media/zh-TW/02.png) | [<img src="docs/media/zh-TW/05.png" width="218" alt="波多路線示意與景點卡片">](docs/media/zh-TW/05.png) |

[查看 12 組中英文實際畫面](docs/SCREENSHOTS.md) · 操作動畫涵蓋[每日行程](docs/media/journey.gif)、[地圖與模擬定位](docs/media/route.gif)、[安裝說明與離線重開](docs/media/offline.gif)。

## 旅伴怎麼用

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
npm run build
npm test
npm start
```

開啟[本機預覽](http://127.0.0.1:4173/)，在「更多 → 自訂旅程」下載設定檔，取代 [src/trip.json](src/trip.json)。為新旅程取一個專屬識別碼，編輯每日景點後重新建置。執行 `npm run release` 可產生網站 ZIP 與校驗清單。

| 想做的事 | 對應文件 |
| --- | --- |
| 認識功能與安裝方式 | [功能介紹](docs/FEATURES.md) · [使用指南](docs/USER_GUIDE.md#出發前先準備好) |
| 換成自己的行程和版面 | [自訂行程](docs/CUSTOMIZATION.md#製作新行程) · [快速入門](docs/QUICKSTART.md#在本機試用) |
| 上架到 GitHub Pages、Firebase 或自己的主機 | [部署教學](docs/DEPLOYMENT.md#架設自己的網站) |
| 比較版本與規劃升級 | [版本差異](docs/VERSIONS.md#兩條版本線) · [更新紀錄](CHANGELOG.md) · [後續規劃](docs/ROADMAP.md) |
| 參與開發或回報問題 | [貢獻指南](CONTRIBUTING.md) · [安全問題回報](SECURITY.md#回報方式) |

## 授權

本倉庫的程式、文件和葡萄牙範例採用 [MIT 授權](LICENSE)。原專屬版的角色、原創文章和照片由原權利人保留，未納入開源內容。部署前請閱讀[外部服務與授權說明](THIRD_PARTY_NOTICES.md)，商業用途請關閉免費即時預報。
