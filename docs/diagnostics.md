# 診斷行為

本文件是診斷代碼、嚴重度與訊息規則的權威來源。

## 原則

- 只做靜態分析。不執行 cheatsheet 內容。
- 只回報 navi 會出錯、略過內容或停止讀取，但不會告知使用者的情況。
- 版本間行為不同時，只要任一支援版本有問題就回報，訊息寫出版本（見 [navi-compatibility.md](navi-compatibility.md)）。
- 回報所有問題，包括在 Fatal 問題之後的問題，讓使用者一次修完（[ADR-0003](adr/0003-continue-after-fatal.md)）。

## 嚴重度

| 嚴重度 | 意思 |
|---|---|
| Error | Fatal 問題：navi 會 panic（不列出任何項目），或停止讀取該檔案其餘內容 |
| Warning | navi 會略過或改寫部分內容，但繼續讀取 |

「Fatal」是設計決策用語。實作中沒有獨立的 Fatal 等級；所有 Error 代碼都屬於 Fatal。

## 代碼表

| 代碼 | 嚴重度 | navi 的行為 |
|---|---|---|
| `multibyte-prefix` | Error | `#`、`%`、`@` 後緊接非 ASCII 字元（如 `#中文`）：2.24.0 與 2.25.0-beta1 panic，什麼都不列出（[ADR-0002](adr/0002-panic-error-diagnostics.md)） |
| `unclosed-quote` | Error | `---` 後的選項引號未關閉：忽略檔案其餘內容 |
| `missing-value` | Error | 選項沒有值（選項成對讀取）：忽略檔案其餘內容 |
| `invalid-number` | Error | `--column`、`--headers`、`--header-lines` 不是 0–255 的整數：忽略檔案其餘內容 |
| `invalid-variable` | Error | `$:` 沒有變數名稱：忽略檔案其餘內容 |
| `missing-space` | Warning | `#`、`%`、`@` 後沒有空白：2.24.0 與 2.25.0-beta1 會吃掉下一個字元（`#x` 變成空描述） |
| `unknown-option` | Warning | 未知選項連同其值被忽略 |
| `extra-separator` | Warning | 第二個 `---` 後的文字被忽略 |
| `empty-variable-name` | Warning | 變數名稱為空，沒有 placeholder 能使用 |
| `continuation-eof` | Warning | 最後一個變數行以 `\` 結尾：變數被丟掉 |
| `continuation-interrupted` | Warning | 延續被打斷，下一個指令行被併入變數 |
| `no-command` | Warning | 描述後沒有指令：描述被丟掉 |
| `no-description` | Warning | 指令沒有描述（或描述為空）：不會列出 |
| `duplicate-description` | Warning | 與前面指令的 tags 與描述相同：2.24.0 丟掉它；之後的版本只丟掉完全相同的項目 |
| `reused-description` | Warning | 指令沿用前面的描述（2.24.0 在 tags 相同時丟掉它） |

範例：

```text
#中文描述          ← multibyte-prefix（Error）
echo hi

# Pick a column
echo <col>
$ col: ls --- --column x   ← invalid-number（Error）
```

修正：在 `#` 後加空白；`--column` 改為 0–255 的整數。

## Fatal 之後的診斷

已核准（[ADR-0003](adr/0003-continue-after-fatal.md)）：

1. Fatal 之後繼續靜態分析。**已實作。**
2. 把 Fatal 之後的診斷標示為「非相容診斷」（non-compatible diagnostics），也就是 navi 實際上不會讀到的位置。**尚未實作。**
   目前 Fatal 之後的診斷與其他診斷外觀相同。見 [known-issues.md](known-issues.md)。

同一個變數行中，無效數字之後的選項也會繼續檢查。

## VS Code 整合

- 診斷顯示在編輯器波浪線與 Problems 面板。
- `source` 為 `navi`，`code` 為上表代碼。
- 診斷集合名稱為 `navi-cheat`。
- 範圍至少一個字元寬。
- 文件開啟、變更時更新；關閉時清除。

## 不檢查的項目

- 不同檔案之間的重複項目（navi 會在同一次執行中跨檔案去重）。
- cheatsheet 存放庫的政策（來源標註、機密、搜尋品質）。見 [product.md](product.md#不包含的範圍)。
