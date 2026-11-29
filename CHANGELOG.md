# 變更紀錄

本檔記錄每個版本的變更。格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/)。
版本號規則尚未決定（見 [docs/known-issues.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/known-issues.md#未決問題)）。

## [未發行]

目前 `package.json` 版本為 `0.1.0`。此版本尚未建立 Git tag，也未發行。

### 新增

- 語言 `navi-cheat`，對應 `*.cheat` 與 `*.cheat.md`。
- TextMate 語法上色；指令行使用 VS Code 內建 shell 語法。
- `%` 區段與 fence 折疊。
- 靜態診斷，顯示在 Problems 面板：5 個 Error 代碼與 10 個 Warning 代碼（見 [docs/diagnostics.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/diagnostics.md)）。
- 支援 navi `>=2.24.0`。版本間行為不同時，訊息寫出受影響的版本。
- 會讓 navi 2.24.0 panic 的輸入回報 Error（`multibyte-prefix`）。
- Fatal 之後繼續分析，回報所有問題。
- Toggle Line Comment 使用 `;`。
- 擴充套件圖示。
- 專案文件：`README.md`、`AGENTS.md`、`docs/`。
