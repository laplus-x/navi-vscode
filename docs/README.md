# 專案文件索引

`docs/` 是本專案規格與設計決策的權威來源（source of truth）。
每項規格只寫在一個檔案。其他檔案只連結，不複製。

| 主題 | 權威文件 |
|---|---|
| 產品需求、目標使用者、包含與不包含的範圍 | [product.md](product.md) |
| 架構與元件職責 | [architecture.md](architecture.md) |
| navi 版本相容性與版本差異表 | [navi-compatibility.md](navi-compatibility.md) |
| 解析器（parser）與 TextMate 語法（grammar）設計 | [parser-and-grammar.md](parser-and-grammar.md) |
| 診斷（diagnostics）代碼、嚴重度與行為 | [diagnostics.md](diagnostics.md) |
| 測試策略 | [testing.md](testing.md) |
| 開發、打包與發行流程 | [development.md](development.md) |
| 架構決策紀錄（ADR） | [adr/](adr/README.md) |
| 已知限制、實作與決策衝突、未決問題 | [known-issues.md](known-issues.md) |
| 公開存取準備、風險、GitHub 手動設定 | [public-access.md](public-access.md) |

其他入口：

- 使用者指南：[../README.md](../README.md)
- AI Agent 規則：[../AGENTS.md](../AGENTS.md)
- 貢獻流程：[../CONTRIBUTING.md](../CONTRIBUTING.md)
- 支援與回報：[../SUPPORT.md](../SUPPORT.md)
- 安全漏洞回報：[../SECURITY.md](../SECURITY.md)
- 版本變更：[../CHANGELOG.md](../CHANGELOG.md)
- navi 2.24.0 測試資料來源：[../test/fixtures/navi-2.24.0/README.md](../test/fixtures/navi-2.24.0/README.md)

## 狀態用語

文件用以下用語區分狀態。不要混用。

| 用語 | 意思 |
|---|---|
| 已核准（approved） | 已決定的設計方向。不代表已實作。 |
| 已實作（implemented） | 程式碼與測試中可查證的行為。 |
| 規劃中（planned） | 已核准但尚未實作。 |
| 已知限制（limitation） | 已實作，但有刻意或已知的不足。 |
| 未決（unresolved） | 尚未決定，或缺少證據。 |
