# 支援

## 先自行檢查

1. 確認檔案副檔名是 `.cheat` 或 `.cheat.md`，且右下角語言顯示「Navi Cheatsheet」。
2. 查看診斷代碼的意思：[docs/diagnostics.md](docs/diagnostics.md)。
3. 確認你的 navi 版本在支援範圍 `>=2.24.0` 內：在終端機執行 `navi --version`。
   細節見 [docs/navi-compatibility.md](docs/navi-compatibility.md)。
4. 查看已知限制：[docs/known-issues.md](docs/known-issues.md)。

## 回報

在 [Issues](https://github.com/laplus-x/navi-vscode/issues/new/choose) 選擇表單：

| 狀況 | 表單 |
|---|---|
| 擴充套件當掉、上色或折疊錯誤、診斷訊息錯誤 | 錯誤回報 |
| 擴充套件的診斷與 navi CLI 實際行為不一致 | navi 相容性回報 |
| 想要新功能 | 功能需求 |
| 安全漏洞 | 不要開 Issue，見 [SECURITY.md](SECURITY.md) |

回報前請搜尋既有的 Issue，避免重複。

## 不要上傳

- 密碼、API key、token、SSH 金鑰、主機名稱等機密。
- 私人或公司內部的 cheatsheet 原文。請縮減成能重現問題的最小範例，並替換敏感內容。

## 支援範圍

本專案由維護者在空閒時間維護，沒有回應時間保證。
navi CLI 本身的問題請回報到 [denisidoro/navi](https://github.com/denisidoro/navi/issues)。
