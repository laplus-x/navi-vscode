# 貢獻指南

謝謝你願意協助。開始前請先閱讀 [README.md](README.md) 與 [docs/product.md](docs/product.md)，確認變更在專案範圍內。

## 回報問題與提出需求

- 錯誤回報、navi 相容性問題、功能需求：使用 [Issue 表單](https://github.com/laplus-x/navi-vscode/issues/new/choose)。
- 使用問題：見 [SUPPORT.md](SUPPORT.md)。
- 安全漏洞：不要開公開 Issue，見 [SECURITY.md](SECURITY.md)。

功能需求不等於已核准的需求。範圍外的功能（例如取代 navi CLI、Language Server、MCP 工具）不會被接受。

## 開發環境

- Node.js（本機驗證版本：v26.13.0）
- [Bun](https://bun.sh)（存放庫的鎖定檔是 `bun.lock`）
- [`@antfu/ni`](https://github.com/antfu/ni)：使用 `ni`、`nr`、`nlx`，不要直接呼叫套件管理器
- VS Code 1.146 以上

```bash
ni
```

```bash
nr test
```

指令、F5 除錯與打包：[docs/development.md](docs/development.md)。
測試層級與規則：[docs/testing.md](docs/testing.md)。

## 修改 navi 相關行為

1. 先在 navi 原始碼中找到對應行為，記下版本與 commit。不要依推測。
2. 版本差異只寫在 `src/parser.ts` 的 `NAVI`。
3. 加入單元測試。
4. 更新 [docs/diagnostics.md](docs/diagnostics.md) 或 [docs/navi-compatibility.md](docs/navi-compatibility.md)。

流程：[docs/navi-compatibility.md](docs/navi-compatibility.md#新版本出現時的更新流程)。

## Pull Request

- 一個 PR 只做一件事。
- `nr test` 與 `nr package` 必須在本機通過，CI 也必須通過。
- 行為變更要同時更新對應的 `docs/` 文件與 [CHANGELOG.md](CHANGELOG.md) 的「未發行」段落。
- 新增或升級相依套件前，先在 Issue 中討論。
- 不要修改 `test/fixtures/navi-2.24.0/`。這些是 navi 原始檔案的未修改副本。
- 不要提交機密、私人 cheatsheet 或個人資料。

## 文件

- 專案文件使用繁體中文。
- 每項規格只寫在一個檔案；索引見 [docs/README.md](docs/README.md)。

## 授權

本專案依 [MIT License](LICENSE) 授權。提交貢獻即表示你同意該貢獻依同一個 MIT License 授權。
本專案沒有 CLA。例外：對 `src/parser.ts`（navi 的 Apache-2.0 衍生作品）的貢獻依 Apache-2.0 提交。`test/fixtures/navi-2.24.0/` 是 navi 的 Apache-2.0 檔案，見 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。
