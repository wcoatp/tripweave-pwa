# Publish a guide · 部署旅行指南

[繁體中文](#架設自己的網站) · [Quick start](QUICKSTART.md) · [Customize](CUSTOMIZATION.md)

## Prepare a public copy

TripWeave serves static files. A public site exposes the full `trip.json`, the app icons and all referenced artwork. The build omits unreferenced images from the site. A public repository still exposes any originals you commit, including earlier versions in its history. Check both the source and the built files for private details and artwork permissions before publishing. Review [service terms](../THIRD_PARTY_NOTICES.md).

Pick a **dedicated HTTPS origin** for real journals. Browsers separate [IndexedDB storage by origin](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy#cross-origin_data_storage_access). Different paths on a shared host can separate TripWeave's views, but scripts on that origin can still access the same browser storage.

Choose one deployment route below. The local commands here do not publish anything.

```sh
npm ci
npm run release
```

Run in the source root with Node.js 22.2.0 or later (24 recommended). This builds the site in `dist/`, runs the tests and writes a site ZIP with a SHA-256 checksum under `release/`. To preview it locally, follow [Quick start](QUICKSTART.md). Rebuild after changing any file. The service worker uses a content revision computed during the build.

### A. Upload a ready-made site

1. Download **tripweave-pwa-v1.1.0.zip** and **SHA256SUMS.txt** together from [the release](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.1.0). For your own build, use the two files under `release/` instead. The automatically generated source archive is for development.
2. In the folder containing those two files, run the matching verification command. Stop if it fails.

   | Platform | Command |
   | --- | --- |
   | macOS | `shasum -a 256 -c SHA256SUMS.txt` |
   | Linux | `sha256sum --check SHA256SUMS.txt` |
   | Windows PowerShell | `Get-FileHash .\tripweave-pwa-v1.1.0.zip -Algorithm SHA256` and compare the full hash with the first field in `SHA256SUMS.txt`. |

3. Extract the ZIP into an empty folder. Upload its **contents** to a fresh directory on your HTTPS host. For example, under `/walk/`, serve `/walk/index.html`, `/walk/sw.js`, `/walk/manifest.webmanifest`, `/walk/trip.json` and the other bundled files in place. Keep `LICENSE` and `THIRD_PARTY_NOTICES.md` accessible.
4. Serve the directory URL with a trailing slash. Deliver `.js` as JavaScript, `.webmanifest` as `application/manifest+json` and `.json` as `application/json`. Return missing resources as 404. Allow revalidation of `sw.js` and the site's unversioned files. The offline installer requests every packaged file, so redirects and missing assets can break installation.

### B. GitHub Pages and Releases

This route publishes a **public site and GitHub Release** from a reviewed tag. Publishing a branch alone runs [CI](../.github/workflows/ci.yml). Review [the publishing workflow](../.github/workflows/publish.yml) before enabling Actions in your own repository.

1. In a dedicated public repository, enable Actions. Under **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**. See [GitHub’s instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Check whether your `github-pages` environment permits deployment from the intended ref.
2. Review `docs/RELEASE.md`, the package version and the exact commit. The tag must match the version in `package.json` prefixed by `v`, such as `v1.0.0`. Use a fresh version for changed content. A fork with an inherited tag will still build the old commit if that tag is selected.
3. Push a new stable version tag or publish its stable release. To run an **existing tag** manually, use **Actions → Publish TripWeave → Run workflow**, select the repository's default branch and enter the tag. Private repositories skip the publishing jobs. Changing visibility alone does not start a run.
4. Check the build, release and Pages jobs. Confirm both assets appear on the release, verify the checksum and open the deployment URL from the Pages job. A typical project path is `https://OWNER.github.io/REPOSITORY/`. The workflow checks existing asset bytes and stops on mismatches. Investigate differences before releasing a new version.

The upstream project keeps Portugal at the original address and hosts Central Europe at `central-europe/`. Its Pages environment accepts the default branch. The maintainer runs **Publish TripWeave** from main after checking the release commit. Enable **new_tag** only to publish that exact commit as a new stable version. For an existing tag leave it off. The official v1.1.0 job seals the MIT ZIP first, verifies the separately licensed display files against the SHA-256 list, then builds the second guide, tests both and generates screenshots for Pages. Forks and the normal release package contain just the open starter. Do not merge the display branch into your template.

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

網站一旦公開，任何人都能下載完整的 `trip.json`、App 圖示和行程引用的圖像。建置時會排除未使用的圖片，但曾經提交到公開倉庫的原檔仍可能從原始碼或歷史紀錄中取得。發布前請同時檢查原始碼與建置結果，移除個資，確認圖像授權與[外部服務條款](../THIRD_PARTY_NOTICES.md)。

若要讓旅伴寫私人筆記，建議使用**獨立 HTTPS 網域**。瀏覽器按[來源區隔 IndexedDB](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy#cross-origin_data_storage_access)。同一來源下的不同路徑可以在介面上分開顯示，該來源的其他程式仍可能存取同一份儲存空間。

以下三種方式擇一即可。自行建置時，使用 Node.js 22.2.0 以上版本（建議 24），在原始碼根目錄執行 `npm ci` 和 `npm run release`。這兩個指令只會在本機建置、測試及打包。網站在 `dist/`，部署 ZIP 與 SHA-256 校驗檔在 `release/`。預覽請看[快速入門](QUICKSTART.md)。每次改動檔案都要重新建置，才能更新離線快取所用的版本識別碼。

### A. 直接上傳部署包

1. 從[正式版本](https://github.com/wcoatp/tripweave-pwa/releases/tag/v1.1.0)下載 **tripweave-pwa-v1.1.0.zip** 和 **SHA256SUMS.txt**，或使用本機 `release/` 內的這一對檔案。GitHub 自動產生的原始碼壓縮檔供開發使用。
2. 在這兩個檔案所在的資料夾依上方平台表格驗證 SHA-256。Windows 使用者請把 PowerShell 顯示的完整雜湊值與校驗檔第一欄逐字核對。結果不符時先停止部署。
3. 解壓縮至空資料夾，把**裡面所有檔案**上傳至新的 HTTPS 網站目錄。例如架在 `/walk/`，則 `index.html`、`sw.js`、`manifest.webmanifest`、`trip.json` 等檔案應直接位於這一層。保留 `LICENSE` 與 `THIRD_PARTY_NOTICES.md`。
4. 網址以斜線結尾。確認伺服器正確回傳 JavaScript、Web App Manifest 和 JSON 的媒體類型。找不到檔案時回傳 404。讓瀏覽器能重新檢查 `sw.js` 和未帶版號的檔案是否更新。離線安裝時會讀取整包檔案，缺檔或重新導向都可能造成失敗。

### B. GitHub Pages 與 Releases

這條流程會依指定標籤**公開發布網站和 GitHub Release**。推送一般分支只會執行[持續整合檢查](../.github/workflows/ci.yml)。啟用前，請先檢查自己的[發布工作流程](../.github/workflows/publish.yml)。

1. 在獨立的公開倉庫啟用 Actions。到 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**，並檢查 `github-pages` 環境允許的部署來源。參考 [GitHub 官方說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
2. 核對發布說明 `docs/RELEASE.md`、版本與要發布的提交。標籤為 `v` 加上 `package.json` 內的版本，例如 `v1.0.0`。有內容異動時，請使用新版本。若分支倉庫沿用原標籤，選到舊標籤會建置原先的內容。
3. 推送新的穩定版標籤或發布該正式版本。若要用**既有標籤**手動發布，開啟 **Actions → Publish TripWeave → Run workflow**，選擇預設分支並填入標籤。私有倉庫會略過發布工作，單純將倉庫改為公開不會啟動發布。
4. 依序檢查建置、版本發布與 Pages 部署。確認兩個附件都能下載並通過校驗，再開啟 Pages 工作顯示的網址。專案網址通常是 `https://OWNER.github.io/REPOSITORY/`。若既有附件與建置內容不同，流程會停止，請先釐清差異。

本專案保留葡萄牙原網址，中歐展示使用 `central-europe/`。本倉庫的 Pages 只接受預設分支啟動的發布。維護者在 main 核對提交後執行 **Publish TripWeave**，只有要用這筆提交建立新版本時才勾選 **new_tag**。既有標籤請維持未勾選。官方 v1.1.0 先封裝 MIT 部署包，再依 SHA-256 清單驗證另行授權的展示素材，建置第二份指南、執行瀏覽器驗收與截圖。一般分支倉庫與部署包只提供開源範例。請勿把展示素材分支合併進範本。

### C. Firebase Hosting

為這份指南建立獨立的 Firebase 專案，安裝 [Firebase CLI](https://firebase.google.com/docs/cli)。在本倉庫根目錄依序執行 `firebase login` 和 `firebase projects:list`。[firebase.json](../firebase.json) 已指定只發布 `dist/`。

到控制台核對新專案的**專案 ID** 和預設 Hosting 網站。將上方 `firebase deploy` 指令內的 `YOUR_NEW_PROJECT_ID` 換成該 ID，執行後就會**正式更新指定網站**。測試時請避開既有正式專案。完成後開啟 CLI 顯示的 Hosting 網址。專案別名與憑證請留在自己的環境。另見 [Hosting 官方教學](https://firebase.google.com/docs/hosting/quickstart)。

### 發布後驗證與回復

- 用新的瀏覽器設定檔開啟 HTTPS 網址，檢查雙語、插圖、每日景點和路線圖。等首次下載完成後，斷網重開相同網址。即時天氣和外部地圖仍需要網路。
- 用含有測試筆記的環境檢查更新。等新檔案載入後，關閉該站全部分頁和已安裝的視窗再重開。避免清除網站資料，以免筆記一併消失。
- 保留上一份可用版本。靜態主機或 Firebase 出現問題時，核對目的地後重新部署完整舊版。Pages 可手動指定已驗證的舊標籤。等瀏覽器啟用更新後的離線程式。回復網站檔案無法找回個人筆記。
