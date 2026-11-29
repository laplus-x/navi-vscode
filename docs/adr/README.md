# 架構決策紀錄（ADR）

每個 ADR 記錄一項已核准的決策、理由與實作狀態。
未核准的問題不寫成 ADR，記在 [../known-issues.md](../known-issues.md#未決問題)。

| ID | 決策 | 核准 | 實作狀態 |
|---|---|---|---|
| [ADR-0001](0001-navi-version-range.md)（D1） | 支援 navi 版本範圍，不限於 2.24.0 | 已核准 | 已實作 |
| [ADR-0002](0002-panic-error-diagnostics.md)（D2） | 會讓 navi 2.24.0 panic 的輸入回報 Error | 已核准 | 已實作 |
| [ADR-0003](0003-continue-after-fatal.md)（D3） | Fatal 之後繼續分析，並標示後續診斷為非相容診斷 | 已核准 | 部分實作 |
| [ADR-0004](0004-typescript-version.md)（D4） | 選定 TypeScript 版本前先調查相容性 | 已核准 | 已選用 TypeScript 7；調查紀錄未存入存放庫 |
| [ADR-0005](0005-generator-layout.md)（Generator） | 以官方 VS Code Extension Generator 建立標準專案結構 | 已核准 | 已套用；未逐檔對照驗證 |

格式：狀態、背景、決策、後果、實作狀態。
