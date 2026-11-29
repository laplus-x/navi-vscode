<p align="center">
  <img src="https://raw.githubusercontent.com/laplus-x/navi-vscode/main/resources/icon.png" alt="Navi Cheatsheets icon" width="128" height="128">
</p>

# Navi Cheatsheets for VS Code

在 VS Code 中編輯 [navi](https://github.com/denisidoro/navi) cheatsheet（`.cheat`、`.cheat.md`）的語言支援。

navi 讀到部分錯誤時不會告訴你：它可能略過一個指令、吃掉一個字元，或停止讀取整個檔案。
本套件在你編輯時就把這些問題顯示在 Problems 面板。

本專案是非官方的社群專案，與 navi 作者無關。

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
- 不做 cheatsheet 存放庫的政策檢查（來源標註、機密資料、搜尋品質）。這類檢查應放在存放 cheatsheet 的存放庫中。

完整範圍：[docs/product.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/product.md)。

## 與 navi CLI 的關係

本套件只在編輯器中做靜態分析。實際搜尋與執行 cheatsheet 仍然使用 navi CLI。
檢查規則來自 navi 原始碼 `src/parser.rs` 的行為。

## 安裝

本套件不在 VS Code Marketplace 上架。請從原始碼打包成 `.vsix` 後安裝。

需要：VS Code 1.146 以上、Node.js、[Bun](https://bun.sh)、[`ni`](https://github.com/antfu/ni)。

```bash
git clone https://github.com/laplus-x/navi-vscode.git
```

```bash
cd navi-vscode
```

```bash
ni
```

```bash
nr package
```

```bash
code --install-extension navi-cheat-0.1.0.vsix
```

`ni` 會依 `bun.lock` 使用 Bun 安裝相依套件。`nr package` 會先編譯，再以 `vsce` 打包。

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
所有診斷代碼：[docs/diagnostics.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/diagnostics.md)。

## 支援的 navi 版本

navi `>=2.24.0`。已比對 2.24.0、2.25.0-beta1 與尚未發行的 main 分支。
細節：[docs/navi-compatibility.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/navi-compatibility.md)。

## 已知限制

- 只檢查單一檔案。不同檔案間的重複項目不會回報。
- Error 之後的診斷目前沒有標示「navi 不會讀到這裡」。
- `*.cheat.md` 會以 navi cheatsheet 開啟，不是 Markdown。

完整清單與未決問題：[docs/known-issues.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/known-issues.md)。

## 回報問題與參與

- 使用問題與回報方式：[SUPPORT.md](https://github.com/laplus-x/navi-vscode/blob/main/SUPPORT.md)
- 錯誤回報、navi 相容性回報、功能需求：[Issue 表單](https://github.com/laplus-x/navi-vscode/issues/new/choose)
- 安全漏洞：[SECURITY.md](https://github.com/laplus-x/navi-vscode/blob/main/SECURITY.md)（不要開公開 Issue）
- 貢獻流程：[CONTRIBUTING.md](https://github.com/laplus-x/navi-vscode/blob/main/CONTRIBUTING.md)
- 版本變更：[CHANGELOG.md](https://github.com/laplus-x/navi-vscode/blob/main/CHANGELOG.md)

## 授權

本專案依 [MIT License](https://github.com/laplus-x/navi-vscode/blob/main/LICENSE) 授權，下列例外。
`src/parser.ts` 是 navi 的衍生作品，以及 `test/fixtures/navi-2.24.0/` 是 navi 的檔案，皆依 Apache-2.0 授權，不屬於 MIT 授權範圍。
第三方內容見 [THIRD-PARTY-NOTICES.md](https://github.com/laplus-x/navi-vscode/blob/main/THIRD-PARTY-NOTICES.md)。
公開準備狀態見 [docs/public-access.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/public-access.md)。

## 開發

```bash
nr test
```

- 開發與發行流程：[docs/development.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/development.md)
- 測試策略：[docs/testing.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/testing.md)
- 架構：[docs/architecture.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/architecture.md)
- 設計決策：[docs/adr/](https://github.com/laplus-x/navi-vscode/blob/main/docs/adr/README.md)
- 文件索引：[docs/README.md](https://github.com/laplus-x/navi-vscode/blob/main/docs/README.md)
- AI Agent 規則：[AGENTS.md](https://github.com/laplus-x/navi-vscode/blob/main/AGENTS.md)
