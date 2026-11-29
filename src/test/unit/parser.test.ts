import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { analyze, splitShellWords } from '../../parser';

const ROOT = resolve(__dirname, '../../..');
const fixture = (name: string) => readFileSync(join(ROOT, 'test/fixtures', name), 'utf8');

const codes = (text: string) => analyze(text).diagnostics.map((d) => `${d.line}:${d.code}`);
const only = (text: string) => {
  const { diagnostics } = analyze(text);
  assert.equal(diagnostics.length, 1, JSON.stringify(diagnostics));
  return diagnostics[0];
};

describe('splitShellWords (port of shellwords 1.1.0)', () => {
  const words = (s: string) => {
    const r = splitShellWords(s);
    assert.ok(r.ok);
    return r.words.map((w) => w.value);
  };
  const fails = (s: string) => {
    const r = splitShellWords(s);
    assert.ok(!r.ok);
    return r.offset;
  };

  test('crate test cases', () => {
    assert.deepEqual(words('a b c d'), ['a', 'b', 'c', 'd']);
    assert.deepEqual(words('a "b b" a'), ['a', 'b b', 'a']);
    assert.deepEqual(words('a "\\"b\\" c" d'), ['a', '"b" c', 'd']);
    assert.deepEqual(words('a "\'b\' c" d'), ['a', "'b' c", 'd']);
    assert.deepEqual(words('a b\\ c d'), ['a', 'b c', 'd']);
    assert.deepEqual(words('a b c d '), ['a', 'b', 'c', 'd']);
    fails('a "b c d e');
    fails("a 'b c d e");
    fails('one \'"""');
  });

  test('adjacent pieces join into one word', () => {
    assert.deepEqual(words(`a"b c"'d'`), ['ab cd']);
  });

  test('offsets point at the source text', () => {
    const r = splitShellWords(' --column  3');
    assert.ok(r.ok);
    assert.deepEqual(r.words.map((w) => [w.start, w.end]), [[1, 9], [11, 12]]);
    assert.equal(fails('--map "x'), 6);
  });
});

describe('analyze: valid input', () => {
  test('fixture valid.cheat has no diagnostics', () => {
    assert.deepEqual(analyze(fixture('valid.cheat')).diagnostics, []);
  });

  test('fixture notes.cheat.md has no diagnostics', () => {
    assert.deepEqual(analyze(fixture('notes.cheat.md')).diagnostics, []);
  });

  test('CRLF line endings', () => {
    assert.deepEqual(codes('% t\r\n# d\r\necho <x>\r\n$ x: ls --- --column 1\r\n'), []);
  });

  test('a cheat without a % line is valid', () => {
    assert.deepEqual(codes('# d\necho hi\n'), []);
  });

  test('number options accept 0, a plus sign and leading zeros', () => {
    assert.deepEqual(codes('# d\nx\n$ a: ls --- --column +3 --headers 007 --header-lines 0\n'), []);
  });
});

describe('analyze: errors that stop navi reading the file', () => {
  test('unclosed quote in options', () => {
    const d = only('# d\nx\n$ a: ls --- --map "grep\n');
    assert.equal(d.code, 'unclosed-quote');
    assert.equal(d.severity, 'error');
    assert.deepEqual([d.line, d.start], [2, 18]);
  });

  test('option without value', () => {
    const d = only('# d\nx\n$ a: ls --- --multi --column\n');
    assert.equal(d.code, 'missing-value');
    assert.deepEqual([d.line, d.start, d.end], [2, 20, 28]);
  });

  test('misspelled boolean flag explains why a value is expected', () => {
    const d = only('# d\nx\n$ a: ls --- --mulit\n');
    assert.equal(d.code, 'missing-value');
    assert.match(d.message, /not a known flag/);
  });

  test('non-u8 numbers', () => {
    for (const value of ['abc', '256', '-1', '3.5']) {
      assert.equal(only(`# d\nx\n$ a: ls --- --column ${value}\n`).code, 'invalid-number', value);
    }
  });

  test('$ line with ":" but no name', () => {
    assert.equal(only('# d\nx\n$: ls\n').code, 'invalid-variable');
  });
});

