# 公開存取準備

本文件記錄把 GitHub 存放庫 `laplus-x/navi-vscode` 改為公開前的檢查結果、風險與需要手動設定的項目。
發佈到 VS Code Marketplace 不在範圍內。

## 目前狀態（2026-11-29 查證）

- GitHub 存放庫為 **Private**，尚未推送任何分支。
- 已啟用 Issues；沒有授權、沒有安全政策設定。
- 標籤只有 GitHub 預設標籤。

## 準備清單

| 項目 | 狀態 | 說明 |
|---|---|---|
| README、AGENTS.md、docs/ | 完成 | 範圍、安裝、使用、限制 |
| CHANGELOG.md | 完成 | 只有「未發行」段落 |
| CONTRIBUTING.md、SUPPORT.md、SECURITY.md | 完成 | |
| Issue 表單、PR 範本 | 完成 | `.github/ISSUE_TEMPLATE/`、`.github/pull_request_template.md` |
| CI | 完成，未在 GitHub 執行 | `.github/workflows/ci.yml`；步驟已在本機執行 |
| 授權 | 已選定 MIT；第三方項目待查證 | 見下方 |
| 圖示 | **需核准** | 見下方 |
| Git 歷史中的個人資料 | **需核准** | 見下方 |
| `.vscodeignore` | 未完成，需核准 | 見下方 |
| 標籤、分支保護、安全設定 | 需手動設定 | 見下方 |

## 阻擋項目與需要核准的風險

### 1. 授權

- 已選定 MIT。`LICENSE` 的版權持有人為 Margo Chen，年份 2026，由維護者提供；維護者確認這份程式沒有雇主的所有權問題。
- `package.json`：`"license": "MIT"`、`"private": true`。
- `private: true` 只影響 npm 發佈，不影響 GitHub 公開；是否保留需決定。
- 維護者判定 `src/parser.ts` 是 navi 的 Apache-2.0 衍生作品，該檔維持 Apache-2.0，不以 MIT 重新授權。見 [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md)。
- `nr package` 已移除 `--skip-license`，`.vsix` 會附 `LICENSE`、`LICENSES/navi-Apache-2.0.txt` 與 `THIRD-PARTY-NOTICES.md`。尚未重新打包驗證。

### 2. 圖示的智慧財產權（需核准）

- `resources/icon.svg`、`resources/icon.png` 由 AI 依「《薩爾達傳說：時之笛》的妖精 Navi」為靈感產生，是原創繪圖，沒有複製既有素材。
- 名稱與造型都容易聯想到任天堂的角色。公開前建議由維護者判斷是否更換或調整。

### 3. Git 歷史中的作者 email（需核准）

- 所有 commit 的作者與提交者 email 是公司網域地址。公開後任何人都能看到。
- 依規定不改寫 Git 歷史。可選做法：
  - 接受公開。
  - 維護者自行改寫歷史（`git filter-repo` 等）後再推送；必須在推送到公開存放庫之前完成。
  - 之後的 commit 改用 GitHub 的 `noreply` email。

### 4. `.vscodeignore` 打包多餘檔案（需核准）

本機打包的 `.vsix` 包含 `docs/`、`.github/`、`AGENTS.md`、`SUPPORT.md`、`SECURITY.md`，
以及未納入版本控制的本機檔案 `.deja/live_rules.jsonl`。
`.vscodeignore` 屬於打包設定，本次未修改。建議加入：

```text
docs/**
.github/**
.deja/**
AGENTS.md
SUPPORT.md
SECURITY.md
```

`.deja/` 也建議加入 `.gitignore`，避免誤提交。

### 5. 其他

- 本專案與 navi 原作者無關。README 已註明。
- `package.json` 沒有 `repository` 欄位；README 與 CHANGELOG 因此使用絕對網址。加入 `repository` 需核准。

## 第三方內容與授權

| 內容 | 授權 | 狀態 |
|---|---|---|
| `test/fixtures/navi-2.24.0/*.cheat` | Apache-2.0（navi） | 未修改副本，附 `LICENSE`。navi 沒有 `NOTICE` 檔 |
| `src/parser.ts` 的 `splitShellWords` | 移植自 Rust crate `shellwords` 1.1.0 的演算法 | 該 crate 為 MIT（Jimmy Cuadra），已在 notices 保留版權聲明（見 [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md)） |
| `src/parser.ts` 的 `VAR_LINE` | 與 navi `VAR_LINE_REGEX` 相同的正規表示式 | Apache-2.0 來源，已在 [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) 標示 |
| devDependencies | MIT、ISC、Apache-2.0、BSD-3-Clause、BlueOak-1.0.0、Python-2.0 等 | 只用於開發；`.vsix` 以 `--no-dependencies` 打包，不含相依套件 |

## 機密與個人資料檢查

2026-11-29 以 `git grep` 掃描所有 commit：

- 沒有發現密碼、API key、token、私鑰。
- 追蹤的檔案中沒有 `/Users/...` 等本機絕對路徑。
- 文件中提到的私人 cheatsheet 存放庫已改為一般描述。
- `test/fixtures/navi-2.24.0/tests_cheats_ssh.cheat` 只有 placeholder（`<user>@<server>`），來自 navi 上游。

## 需要手動設定的 GitHub 項目

以下設定需要存放庫管理權限。本次**沒有**變更任何 GitHub 設定。

### 標籤

Issue 表單使用 `bug`、`enhancement`（預設已有）與 `compatibility`、`triage`（需新增）。
標籤不存在時，GitHub 不會套用。

```bash
gh label create compatibility -R laplus-x/navi-vscode --color 1d76db --description "navi 版本相容性"
```

```bash
gh label create triage -R laplus-x/navi-vscode --color ededed --description "待分類"
```

### 分支保護（`main`）

Settings → Branches（或 Rules → Rulesets）：

- 合併前需要 pull request。
- 需要狀態檢查 `CI / test` 通過（CI 至少執行一次後才能選）。
- 禁止 force push 與刪除分支。

### 安全

Settings → Code security：

- 啟用 **Private vulnerability reporting**（`SECURITY.md` 依賴此功能）。
- 啟用 **Dependabot alerts**。是否啟用 Dependabot version updates 需決定（會自動開 PR 升級相依套件）。
- 公開後啟用 **Secret scanning** 與 **Push protection**。

### Actions

Settings → Actions → General：

- Workflow permissions 設為 **Read repository contents**。
- 外部貢獻者的 workflow 需要核准後才執行。

### 公開

以上項目處理完成並經維護者核准後，才由維護者在 Settings → General → Danger Zone 改為 Public。
