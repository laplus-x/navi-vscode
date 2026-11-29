# 測試策略

## 測試層級

| 層級 | 指令 | 工具 | 涵蓋 |
|---|---|---|---|
| 單元測試 | `nr test:unit` | `node:test`（執行 `out/test/unit/`） | `splitShellWords`、`analyze` 的診斷與折疊、版本差異、語法可達性 |
| 語法測試 | `nr test:grammar` | `vscode-tmgrammar-test` | `test/grammar/*.cheat` 中的 TextMate 範圍斷言 |
| 整合測試 | `nr test:integration` | `@vscode/test-cli`，VS Code 1.148.0 | 語言對應、Problems 診斷、折疊、shell 上色、`;` 切換註解 |
| 全部 | `nr test` | — | 編譯後依序執行以上三項 |

單元與整合測試讀取編譯後的 `out/`。先執行 `nr compile`（`nr test` 會自動編譯）。

## 測試資料

| 路徑 | 用途 |
|---|---|
| `test/fixtures/valid.cheat`、`notes.cheat.md` | 必須沒有診斷 |
| `test/fixtures/invalid.cheat` | 整合測試的預期診斷 |
| `test/fixtures/shell.cheat` | shell 上色 |
| `test/fixtures/navi-2.24.0/` | navi v2.24.0 自己的 cheatsheet，未修改。必須沒有 Error |
| `test/grammar/` | 語法斷言檔 |

`test/fixtures/` 也是 F5 開發視窗開啟的工作區。

## 規則

- 新的診斷或版本差異必須有單元測試。
- 解析行為的依據是 navi 原始碼，測試應能對應到原始碼行為。
- navi 自己的 cheatsheet 不能產生 Error。
- 整合測試固定 VS Code 1.148.0，因為 shell 上色測試使用內部指令 `_workbench.captureSyntaxTokens` 與內建 shell 語法，這兩者可能在版本間改變。

## 已知缺口

- `vscode-tmgrammar-test` 執行時會顯示 `grammar not found for "source.shell"`。
  語法測試因此不涵蓋 shell 上色；shell 上色只由整合測試驗證。
- 整合測試只在 VS Code 1.148.0 執行。`engines.vscode` 是 `^1.146.0`，1.146 與 1.147 未測試。
- CI（[development.md](development.md#ci)）只在 Linux 執行。macOS 只有本機結果；Windows 未測試。
- CI 工作流程尚未在 GitHub 上實際執行過。

## 最近一次執行結果

2026-11-29 在本機（Node v26.13.0、Bun 1.4.4、macOS）執行與 CI 相同的步驟（相依套件安裝除外）：

- `nr compile`：成功。
- `nr test:unit`：41 通過，0 失敗。
- `nr test:grammar`：3 個檔案通過（含上述 `source.shell` 提示）。
- `nr test:integration`：7 通過（VS Code 1.148.0）。
- `nr package --out <暫存路徑>`：成功（36 個檔案，96.23 KB；含 [public-access.md](public-access.md) 所列的多餘檔案）。

此紀錄只代表當次結果。修改程式後必須重新執行。
