# AGENTS.md

本存放庫是 navi cheatsheet 的私人 VS Code 擴充套件：語法上色、折疊、靜態診斷。
範圍以 [docs/product.md](docs/product.md) 為準。

## 權威文件

- 文件索引與狀態用語：[docs/README.md](docs/README.md)
- 範圍：[docs/product.md](docs/product.md)
- 架構與約束：[docs/architecture.md](docs/architecture.md)
- 診斷代碼：[docs/diagnostics.md](docs/diagnostics.md)
- navi 版本差異：[docs/navi-compatibility.md](docs/navi-compatibility.md)
- 已核准決策：[docs/adr/](docs/adr/README.md)
- 衝突與未決問題：[docs/known-issues.md](docs/known-issues.md)
- 公開存取風險與 GitHub 設定：[docs/public-access.md](docs/public-access.md)
- 貢獻與 PR 檢查：[CONTRIBUTING.md](CONTRIBUTING.md)

文件與程式碼衝突時，回報衝突，不要自行選邊修改。

## 架構約束

- `src/parser.ts` 不得匯入 `vscode`。
- 不得執行 cheatsheet 中的任何內容。
- 只分析單一檔案。
- 版本差異只寫在 `src/parser.ts` 的 `NAVI`。
- 不加入 Language Server、CLI 或 MCP 工具。

## 先調查，再做設計決策

- navi 行為以 navi 原始碼（[denisidoro/navi](https://github.com/denisidoro/navi)，比對各版本 tag；維護者的本機副本在 `../navi`）為準。不要依文件、舊報告或推測。
- 新增或修改診斷前，先在原始碼中找出對應行為，並記下版本與 commit。
- 選擇工具或版本前，先調查相容性並寫成紀錄（見 [ADR-0004](docs/adr/0004-typescript-version.md)）。
- 證據不足時，記為未決問題，不要猜。

## 開發與測試

- 套件管理只用 `ni`、`nr`、`nlx`。不要直接用 npm、yarn、pnpm 或 bun 安裝。
- 修改程式後執行 `nr test`。沒有執行就不要宣稱測試通過。
- 新診斷或版本差異必須有單元測試。
- `test/fixtures/navi-2.24.0/` 是 navi 原始檔案的未修改副本，不得手動編輯。
- 細節：[docs/testing.md](docs/testing.md)、[docs/development.md](docs/development.md)。

## 相依套件與新功能

- 未經同意，不新增、移除或升級相依套件，不修改鎖定檔或 `package.json` 指令稿。
- 不要使用 `Celeo/helix_navi`。
- 新功能必須先在 [docs/product.md](docs/product.md) 核准範圍內。範圍外的需求先提出，不要實作。

## 保留使用者的變更

- 開始前先看 `git status`。不要覆蓋、還原或重新格式化不屬於本次任務的變更。
- 未經要求不要 commit 或 push。

## 發佈與公開

- 不要把存放庫改為公開、不要發佈 `.vsix`、不要設定 Marketplace 發佈。
- 不要變更 GitHub 設定；需要時寫成手動步驟（見 [docs/public-access.md](docs/public-access.md)）。
- 不要改寫 Git 歷史。
- 不要自行選定授權。
- `README.md` 與 `CHANGELOG.md` 的連結必須用絕對網址，否則 `nr package` 失敗（見 [docs/development.md](docs/development.md#打包注意事項)）。

## 文件更新

- 改變行為時，同一次變更更新對應的權威文件（見 [docs/README.md](docs/README.md)）與 `CHANGELOG.md`。
- 每項規格只寫在一個檔案。README 與本檔只連結，不複製。
- 區分已核准、已實作、規劃中、已知限制、未決。不要把規劃寫成已實作。
- 專案文件使用繁體中文。
