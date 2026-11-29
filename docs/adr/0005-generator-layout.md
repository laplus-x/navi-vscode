# ADR-0005：以官方 Generator 建立標準專案結構

- 狀態：已核准
- 實作狀態：已套用；未逐檔對照驗證

## 背景

標準結構讓開發者與工具（F5 除錯、測試 CLI、打包）照慣例運作，降低維護成本。

## 決策

使用官方 VS Code Extension Generator（`yo code`，套件 `generator-code`）建立標準專案結構。

## 實作狀態（可查證的事實）

- commit `c313ea1` 標題為「Support navi >=2.24.0 and align with the generator layout」。
- `.vscode/tasks.json` 註明與 generator TypeScript 範本相同。
- `.vscode/launch.json` 使用 `extensionHost` 並以預設建置工作為 `preLaunchTask`。
- 使用 `@vscode/test-cli` 與 `.vscode-test.mjs`。
- 測試目錄為 `src/test/unit/` 與 `src/test/integration/`。

## 未決

本次文件整理沒有把專案逐檔對照官方範本。
與範本的差異（例如是否需要 ESLint、測試目錄命名）是否為刻意決定，尚未記錄。
見 [../known-issues.md](../known-issues.md)。
