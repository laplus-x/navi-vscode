# 產品需求與範圍

## 目的

在 VS Code 中編輯 [navi](https://github.com/denisidoro/navi) cheatsheet（`.cheat`、`.cheat.md`）時，
提供語法上色、折疊，以及靜態的語法與結構診斷。

navi 讀到部分錯誤時不會提示使用者，只會略過內容或停止讀取檔案。
本擴充套件在編輯時就把這些問題顯示出來。

## 目標使用者

- 自己撰寫或維護 navi cheatsheet 的開發者。
- 使用 navi 2.24.0 以上版本的使用者（見 [navi-compatibility.md](navi-compatibility.md)）。

本套件不發佈到 VS Code Marketplace，使用者自行打包 `.vsix` 安裝。`package.json` 目前標示 `"private": true`（只影響 npm 發佈）。

## 包含的範圍

| 功能 | 狀態 | 規格 |
|---|---|---|
| VS Code 中的 navi cheatsheet 語言支援（語言 ID `navi-cheat`） | 已實作 | [architecture.md](architecture.md) |
| 語法上色 | 已實作 | [parser-and-grammar.md](parser-and-grammar.md#textmate-語法) |
| 折疊（每個 `%` 區段、每個 ``` 區塊） | 已實作 | [parser-and-grammar.md](parser-and-grammar.md#折疊) |
| 靜態語法與結構診斷 | 已實作 | [diagnostics.md](diagnostics.md) |
| 整合 VS Code Problems 面板 | 已實作 | [diagnostics.md](diagnostics.md#vs-code-整合) |
| Error 與 Warning 兩種嚴重度 | 已實作 | [diagnostics.md](diagnostics.md#嚴重度) |
| navi 版本相容性處理 | 已實作 | [navi-compatibility.md](navi-compatibility.md) |
| 以 `;` 切換註解（Toggle Line Comment） | 已實作 | [parser-and-grammar.md](parser-and-grammar.md#語言設定) |

## 不包含的範圍

- 取代 navi CLI。
- 新的 navi 執行引擎。本套件不執行 cheatsheet 中的任何內容。
- 通用的 cheatsheet 管理平台。
- 通用的 Language Server（LSP）。
- 給 AI Agent 用的 CLI 或 MCP 驗證工具。
- cheatsheet 存放庫的政策檢查（來源標註、機密資料、搜尋品質）。這類檢查屬於存放 cheatsheet 的存放庫（維護者使用自己的私人存放庫），不屬於本專案。
- 上述「包含的範圍」以外的功能。

新增功能前，必須先更新本文件並取得核准。見 [../AGENTS.md](../AGENTS.md)。

## 相關文件

- 已核准的設計決策：[adr/](adr/README.md)
- 已知限制與未決問題：[known-issues.md](known-issues.md)
