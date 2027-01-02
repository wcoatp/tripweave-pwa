# Publish a guide · 部署旅行指南

[繁體中文](#架設自己的網站) · [Quick start](QUICKSTART.md) · [Customize](CUSTOMIZATION.md)

## Verify one ZIP

For the [official v1.7.0 release](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.7.0), choose **one of the two TripWeave ZIPs** and the shared checksum file [SHA256SUMS.txt](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/SHA256SUMS.txt).

| Your goal | Choose | After verification |
| --- | --- | --- |
| Change the itinerary, with or without AI | [tripweave-starter-v1.7.0.zip](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/tripweave-starter-v1.7.0.zip) | Extract it, read [Start here](../START-HERE.md), edit the source and build. Keep the source off your web host. |
| Host the Portugal example as supplied | [tripweave-pwa-v1.7.0.zip](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/tripweave-pwa-v1.7.0.zip) | Skip the build. Follow option A below. |

In the downloads folder, run the command for your platform. For the deployment ZIP, replace the filename in the command with `tripweave-pwa-v1.7.0.zip`.

| Platform | Command |
| --- | --- |
| macOS | `shasum -a 256 tripweave-starter-v1.7.0.zip` |
| Linux | `sha256sum tripweave-starter-v1.7.0.zip` |
| Windows PowerShell | `Get-FileHash .\tripweave-starter-v1.7.0.zip -Algorithm SHA256` |

Open `SHA256SUMS.txt` and find the line with the **exact same filename**. Compare all 64 hexadecimal characters, ignoring letter case. If the line is missing or the value differs, stop before extracting or uploading. For a custom build, compare the deployment ZIP with its own local checksum. The upstream checksum covers only the original ZIPs. GitHub's separate **Source code (zip)** is a full repository snapshot.

## Prepare a public copy

TripWeave serves static files. A public site exposes the full `trip.json`, the app icons and all referenced artwork. The build omits unreferenced images from the site. A public repository still exposes any originals you commit, including earlier versions in its history. Check both the source and the built files for private details and artwork permissions before publishing. Review [service terms](../THIRD_PARTY_NOTICES.md).

Pick a **dedicated HTTPS origin** for real journals. Browsers separate [IndexedDB storage by origin](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy#cross-origin_data_storage_access). Different paths on a shared host can separate TripWeave's views, but scripts on that origin can still access the same browser storage.

Choose one deployment route below. The local commands here do not publish anything.

```sh
npm ci
npm run check:trip
npm run release
```

Run in the source root with Node.js 22.2.0 or later (24 recommended). This builds the site in `dist/`, runs the tests and writes only a deployment ZIP and its single-entry `SHA256SUMS.txt` under `release/`. Save your edited source separately. To preview it locally, follow [Quick start](QUICKSTART.md). Rebuild after changing any file. The service worker uses a content revision computed during the build.

### A. Upload a ready-made site

1. Use the verified **deployment ZIP** from the release or your local `release/` directory.
2. Confirm that the ZIP contains `index.html` at its root. If you see `package.json` and `src/`, use the build steps above first.
3. Extract the ZIP into an empty folder. Upload its **contents** to a fresh directory on your HTTPS host. For example, under `/walk/`, serve `/walk/index.html`, `/walk/sw.js`, `/walk/manifest.webmanifest`, `/walk/trip.json` and the other bundled files in place. Keep `LICENSE` and `THIRD_PARTY_NOTICES.md` accessible.
4. Serve the directory URL with a trailing slash. Deliver `.js` as JavaScript, `.webmanifest` as `application/manifest+json` and `.json` as `application/json`. Return missing resources as 404. Allow revalidation of `sw.js` and the site's unversioned files. The offline installer requests every packaged file, so redirects and missing assets can break installation.

### B. GitHub Pages and Releases

Use the full repository source for GitHub Actions. The compact Starter leaves out the workflows. This route publishes a **public site and GitHub Release** from a reviewed tag. Publishing a branch alone runs [CI](../.github/workflows/ci.yml). Review [the publishing workflow](../.github/workflows/publish.yml) before enabling Actions in your own repository.

1. In a dedicated public repository, enable Actions. Under **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**. See [GitHub’s instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Check whether your `github-pages` environment permits deployment from the intended ref.
2. Review `docs/RELEASE.md`, the package version and the exact commit. The tag must match the version in `package.json` prefixed by `v`, such as `v1.0.0`. Use a fresh version for changed content. A fork with an inherited tag will still build the old commit if that tag is selected.
3. Push a new stable version tag or publish its stable release. To run an **existing tag** manually, use **Actions → Publish TripWeave → Run workflow**, select the repository's default branch and enter the tag. Private repositories skip the publishing jobs. Changing visibility alone does not start a run.
4. Check the build, release and Pages jobs. Confirm the deployment ZIP and checksum appear on the release, verify your download and open the deployment URL from the Pages job. A typical project path is `https://OWNER.github.io/REPOSITORY/`. The workflow checks existing asset bytes and stops on mismatches. Investigate differences before releasing a new version.

The upstream project keeps Portugal at the original address and hosts Central Europe at `central-europe/`. Its Pages environment accepts the default branch. The maintainer runs **Publish TripWeave** from main after checking the release commit. Enable **new_tag** only to publish that exact commit as a new stable version. For an existing tag leave it off. The official v1.7.0 workflow packages the editable Starter and deployment ZIP first, verifies the separately licensed display files against the SHA-256 list, then builds the second guide, tests both and generates screenshots for Pages. Forks using this workflow publish their own deployment ZIP and checksum. Both official ZIPs exclude showcase materials. Do not merge the display branch into your template.

### C. Firebase Hosting

Create a separate Firebase project for this guide. Install the [Firebase CLI](https://firebase.google.com/docs/cli) and run the following from this repository’s root. The included [firebase.json](../firebase.json) serves only `dist/`.

```sh
firebase login
firebase projects:list
```

Verify the new project **ID** and its default Hosting site in the console. Replace `YOUR_NEW_PROJECT_ID` below. This command **publishes** the current build to that project's Hosting site. Never select an existing production project for a trial.

```sh
firebase deploy --only hosting --project YOUR_NEW_PROJECT_ID
```

Open the Hosting URL printed by the CLI. Keep project aliases and credentials out of source control. See the [Hosting guide](https://firebase.google.com/docs/hosting/quickstart).

## Check the result and recover

- Open the HTTPS URL in a fresh browser profile. Check both languages, images, a day detail and its route diagram. After the initial download, disconnect and reopen that same address. Live forecasts and external map links need connectivity.
- Test an update in a profile with a sample note. Let the new files download, close all tabs and installed windows for that site, then reopen. Avoid clearing site data because it can erase journals.
- If deployment fails, keep the last working files available. For static hosting or Firebase, redeploy the entire previous build to the verified destination. For Pages, manually rerun the known-good tag. Wait for the browser to activate the updated worker. Rolling back web files does not restore personal notes.

## 架設自己的網站

### 核對下載檔

[官方 v1.7.0 版本頁](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.7.0)的兩份 TripWeave ZIP 共用一份 [SHA256SUMS.txt](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/SHA256SUMS.txt)。選一包，另下載這份校驗檔即可。

- 要改成自己的行程，選 [tripweave-starter-v1.7.0.zip](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/tripweave-starter-v1.7.0.zip)。核對、解壓縮後，從[第一份練習](../START-HERE.md)開始。編輯後要建置，請勿把整個專案上傳到網站。
- 要直接架設葡萄牙範例，選 [tripweave-pwa-v1.7.0.zip](https://github.com/wcoatp/tripweave-pwa/releases/download/v1.7.0/tripweave-pwa-v1.7.0.zip)。核對後可直接跳到下方 A。GitHub 另列的 **Source code (zip)** 是完整原始碼。

在下載資料夾執行[上方平台表格](#verify-one-zip)中的指令。若下載部署包，把指令中的檔名換成 `tripweave-pwa-v1.7.0.zip`。開啟 `SHA256SUMS.txt`，找到**檔名完全相同**的那一行，逐字比對全部 64 碼，英文字母不分大小寫。查無檔名或數值不符，請先停止解壓縮與部署。自訂版請改用自己建置時產生的校驗檔。

### 發布前準備

網站一旦公開，任何人都能下載完整的 `trip.json`、App 圖示和行程引用的圖像。建置時會排除未使用的圖片，但曾經提交到公開倉庫的原檔仍可能從原始碼或歷史紀錄中取得。發布前請同時檢查原始碼與建置結果，移除個資，確認圖像授權與[外部服務條款](../THIRD_PARTY_NOTICES.md)。

若要讓旅伴寫私人筆記，建議使用**獨立 HTTPS 網域**。瀏覽器按[來源區隔 IndexedDB](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy#cross-origin_data_storage_access)。同一來源下的不同路徑可以在介面上分開顯示，該來源的其他程式仍可能存取同一份儲存空間。

以下三種方式擇一即可。自行建置時，使用 Node.js 22.2.0 以上版本（建議 24），在原始碼根目錄執行 `npm ci`、`npm run check:trip` 和 `npm run release`。這些指令都在本機執行，不會自動發布。網站在 `dist/`，`release/` 只產生部署 ZIP 和列出單一檔案的 `SHA256SUMS.txt`。請另外保留編輯過的原始碼。預覽請看[快速入門](QUICKSTART.md)。每次改動檔案都要重新建置，才能更新離線快取所用的版本識別碼。

### A. 直接上傳部署包

1. 使用核對過的官方**部署 ZIP**，或本機 `release/` 內的部署 ZIP。
2. 確認最上層有 `index.html`。若看到 `package.json` 和 `src/`，請先照上面步驟建置。
3. 解壓縮至空資料夾，把**裡面所有檔案**上傳至新的 HTTPS 網站目錄。例如架在 `/walk/`，則 `index.html`、`sw.js`、`manifest.webmanifest`、`trip.json` 等檔案應直接位於這一層。保留 `LICENSE` 與 `THIRD_PARTY_NOTICES.md`。
4. 網址以斜線結尾。確認伺服器正確回傳 JavaScript、Web App Manifest 和 JSON 的媒體類型。找不到檔案時回傳 404。讓瀏覽器能重新檢查 `sw.js` 和未帶版號的檔案是否更新。離線安裝時會讀取整包檔案，缺檔或重新導向都可能造成失敗。

### B. GitHub Pages 與 Releases

使用 GitHub Actions 請選完整原始碼。精簡的 Starter 未附工作流程。這條流程會依指定標籤**公開發布網站和 GitHub Release**。推送一般分支只會執行[持續整合檢查](../.github/workflows/ci.yml)。啟用前，請先檢查自己的[發布工作流程](../.github/workflows/publish.yml)。

1. 在獨立的公開倉庫啟用 Actions。到 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**，並檢查 `github-pages` 環境允許的部署來源。參考 [GitHub 官方說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
2. 核對發布說明 `docs/RELEASE.md`、版本與要發布的提交。標籤為 `v` 加上 `package.json` 內的版本，例如 `v1.0.0`。有內容異動時，請使用新版本。若分支倉庫沿用原標籤，選到舊標籤會建置原先的內容。
3. 推送新的穩定版標籤或發布該正式版本。若要用**既有標籤**手動發布，開啟 **Actions → Publish TripWeave → Run workflow**，選擇預設分支並填入標籤。私有倉庫會略過發布工作，單純將倉庫改為公開不會啟動發布。
4. 依序檢查建置、版本發布與 Pages 部署。確認部署 ZIP 和校驗檔都能下載，並完成核對，再開啟 Pages 工作顯示的網址。專案網址通常是 `https://OWNER.github.io/REPOSITORY/`。若既有附件與建置內容不同，流程會停止，請先釐清差異。

本專案保留葡萄牙原網址，中歐展示使用 `central-europe/`。本倉庫的 Pages 只接受預設分支啟動的發布。維護者在 main 核對提交後執行 **Publish TripWeave**，只有要用這筆提交建立新版本時才勾選 **new_tag**。既有標籤請維持未勾選。官方 v1.7.0 流程先封裝可編輯範本與部署 ZIP，再依 SHA-256 清單驗證另行授權的展示素材，建置第二份指南、執行瀏覽器驗收與截圖。一般分支倉庫沿用此流程時，只會發布自己的部署 ZIP 和校驗檔。官方兩份 ZIP 都不含中歐展示素材。請勿把展示素材分支合併進範本。

### C. Firebase Hosting

為這份指南建立獨立的 Firebase 專案，安裝 [Firebase CLI](https://firebase.google.com/docs/cli)。在本倉庫根目錄依序執行 `firebase login` 和 `firebase projects:list`。[firebase.json](../firebase.json) 已指定只發布 `dist/`。

到控制台核對新專案的**專案 ID** 和預設 Hosting 網站。將上方 `firebase deploy` 指令內的 `YOUR_NEW_PROJECT_ID` 換成該 ID，執行後就會**正式更新指定網站**。測試時請避開既有正式專案。完成後開啟 CLI 顯示的 Hosting 網址。專案別名與憑證請留在自己的環境。另見 [Hosting 官方教學](https://firebase.google.com/docs/hosting/quickstart)。

### 發布後驗證與回復

- 用新的瀏覽器設定檔開啟 HTTPS 網址，檢查雙語、插圖、每日景點和路線圖。等首次下載完成後，斷網重開相同網址。即時天氣和外部地圖仍需要網路。
- 用含有測試筆記的環境檢查更新。等新檔案載入後，關閉該站全部分頁和已安裝的視窗再重開。避免清除網站資料，以免筆記一併消失。
- 保留上一份可用版本。靜態主機或 Firebase 出現問題時，核對目的地後重新部署完整舊版。Pages 可手動指定已驗證的舊標籤。等瀏覽器啟用更新後的離線程式。回復網站檔案無法找回個人筆記。
