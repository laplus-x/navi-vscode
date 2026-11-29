# ADR-0004：選定 TypeScript 版本前先調查相容性（D4）

- 狀態：已核准
- 實作狀態：已選用 TypeScript 7；調查紀錄未存入存放庫

## 背景

TypeScript 7 與先前版本的工具鏈不同。例如 TypeScript 7 套件沒有 `tsserver.js`。
選定版本會影響建置、編輯器支援與測試工具。

## 決策

選定 TypeScript 版本之前，先調查與本專案工具鏈的相容性。

## 實作狀態（可查證的事實）

- `package.json`：`typescript` `^7.0.2`；安裝版本 7.0.2。
- `nr compile`（`tsc -p ./`）成功，單元與整合測試通過（2026-11-29，見 [../testing.md](../testing.md)）。
- `node_modules/typescript/lib` 只有 `tsc.js`，沒有 `tsserver.js`。
  因此 VS Code IntelliSense 使用內建 TypeScript，不得設定 `typescript.tsdk`。
- `.vscode/tasks.json` 使用 `$tsc-watch` 問題比對器，因為 tsc 7 仍輸出傳統 watch 訊息。

## 未決

存放庫中沒有相容性調查的書面紀錄（調查了哪些項目、比較了哪些版本、為何選 7）。
見 [../known-issues.md](../known-issues.md)。
