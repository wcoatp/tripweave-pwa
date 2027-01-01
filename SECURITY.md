# Reporting a security issue · 安全問題回報

[繁體中文](#回報方式)

## Private reports

Please report suspected exposure of trip data, unexpected network transfers, access to a journal from another trip, or unsafe handling of imported content privately.

1. Open **Security and quality → Report a vulnerability** in [wcoatp/tripweave-pwa](https://github.com/wcoatp/tripweave-pwa) if the button is available. See [GitHub’s reporting guide](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately).
2. If the button is missing, [open a blank issue](https://github.com/wcoatp/tripweave-pwa/issues/new) with just “Please provide a private security contact.” Wait for a private channel before sharing any details. Public comments and attachments are visible to everyone.
3. In private, include the release or commit, browser and OS, how the app was opened, the expected behavior, observed impact and minimal steps using fictional data. Indicate whether the problem persists offline. Omit credentials, real coordinates, personal notes, original photos and unredacted logs.

We focus fixes on the latest stable version. If the issue appears in an earlier build, include that version in your report. If someone has already published a credential, revoke or rotate it through its issuer right away. Removing a file alone can leave copies in Git history.

For issues limited to another operator’s deployment, contact that operator privately as well.

## 回報方式

若發現行程資料外洩、非預期的網路傳輸、不同旅程之間能讀到彼此的筆記，或匯入內容有安全疑慮，請透過私密管道通知維護者。

1. 到 [wcoatp/tripweave-pwa](https://github.com/wcoatp/tripweave-pwa) 的 **Security and quality → Report a vulnerability**。是否顯示這個按鈕，取決於倉庫有沒有啟用[私人弱點回報](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately)。
2. 若沒有這個按鈕，請[建立一般議題](https://github.com/wcoatp/tripweave-pwa/issues/new)，只寫「請提供私密的安全問題回報管道」。公開留言及附件人人可見，請等維護者提供私密管道再說明細節。
3. 私下提供版本或提交編號、瀏覽器與作業系統、開啟方式、預期結果、實際影響，以及使用虛構資料重現的最少步驟。也請註明離線時是否發生。請移除帳密、真實座標、私人筆記、照片原檔及未遮蔽的紀錄。

維護者會優先修正最新穩定版。若在舊版本發現問題，仍可附上版本資訊回報。若憑證已經公開，請立即到核發服務撤銷或換發。單獨移除檔案，Git 歷史中仍可能留有副本。

若問題只出現在其他人架設的網站，也請私下通知該站管理者。
