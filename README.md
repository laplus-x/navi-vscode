# Navi Cheatsheets for VS Code (private)

Editor support for [navi](https://github.com/denisidoro/navi) `.cheat` and `.cheat.md` files.

- Syntax highlighting: tags, `@` dependencies, `;` comments, `#` descriptions, `$` variables with
  `---` options and `\` continuations, ``` fences, `<placeholders>` (also inside quotes), and shell
  highlighting for commands through VS Code's built-in shell grammar.
- Toggle Comment uses `;`, navi's comment. (`#` would turn the line into a description.)
- Folding for each `%` section and each fence.
- Diagnostics for things navi gets wrong without telling you.

Nothing in a cheatsheet is ever executed.

## Diagnostics

The rules mirror `src/parser.rs` in every navi release from **2.24.0** on: 2.24.0, 2.25.0-beta1 and
the unreleased main branch (commit `7cc5d42`). Where releases behave differently, a problem is
reported if any of them has it, and the message names the releases. The version table is `NAVI` in
`src/parser.ts`.

When a `$` line fails to parse, navi stops reading the rest of that file without any message (2.24.0
does not even log it). Those cases are errors here. Every problem is still reported, including the
ones after such an error, so that all of them can be fixed in one pass.

| Code | Severity | What navi does |
|---|---|---|
| `multibyte-prefix` | error | Non-ASCII character right after `#`, `%` or `@` (e.g. `#中文`): 2.24.0 and 2.25.0-beta1 crash and list nothing |
| `unclosed-quote` | error | Unclosed quote after `---`: rest of file ignored |
| `missing-value` | error | Option without value (options are read in pairs): rest of file ignored |
| `invalid-number` | error | `--column`, `--headers`, `--header-lines` not 0–255: rest of file ignored |
| `invalid-variable` | error | `$:` with no name: rest of file ignored |
| `missing-space` | warning | No space after `#`, `%` or `@`: 2.24.0 and 2.25.0-beta1 drop the next character (`#x` becomes an empty description) |
| `unknown-option` | warning | Unknown option and its value are ignored |
| `extra-separator` | warning | Text after a second `---` is ignored |
| `empty-variable-name` | warning | Variable cannot be used by any placeholder |
| `continuation-eof` | warning | `\` on the last variable line: variable dropped |
| `continuation-interrupted` | warning | Next command line is joined into the variable |
| `no-command` | warning | Description with no command is dropped |
| `no-description` | warning | Command without (or with empty) description is not listed |
| `duplicate-description` | warning | Same tags and description as an earlier command: 2.24.0 drops it; later releases drop only identical entries |
| `reused-description` | warning | Command is listed under an earlier description (2.24.0 drops it when the tags are the same) |

navi also drops duplicates across files read in the same run; only duplicates within one file are
reported.

Repository policy checks (provenance lines, secrets, search quality) stay in
`dotcheats/scripts/validate.sh`.

## Development

```bash
ni
nr compile
nr test:unit      # parser and diagnostics (node:test)
nr test:grammar   # TextMate assertions in test/grammar/
nr test:integration   # tests inside VS Code 1.148.0 (pinned in .vscode-test.mjs)
```

Press F5 to open a development window on `test/fixtures/` (it runs the `watch` build task first).

TypeScript 7 builds the extension. VS Code's IntelliSense keeps using its bundled TypeScript; don't
point `typescript.tsdk` at `node_modules/typescript/lib`, because TypeScript 7 has no `tsserver.js`.

When a new navi release appears, diff its `src/parser.rs`, `src/structures/item.rs` and
`src/commands/core/actor.rs` against the last supported tag, then update `NAVI` in `src/parser.ts`.
`test/fixtures/navi-2.24.0/` holds navi 2.24.0's own cheatsheets; the unit tests check that they
produce no errors.

## Install

```bash
nr package
code --install-extension navi-cheat-0.1.0.vsix
```

The package is private and is never published.
