# navi 版本相容性

## 支援範圍

支援 navi `>=2.24.0`（[ADR-0001](adr/0001-navi-version-range.md)）。
版本範圍定義在 `src/parser.ts` 的 `NAVI.range`。

目前已比對過的版本：

| 版本 | 說明 |
|---|---|
| `v2.24.0` | 最低支援版本 |
| `v2.25.0-beta1` | 預發行版 |
| `main`（commit `7cc5d42`） | 尚未發行的開發分支 |

比對對象是各版本的 `src/parser.rs`、`src/structures/item.rs`、`src/commands/core/actor.rs`。

## 版本差異

版本之間行為不同時，只要任一支援版本有問題就回報。訊息會寫出受影響的版本。
差異定義在 `src/parser.ts` 的 `NAVI` 物件，是唯一的版本差異表。

| 差異 | 受影響版本 | 修正 commit | 對應診斷 |
|---|---|---|---|
| `without_prefix` 以位元組取 `line[2..]`。`#`、`%`、`@` 後面沒有空白時，下一個字元會被吃掉；該字元非 ASCII 時會 panic | 2.24.0、2.25.0-beta1 | `c844c37`（只在 main） | `missing-space`、`multibyte-prefix` |
| 重複項目的雜湊只用 tags 與描述，相同描述的第二個指令會被丟掉 | 2.24.0 | `a72ce59`（2.25.0-beta1 起加入指令） | `duplicate-description`、`reused-description` |

## 所有支援版本共同的行為

- `$` 變數行解析失敗時，`Parser::read_lines` 回傳錯誤，navi 停止讀取該檔案其餘內容。
  2.24.0 的 `src/filesystem.rs` 直接捨棄這個錯誤，不顯示任何訊息。
- 同一次執行讀到的多個檔案之間，也會去除重複項目。本套件只檢查單一檔案內的重複。

## 新版本出現時的更新流程

1. 在 navi 原始碼中，比對新版本與上次支援版本的
   `src/parser.rs`、`src/structures/item.rs`、`src/commands/core/actor.rs`。
2. 更新 `src/parser.ts` 的 `NAVI`（包含把 `main` 改成正式版本名稱）。
3. 為新差異加入單元測試。
4. 更新本文件與 [diagnostics.md](diagnostics.md)。

未來版本是否仍相容，必須依上述流程驗證。目前沒有上限版本的驗證。見 [known-issues.md](known-issues.md)。