describe('analyze: warnings for things navi silently ignores', () => {
  test('unknown option', () => {
    const d = only('# d\nx\n$ a: ls --- --colum 3\n');
    assert.equal(d.code, 'unknown-option');
    assert.equal(d.severity, 'warning');
    assert.deepEqual([d.start, d.end], [12, 21]);
  });

  test('text after a second ---', () => {
    assert.equal(only('# d\nx\n$ a: ls --- --multi --- junk\n').code, 'extra-separator');
  });

  test('empty variable name', () => {
    assert.equal(only('# d\nx\n$ : ls\n').code, 'empty-variable-name');
  });

  test('description without command', () => {
    assert.deepEqual(codes('% t\n# lonely\n\n# d\necho\n'), ['1:no-command']);
    assert.deepEqual(codes('% t\n# lonely\n$ a: ls\n'), ['1:no-command']);
  });

  test('command without description', () => {
    assert.deepEqual(codes('% t\necho hi\n'), ['1:no-description']);
  });

  test('command reusing a description from the previous section', () => {
    assert.deepEqual(codes('% a\n# d\necho 1\n% b\necho 2\n'), ['4:reused-description']);
  });

  test('command after a $ line reuses the description', () => {
    assert.deepEqual(codes('# d\necho 1\n$ a: ls\necho 2\n'), ['3:reused-description']);
  });

  test('continuation reaching end of file', () => {
    assert.deepEqual(codes('# d\nx <a>\n$ a: ls \\'), ['2:continuation-eof']);
  });

  test('continuation interrupted by a blank line', () => {
    assert.deepEqual(codes('# d\nx <a>\n$ a: ls \\\n\n--- --multi\n'), ['2:continuation-interrupted']);
  });
});

describe('analyze: navi parser quirks', () => {
  test('$ lines inside a fence are commands, not variables', () => {
    assert.deepEqual(codes('# d\n```\n$ a: ls --- --map "x\n```\n'), []);
  });

  test('# inside a fence is still a description', () => {
    assert.deepEqual(codes('# d\n```\n# not a shell comment\necho\n```\n'), ['0:no-command']);
  });

  test('indented markers are command lines', () => {
    assert.deepEqual(codes('# d\n  # still a command\n  $ a: ls --- --colum\n'), []);
  });

  test('error position on the second line of a continued variable', () => {
    const d = only('# d\nx\n$ a: ls \\\n  --- --column x\n');
    assert.deepEqual([d.code, d.line, d.start, d.end], ['invalid-number', 3, 15, 16]);
  });
});

describe('analyze: folding', () => {
  test('sections fold to the last non-blank line before the next %', () => {
    const text = '% a\n# d\necho\n\n\n% b\n# e\necho\n\n';
    assert.deepEqual(analyze(text).folds, [{ start: 0, end: 2 }, { start: 5, end: 7 }]);
  });

  test('fences fold', () => {
    assert.deepEqual(analyze(fixture('notes.cheat.md')).folds, [{ start: 3, end: 5 }, { start: 0, end: 7 }]);
  });

  test('single-line sections do not fold', () => {
    assert.deepEqual(analyze('% a\n% b\n').folds, []);
  });
});

describe('grammar', () => {
  // vscode-textmate follows `patterns`, not `captures`, when deciding which grammars to load.
  test('source.shell is reachable through top-level patterns', () => {
    const grammar = JSON.parse(readFileSync(join(ROOT, 'syntaxes/navi-cheat.tmLanguage.json'), 'utf8'));
    const reachable = grammar.patterns
      .map((p: { include: string }) => grammar.repository[p.include.slice(1)])
      .some((rule: { patterns?: { include: string }[] }) => rule.patterns?.some((p) => p.include === 'source.shell'));
    assert.ok(reachable);
  });
});

