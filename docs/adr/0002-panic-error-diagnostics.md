# ADR-0002：會讓 navi 2.24.0 panic 的輸入回報 Error（D2）

- 狀態：已核准
- 實作狀態：已實作

## 背景

navi 2.24.0 的 `without_prefix` 以位元組取 `line[2..]`。
`#`、`%`、`@` 後緊接非 ASCII 字元（例如 `#中文`）時，切點落在多位元組字元中間，navi panic，什麼都不列出。
2.25.0-beta1 有相同問題。修正 commit `c844c37` 只在 main。

## 決策

可能讓 navi 2.24.0 panic 的輸入，回報 Error 診斷。

## 後果

- 使用者在編輯時就知道 navi 會當掉。
- 修正方式明確：在前綴字元後加空白。

## 實作狀態

- 診斷代碼 `multibyte-prefix`，嚴重度 Error。
- 空白類非 ASCII 字元（如 U+00A0、全形空白）以 `U+XXXX` 顯示。
- 單元測試涵蓋中文、`é`、不換行空白、全形空白，以及加空白後不再回報。

細節：[../diagnostics.md](../diagnostics.md)。
