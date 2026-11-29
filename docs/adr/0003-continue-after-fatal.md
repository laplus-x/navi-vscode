# ADR-0003：Fatal 之後繼續靜態分析（D3）

- 狀態：已核准
- 實作狀態：部分實作

## 背景

Fatal 問題發生後，navi 會 panic 或停止讀取檔案其餘內容。
若分析也在此停止，使用者每修一個錯誤才能看到下一個。

## 決策

1. Fatal 之後繼續靜態分析，回報所有問題。
2. Fatal 之後的診斷標示為「非相容診斷」（non-compatible diagnostics）：表示在實際的 navi 中，這些位置不會被讀到。

## 後果

- 使用者可以一次修完所有問題。
- 需要讓使用者分辨「navi 會遇到的問題」與「Fatal 之後 navi 不會讀到的位置上的問題」。

## 實作狀態

- 第 1 點：已實作。單元測試「lines after an error that stops navi are still checked」與「options after an invalid number are still checked」涵蓋。
- 第 2 點：**尚未實作**。目前 Fatal 之後的診斷沒有任何標示。

未決：非相容診斷的呈現方式（例如訊息文字、`DiagnosticTag`、嚴重度或 `code`）尚未決定。
見 [../known-issues.md](../known-issues.md)。
