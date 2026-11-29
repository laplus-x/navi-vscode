# 解析器與語法設計

本專案有兩套獨立的行分類器（line classifier）：

- **解析器**（`src/parser.ts`）：產生診斷與折疊。有跨行狀態。
- **TextMate 語法**（`syntaxes/navi-cheat.tmLanguage.json`）：產生上色。基本上逐行判斷。

兩者都以 navi 的 `Parser::read_lines`（`src/parser.rs`）為準。

## cheatsheet 行的種類

標記只在第 0 欄才有效。前面有空白的行一律是指令行。

| 開頭 | 種類 | 說明 |
|---|---|---|
| `%` | tags | 開始新的區段（section） |
| `@` | dependency | 引用其他 tags 的變數 |
| `;` | 註解（metacomment） | navi 忽略 |
| `#` | 描述（description） | 下一個指令的說明。不是註解 |
| `$` 且含 `:` | 變數 | `$ name: command --- options` |
| ```` ``` ```` | fence | 切換 fence 內外 |
| 其他 | 指令 | 可跨多行 |

範例：

```text
% git, code

# Change branch
git checkout <branch>

$ branch: git branch | awk '{print $NF}' --- --column 1
```

## 解析器

`analyze(text)` 逐行讀取，重現 navi 的行為與怪異之處（quirks）：

- `#`、`%`、`@`、`;` 行在 fence 內仍會被辨識。只有 `$` 行在 fence 內是指令。
- `%` 不會重設目前的描述。
- 行尾 `\` 會把變數延續到下一行。
- 支援 CRLF。檔案結尾的換行不會產生新的一行（同 Rust `BufRead::lines`）。
- `$` 行解析失敗時，navi 停止讀取檔案。解析器記錄錯誤，然後**繼續分析**（[ADR-0003](adr/0003-continue-after-fatal.md)）。

### 變數選項

- 變數行以 navi 的 `VAR_LINE_REGEX` `^\$\s*([^:]+):(.*)` 切出名稱與其餘部分。
- 其餘部分以 `---` 切開。第二個 `---` 後的文字會被 navi 忽略。
- 選項字串以 `splitShellWords` 切成字詞。這是 Rust crate `shellwords` 1.1.0 的移植，並保留位移量（offset）以定位錯誤。
- 布林旗標：`--multi`、`--prevent-extra`、`--expand`。
- 數字旗標（0–255）：`--headers`、`--header-lines`、`--column`。
- 字串旗標：`--map`、`--delimiter`、`--query`、`--filter`、`--preview`、`--preview-window`、`--header`、`--fzf-overrides`。
- 其他選項以成對方式讀取（旗標與值）。

各規則產生的診斷見 [diagnostics.md](diagnostics.md)。

## 折疊

- 每個 `%` 區段從 `%` 行折疊到下一個 `%` 前最後一個非空白行。
- 每個 fence 從開始到結束的 ```` ``` ````。未結束的 fence 折疊到檔案結尾。
- 只有一行的範圍不折疊。

## TextMate 語法

- 範圍名稱（scope）：`source.navi-cheat`。
- 指令行（`meta.shell.navi-cheat`）交給 VS Code 內建的 `source.shell` 上色。
- `<placeholder>` 以 injection 注入，因此在 shell 字串內也會上色。
- `shell-dependency` 規則永遠不會符合。它的用途是讓 vscode-textmate 載入 `source.shell`，
  因為 vscode-textmate 只依 `patterns`（不依 `captures`）決定要載入哪些語法。單元測試會檢查這點。

## 語言設定

`language-configuration.json`：

- 行註解是 `;`。`#` 在 navi 中是描述，不是註解。
- `<` `>` 不列為括號，避免 shell 重新導向被當成不成對的括號。
- 選取文字後輸入 `<` 會包成 `<placeholder>`。

## 檔案對應

- `*.cheat` 與 `*.cheat.md` 都使用語言 `navi-cheat`。`.cheat.md` 不會以 Markdown 開啟。
