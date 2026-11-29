# 第三方聲明

本專案的原創部分依 [MIT License](LICENSE) 授權。下列第三方內容不屬於 MIT 授權範圍，各自保有原授權。

## navi

- 來源：<https://github.com/denisidoro/navi>，版本 v2.24.0
- 授權：Apache-2.0
- navi 的授權文字附在 [`LICENSES/navi-Apache-2.0.txt`](LICENSES/navi-Apache-2.0.txt)（會進入 `.vsix`），與 [`test/fixtures/navi-2.24.0/LICENSE`](test/fixtures/navi-2.24.0/LICENSE) 內容相同。navi 在該版本沒有 `NOTICE` 檔。
- navi 的 `LICENSE` 只有 Apache-2.0 標準文字，附錄的 `Copyright [yyyy] [name of copyright owner]` 沒有填寫，所以沒有可保留的 navi 版權行。navi 的 `Cargo.toml` 列出作者 Denis Isidoro 與 Alexis Opolka。

### 包含的內容

- `test/fixtures/navi-2.24.0/`：navi 的 `.cheat` 檔案與說明，未修改的副本（僅依路徑重新命名）。只用於測試，不在 `.vsix` 內。
- `src/parser.ts`（含編譯後的 `out/parser.js`）：維護者判定為 navi 2.24.0 `src/parser.rs` 的衍生作品，**此檔依 Apache-2.0 授權，不屬於 MIT 授權範圍**。
  它把 Rust 解析器的行為改寫為 TypeScript 並加入診斷與位置資訊，包含與 navi `VAR_LINE_REGEX` 相同的正規表示式 `VAR_LINE`。
- `syntaxes/navi-cheat.tmLanguage.json`：依 navi 的行分類行為撰寫。維護者只判定 `src/parser.ts` 為衍生作品，此檔仍視為本專案原創（MIT）。
- Apache-2.0 §4(b) 要求修改過的檔案附明顯的修改聲明。`src/parser.ts` 檔頭已註明 navi 來源、Apache-2.0、修改內容與授權例外。

本專案與 navi 作者無關。

## shellwords（Rust crate）

- 版本：1.1.0
- 用途：`src/parser.ts` 的 `splitShellWords` 移植自此 crate 的演算法。
- 來源：<https://github.com/jimmycuadra/rust-shellwords>
- 授權：MIT（crates.io 的 1.1.0 中繼資料與該存放庫 `LICENSE` 皆標示 MIT）
- 版權聲明：Copyright (c) 2017 Jimmy Cuadra
- 本專案沒有複製其 Rust 原始碼，只移植演算法。為保守起見，仍保留此聲明。

## 開發相依套件

`devDependencies` 只用於開發與測試。`.vsix` 以 `--no-dependencies` 打包，不包含任何相依套件，本專案也沒有 runtime dependencies。
本機已安裝的相依套件，其 `package.json` 標示的授權為 MIT、ISC、BSD-3-Clause、Apache-2.0、BlueOak-1.0.0、Python-2.0 等；尚未對完整 `bun.lock` 做逐一掃描。
