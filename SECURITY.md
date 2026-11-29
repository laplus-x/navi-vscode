# 安全政策

## 回報漏洞

請不要用公開 Issue 回報安全漏洞。

使用 GitHub 的私下回報功能：
[Report a vulnerability](https://github.com/laplus-x/navi-vscode/security/advisories/new)

回報請包含：

- 受影響的擴充套件版本（或 commit）。
- 問題說明與影響。
- 重現步驟或最小範例。不要附上真實的機密資料。

維護者會在私下討論中回覆。本專案沒有回應時間保證。

## 支援的版本

只支援 `main` 分支的最新版本。目前沒有正式發行版本（見 [CHANGELOG.md](CHANGELOG.md)）。

## 安全設計

- 擴充套件只做靜態分析，不執行 cheatsheet 中的任何內容（指令、變數指令、`--preview` 等）。
- 擴充套件不連網，不讀取開啟中文件以外的檔案。
- 打包的 `.vsix` 不包含相依套件（`vsce package --no-dependencies`）。

設計細節：[docs/architecture.md](docs/architecture.md)。
