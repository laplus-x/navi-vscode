# 已知限制、衝突與未決問題

## 已知限制

| 限制 | 說明 |
|---|---|
| 只檢查單一檔案 | navi 會跨檔案去除重複項目；本套件只檢查同一檔案內的重複 |
| 版本上限未驗證 | 只比對過 2.24.0、2.25.0-beta1、main `7cc5d42`。之後的版本需依 [navi-compatibility.md](navi-compatibility.md) 驗證 |
| 整合測試只在 VS Code 1.148.0 | `engines.vscode` 為 `^1.146.0`，1.146、1.147 未測試 |
| 語法測試不含 shell 上色 | `vscode-tmgrammar-test` 找不到 `source.shell`；shell 上色只由整合測試驗證 |
| 每次變更都重新分析整份檔案 | 診斷與折疊都重新執行 `analyze`；大型檔案的效能未量測 |
| `.cheat.md` 不以 Markdown 開啟 | `*.cheat.md` 一律使用 `navi-cheat` 語言 |
| 不發佈到 Marketplace | 只能自行打包 `.vsix` 安裝 |
| CI 只在 Linux | CI 尚未在 GitHub 執行過；Windows 未測試 |

## 實作與已核准決策的衝突

| 決策 | 衝突 |
|---|---|
| D3（[ADR-0003](adr/0003-continue-after-fatal.md)） | 已核准「Fatal 之後的診斷標示為非相容診斷」，實作沒有標示。程式碼未修改，等待決定 |

## 其他不一致（未修改，僅記錄）

- `package.json` 的 `test` 與 `vscode:prepublish` 指令稿內部使用 `npm run`；存放庫規則要求使用 `nr`。
- 工作目錄中的 `navi-cheat-0.1.0.vsix`（未納入版本控制）是舊建置：不含圖示，早於 commit `c313ea1`。安裝前應重新執行 `nr package`。

## 未決問題

1. D3：非相容診斷的呈現方式（訊息、`DiagnosticTag`、嚴重度或 `code`）。
2. D4：TypeScript 相容性調查的內容與結論沒有書面紀錄。
3. Generator：與官方範本的差異是否刻意（例如沒有 ESLint），未記錄。
4. 支援的 VS Code 最低版本是否需要測試（1.146、1.147）。
5. 發行流程：版本號規則、Git tag、何時移出「未發行」。
6. navi main 發行正式版本後，`NAVI` 中 `main` 的名稱需更新。
7. 授權：已選定 MIT（版權持有人 Margo Chen，2026）。第三方聲明見 [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md)。
8. 圖示是否在公開前更換。
9. Git 歷史中的作者 email 是否公開。
10. `.vscodeignore`、`.gitignore`、`package.json` 的 `repository` 是否修改。
11. CI 的 Node 版本：專案未宣告（沒有 `engines.node` 或 `.nvmrc`），CI 採用本機驗證的 Node 26。
12. `shellwords` crate 為 MIT，聲明已記於 [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md)；`src/parser.ts` 已判定為 navi 的 Apache-2.0 衍生作品，檔頭已補 Apache-2.0 與修改聲明。
