# Navi Cheatsheets for VS Code（私人套件）

在 VS Code 中編輯 [navi](https://github.com/denisidoro/navi) cheatsheet（`.cheat`、`.cheat.md`）的語言支援。

navi 讀到部分錯誤時不會告訴你：它可能略過一個指令、吃掉一個字元，或停止讀取整個檔案。
本套件在你編輯時就把這些問題顯示在 Problems 面板。

## 適合誰

- 自己撰寫或維護 navi cheatsheet 的人。
- 使用 navi 2.24.0 以上版本的人。

## 功能

- **語法上色**：tags（`%`）、相依（`@`）、註解（`;`）、描述（`#`）、變數（`$`，含 `---` 選項與 `\` 延續）、fence（```` ``` ````）、`<placeholder>`（字串內也會上色）。指令使用 VS Code 內建的 shell 語法上色。
- **折疊**：每個 `%` 區段與每個 fence 都可以折疊。
- **診斷**：靜態檢查語法與結構，以 Error 或 Warning 顯示在 Problems 面板。
- **navi 版本相容**：依 navi 2.24.0 以上各版本的實際行為檢查。版本間不同時，訊息會寫出受影響的版本。
- **切換註解**：Toggle Line Comment 使用 `;`（navi 的註解）。`#` 在 navi 中是描述，不是註解。

本套件不會執行 cheatsheet 中的任何內容。

## 不包含

- 不取代 navi CLI，也不是新的 navi 執行引擎。
- 不是通用的 cheatsheet 管理平台，也不是 Language Server。
- 不提供給 AI Agent 用的 CLI 或 MCP 驗證工具。
- 不做存放庫政策檢查（來源標註、機密資料、搜尋品質）。這些屬於 `dotcheats/scripts/validate.sh`。

完整範圍：[docs/product.md](docs/product.md)。

## 與 navi CLI 的關係

本套件只在編輯器中做靜態分析。實際搜尋與執行 cheatsheet 仍然使用 navi CLI。
檢查規則來自 navi 原始碼 `src/parser.rs` 的行為。

## 安裝

需要 [`ni`](https://github.com/antfu/ni) 與 VS Code 1.146 以上。

```bash
ni
```

```bash
nr package
```

```bash
code --install-extension navi-cheat-0.1.0.vsix
```

本套件不發佈到 Marketplace。

## 使用

開啟 `*.cheat` 或 `*.cheat.md` 檔案。語言會自動設為「Navi Cheatsheet」。

```text
% git, code

# Change branch
git checkout <branch>

$ branch: git branch | awk '{print $NF}'
```

問題會顯示在編輯器波浪線與 Problems 面板（`檢視 > 問題`），來源為 `navi`。例如：

| 寫法 | 診斷 | 修正 |
|---|---|---|
| `#中文描述` | Error `multibyte-prefix`：navi 2.24.0 會當掉 | 寫成 `# 中文描述` |
| `$ x: ls --- --column abc` | Error `invalid-number`：navi 停止讀取檔案其餘內容 | 改為 0–255 的整數 |
| `$ x: ls --- --colum 3` | Warning `unknown-option`：navi 忽略此選項 | 改為 `--column` |

- **Error**：navi 會當掉，或停止讀取檔案其餘內容。
- **Warning**：navi 會略過或改寫部分內容，但繼續讀取。

即使遇到 Error，後面的問題仍會繼續回報，讓你一次修完。
所有診斷代碼：[docs/diagnostics.md](docs/diagnostics.md)。

## 支援的 navi 版本

navi `>=2.24.0`。已比對 2.24.0、2.25.0-beta1 與尚未發行的 main 分支。
細節：[docs/navi-compatibility.md](docs/navi-compatibility.md)。

## 已知限制

- 只檢查單一檔案。不同檔案間的重複項目不會回報。
- Error 之後的診斷目前沒有標示「navi 不會讀到這裡」。
- `*.cheat.md` 會以 navi cheatsheet 開啟，不是 Markdown。

完整清單與未決問題：[docs/known-issues.md](docs/known-issues.md)。

## 開發

```bash
nr test
```

- 開發與發行流程：[docs/development.md](docs/development.md)
- 測試策略：[docs/testing.md](docs/testing.md)
- 架構：[docs/architecture.md](docs/architecture.md)
- 設計決策：[docs/adr/](docs/adr/README.md)
- 文件索引：[docs/README.md](docs/README.md)
- AI Agent 規則：[AGENTS.md](AGENTS.md)
