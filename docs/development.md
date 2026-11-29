# 開發與發行流程

## 環境

- 套件管理：使用 `ni`、`nr`、`nlx`（[@antfu/ni](https://github.com/antfu/ni)）。存放庫的鎖定檔是 `bun.lock`。
- TypeScript：`typescript` 7（`package.json` 為 `^7.0.2`）。見 [ADR-0004](adr/0004-typescript-version.md)。
- VS Code 型別：`@types/vscode` `~1.146.0`，對應 `engines.vscode` `^1.146.0`。

## 常用指令

```bash
ni                    # 安裝相依套件
nr compile            # tsc 編譯到 out/
nr watch              # 持續編譯
nr test               # 編譯並執行全部測試
nr package            # 產生 navi-cheat-<version>.vsix
```

各測試指令見 [testing.md](testing.md)。

## 在 VS Code 中除錯

按 F5（`.vscode/launch.json` 的 `Run Extension`）：

1. 先執行預設建置工作 `watch`（`.vscode/tasks.json`）。
2. 開啟擴充套件開發視窗，工作區為 `test/fixtures/`。

## TypeScript 7 與 IntelliSense

TypeScript 7 用來建置。VS Code 的 IntelliSense 繼續使用 VS Code 內建的 TypeScript。
不要把 `typescript.tsdk` 指向 `node_modules/typescript/lib`：TypeScript 7 沒有 `tsserver.js`（已確認 `lib/` 只有 `tsc.js`）。

## 打包與安裝

```bash
nr package
code --install-extension navi-cheat-0.1.0.vsix
```

- `nr package` 執行 `vsce package --no-dependencies --allow-missing-repository`。`LICENSE`、`LICENSES/navi-Apache-2.0.txt` 與 `THIRD-PARTY-NOTICES.md` 會進入 `.vsix`（`src/parser.ts` 編譯後的 `out/parser.js` 是 navi 的 Apache-2.0 衍生作品，需附授權文字）。
- `vscode:prepublish` 會先編譯。
- `.vscodeignore` 排除原始碼、測試、`node_modules`、`resources/icon.svg` 等。
- `.vsix` 已列入 `.gitignore`，不進版本控制。

## 發行

- 不發佈到 VS Code Marketplace（`package.json` 的 `"private": true` 只防止 npm 發佈）。
- 版本號在 `package.json`（目前 `0.1.0`）。
- 變更記在 [../CHANGELOG.md](../CHANGELOG.md) 的「未發行」段落。
- 版本號規則、tag 與發行流程尚未決定。見 [known-issues.md](known-issues.md)。

## 打包注意事項

- `package.json` 沒有 `repository` 欄位，vsce 無法改寫相對連結。
  因此 `README.md` 與 `CHANGELOG.md` 中的連結必須使用絕對網址（`https://github.com/laplus-x/navi-vscode/blob/main/...`），否則 `nr package` 失敗。
- `.vscodeignore` 排除 `docs/`、`.github/`、`.husky/`、`.deja/`、`AGENTS.md`、`SUPPORT.md`、`SECURITY.md`、`commitlint.config.mjs`。見 [public-access.md](public-access.md)。

## CI

`.github/workflows/ci.yml` 在 push 到 `main`、pull request 與手動觸發時執行：

1. 安裝 Node 26、Bun 1.4.4、`@antfu/ni` 30.6.0（只裝在 runner 上）。
2. `ni --frozen`（等同 `bun install --frozen-lockfile`）。
3. `nr compile`、`nr test:unit`、`nr test:grammar`。
4. `xvfb-run -a nr test:integration`（Linux 需要虛擬顯示）。
5. `nr package --out "$RUNNER_TEMP/navi-cheat.vsix"`：只驗證能打包，不上傳也不發佈。

權限只有 `contents: read`。

## 支援新 navi 版本

流程見 [navi-compatibility.md](navi-compatibility.md#新版本出現時的更新流程)。

## 更新 navi 2.24.0 測試資料

指令見 [../test/fixtures/navi-2.24.0/README.md](../test/fixtures/navi-2.24.0/README.md)。需要把 [navi](https://github.com/denisidoro/navi) clone 到本存放庫旁的 `../navi`。
