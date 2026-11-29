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

The rules mirror `src/parser.rs` in navi 2.24.0. When a `$` line fails to parse, navi stops reading
the rest of that file, and only logs the error at debug level. Those cases are errors here.

| Code | Severity | What navi does |
|---|---|---|
| `unclosed-quote` | error | Unclosed quote after `---`: rest of file ignored |
| `missing-value` | error | Option without value (options are read in pairs): rest of file ignored |
| `invalid-number` | error | `--column`, `--headers`, `--header-lines` not 0–255: rest of file ignored |
| `invalid-variable` | error | `$:` with no name: rest of file ignored |
| `unknown-option` | warning | Unknown option and its value are ignored |
| `extra-separator` | warning | Text after a second `---` is ignored |
| `empty-variable-name` | warning | Variable cannot be used by any placeholder |
| `continuation-eof` | warning | `\` on the last variable line: variable dropped |
| `continuation-interrupted` | warning | Next command line is joined into the variable |
| `no-command` | warning | Description with no command is dropped |
| `no-description` | warning | Command without (or with empty) description is not listed |
| `reused-description` | warning | Command is listed under an earlier description |

Repository policy checks (provenance lines, secrets, search quality) stay in
`dotcheats/scripts/validate.sh`.

## Development

```bash
ni
nr compile
nr test:unit      # parser and diagnostics (node:test)
nr test:grammar   # TextMate assertions in test/grammar/
nr test:e2e       # smoke test in a downloaded VS Code
```

Press F5 to open a development window on `test/fixtures/`.

When navi is upgraded, compare `src/parser.rs` with `src/parser.ts`. The unit tests also check
that the cheatsheets in `../navi/tests` and `../dotcheats/cheats` produce no errors.

## Install

```bash
nr package
code --install-extension navi-cheat-0.1.0.vsix
```

The package is private and is never published.
