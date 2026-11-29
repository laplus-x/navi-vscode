# navi 2.24.0 cheatsheets

Unmodified copies of every `.cheat` file in [navi](https://github.com/denisidoro/navi) at tag
`v2.24.0`, renamed by path (`tests/cheats/ssh.cheat` → `tests_cheats_ssh.cheat`). Licensed under
Apache-2.0 (see `LICENSE`).

navi 2.24.0 reads all of them without stopping, so the parser must report no errors for them.

Regenerate:

```bash
for f in docs/cheat_example.cheat docs/navi.cheat tests/cheats/more_cases.cheat tests/cheats/ssh.cheat tests/no_prompt_cheats/cases.cheat tests/no_prompt_cheats/one.cheat; do git -C ../navi show "v2.24.0:$f" > "test/fixtures/navi-2.24.0/$(echo $f | tr / _)"; done
```