describe('analyze: navi version range (>=2.24.0)', () => {
  test('non-ASCII right after #, % or @ crashes 2.24.0 and 2.25.0-beta1', () => {
    const inputs = ['#中文描述\necho\n', '%中文\n# d\necho\n', '# d\necho\n@é\n', '# nbsp\necho\n', '#　全形\necho\n'];
    for (const text of inputs) {
      const d = only(text);
      assert.equal(d.code, 'multibyte-prefix', text);
      assert.equal(d.severity, 'error');
    }
    assert.match(only('# x\necho\n').message, /U\+00A0/);
    assert.deepEqual(only('#中文\necho\n').end, 2);
  });

  test('a space after the prefix avoids the crash', () => {
    assert.deepEqual(codes('% 中文\n# 中文描述\necho x\n@ 中文\n'), []);
  });

  test('a missing space drops a character in 2.24.0 and 2.25.0-beta1', () => {
    const description = only('#nospace\necho\n');
    assert.equal(description.code, 'missing-space');
    assert.match(description.message, /"ospace"/);
    assert.deepEqual([description.start, description.end], [0, 2]);
    assert.match(only('#x\necho\n').message, /not listed/);
    assert.match(only('%git\n# d\necho\n').message, /tags as "it"/);
    assert.match(only('# d\necho\n@git\n').message, /dependency as "it"/);
  });

  test('tabs and repeated spaces after the prefix are fine', () => {
    assert.deepEqual(codes('%\tt\n#  d\necho\n#\n'), []);
  });

  test('same tags and description: 2.24.0 drops the second command', () => {
    const d = only('% t\n# d\necho 1\n# d\necho 2\n');
    assert.equal(d.code, 'duplicate-description');
    assert.equal(d.line, 4);
    assert.match(d.message, /navi 2\.24\.0 drops this command; 2\.25\.0-beta1 and later list both/);
  });

  test('identical entries are dropped by every release', () => {
    assert.match(only('% t\n# d\necho 1\n# d\necho 1\n').message, /does not list it again/);
  });

  test('the same description under other tags is not a duplicate', () => {
    assert.deepEqual(codes('% a\n# d\necho 1\n% b\n# d\necho 1\n'), []);
  });

  test('a reused description under the same tags is dropped by 2.24.0', () => {
    const d = only('% t\n# d\necho 1\n$ a: ls\necho 2\n');
    assert.equal(d.code, 'reused-description');
    assert.match(d.message, /navi 2\.24\.0 drops it/);
  });
});

describe('analyze: every problem is reported', () => {
  test('options after an invalid number are still checked', () => {
    assert.deepEqual(codes('# d\nx\n$ a: ls --- --column z --headers 999 --bogus 1\n'),
      ['2:invalid-number', '2:invalid-number', '2:unknown-option']);
  });

  test('lines after an error that stops navi are still checked', () => {
    assert.deepEqual(codes('# d\nx\n$ a: ls --- --column z\n$ b: ls --- --colum 1\necho y\n'),
      ['2:invalid-number', '3:unknown-option', '4:reused-description']);
  });
});

// Unmodified copies of navi 2.24.0's own cheatsheets; navi reads all of them without stopping.
describe('analyze: navi 2.24.0 cheatsheets have no errors', () => {
  const dir = join(ROOT, 'test/fixtures/navi-2.24.0');
  const files = readdirSync(dir).filter((f) => f.endsWith('.cheat'));

  test('all files', () => {
    assert.ok(files.length >= 6);
    for (const f of files) {
      const errors = analyze(readFileSync(join(dir, f), 'utf8')).diagnostics.filter((d) => d.severity === 'error');
      assert.deepEqual(errors, [], f);
    }
  });
});
