# 架構與元件職責

## 總覽

本套件由兩部分組成：

1. **宣告式貢獻（declarative contributions）**：在 `package.json` 宣告，由 VS Code 直接載入。
   包含語言定義、TextMate 語法、語言設定。不需要執行程式碼。
2. **擴充套件程式碼（extension code）**：`src/extension.ts` 與 `src/parser.ts`。
   負責診斷與折疊。

```text
.cheat / .cheat.md 檔案
   │
   ├─ VS Code 依副檔名指定語言 navi-cheat（package.json）
   │
   ├─ 語法上色 ── syntaxes/navi-cheat.tmLanguage.json（+ VS Code 內建 source.shell）
   ├─ 註解/括號 ── language-configuration.json
   │
   └─ 啟用擴充套件（onLanguage:navi-cheat）
         src/extension.ts ── analyze(text) ──▶ src/parser.ts
            │                                    └─ 回傳 diagnostics[] 與 folds[]
            ├─ DiagnosticCollection ──▶ Problems 面板
            └─ FoldingRangeProvider ──▶ 折疊
```

## 元件職責

| 檔案 | 職責 | 不負責 |
|---|---|---|
| `package.json` | 擴充套件資訊清單（manifest）：語言 ID、副檔名、語法、啟用事件、指令稿 | 任何邏輯 |
| `language-configuration.json` | 行註解 `;`、括號、自動配對、`<` `>` 包圍 | 上色、診斷 |
| `syntaxes/navi-cheat.tmLanguage.json` | 逐行分類與上色；指令行交給 `source.shell` | 診斷、跨行狀態以外的語意 |
| `src/parser.ts` | 純函式靜態分析：`analyze(text)` 回傳診斷與折疊範圍；`splitShellWords` 移植 shellwords；`NAVI` 版本差異表 | 匯入 `vscode`、讀寫檔案、執行指令 |
| `src/extension.ts` | 把 `parser.ts` 的結果轉成 VS Code 物件；管理診斷集合生命週期；註冊折疊提供者 | 解析規則本身 |

## 架構約束

- `src/parser.ts` 不得匯入 `vscode`。這樣單元測試能在純 Node 執行。
- 不得執行 cheatsheet 中的任何內容（指令、變數指令、`--preview` 等）。
- 解析行為以 navi 原始碼為準，不以文件或推測為準。見 [parser-and-grammar.md](parser-and-grammar.md)。
- 只分析單一檔案。不讀取其他 cheatsheet。
- 不使用 Language Server。範圍見 [product.md](product.md)。

## 執行流程

1. 開啟語言為 `navi-cheat` 的文件時，VS Code 啟用擴充套件（`activationEvents: onLanguage:navi-cheat`）。
2. `activate` 建立名為 `navi-cheat` 的 `DiagnosticCollection`，並分析所有已開啟的 navi 文件。
3. 文件開啟或內容變更時，重新分析整份文件並取代該文件的診斷。
4. 文件關閉時，刪除該文件的診斷。
5. 折疊提供者每次被呼叫時重新分析整份文件，回傳 `folds`。

## 專案結構

```text
src/
  extension.ts            VS Code 進入點
  parser.ts               靜態分析（無 vscode 相依）
  test/unit/              node:test 單元測試
  test/integration/       在 VS Code 中執行的整合測試
syntaxes/                 TextMate 語法
test/grammar/             TextMate 語法斷言（vscode-tmgrammar-test）
test/fixtures/            測試與 F5 開發視窗用的 cheatsheet
test/fixtures/navi-2.24.0/ navi v2.24.0 原始 cheatsheet（Apache-2.0）
resources/                圖示（icon.svg 為原稿，不打包）
.vscode/                  F5 啟動與 watch 建置工作
```

專案結構依官方 VS Code Extension Generator 的 TypeScript 範本建立。見 [ADR-0005](adr/0005-generator-layout.md)。
