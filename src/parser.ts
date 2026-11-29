// Static analysis of navi cheatsheets. No VS Code imports, so it can be unit tested in plain Node.
//
// This file is a derivative work of navi (https://github.com/denisidoro/navi), src/parser.rs at
// v2.24.0, licensed under the Apache License, Version 2.0 (see LICENSES/navi-Apache-2.0.txt).
// Changes: rewritten from Rust to TypeScript, with diagnostics and source offsets added.
// Unlike the rest of this project (MIT), this file remains under Apache-2.0.
//
// The line loop mirrors `Parser::read_lines` (src/parser.rs) in every navi release from 2.24.0 on,
// including its quirks:
// - `#`, `%`, `@` and `;` lines are recognised even inside ``` fences; only `$` lines are not.
// - `%` does not reset the current description.
// - A `$` line that fails to parse makes navi stop reading the rest of the file, silently.
// Where releases differ (see NAVI), a problem is reported if any supported release has it, and the
// message names the releases. Every problem is reported, including those after an error that makes
// navi stop reading, so they can all be fixed at once.
// Nothing here executes anything from the cheatsheet.

// Supported navi releases and the behaviour that differs between them. "main" is navi's unreleased
// development branch (commit 7cc5d42); name its release here once it has one.
export const NAVI = {
  range: '>=2.24.0',
  // `without_prefix` takes `line[2..]` by bytes for '#', '%' and '@' lines: without a space it drops
  // the next character, and it panics when that character is not ASCII. Fixed on main (c844c37).
  bytePrefix: 'navi 2.24.0 and 2.25.0-beta1',
  // Duplicate entries are found by hashing tags and description; 2.25.0-beta1 added the command
  // to the hash (a72ce59), so only identical entries are dropped there.
  descriptionHash: 'navi 2.24.0',
  commandHash: '2.25.0-beta1 and later',
} as const;

export type Severity = 'error' | 'warning';

export interface Diagnostic {
  line: number;
  start: number;
  end: number;
  severity: Severity;
  code: string;
  message: string;
}

export interface Fold {
  start: number;
  end: number;
}

export interface Analysis {
  diagnostics: Diagnostic[];
  folds: Fold[];
}

export interface ShellWord {
  value: string;
  start: number;
  end: number;
}

export type SplitResult =
  | { ok: true; words: ShellWord[] }
  | { ok: false; offset: number };

// Port of `shellwords::split` 1.1.0 (the crate navi uses for `---` options), with offsets.
const SHELLWORDS = /\s*(?:([^\s\\'"]+)|'([^']*)'|"((?:[^"\\]|\\.)*)"|(\\.?)|(\S))(\s|$)?/gu;

export function splitShellWords(input: string): SplitResult {
  const words: ShellWord[] = [];
  let field = '';
  let fieldStart = -1;
  for (const m of input.matchAll(SHELLWORDS)) {
    const sep = m[6];
    // In Rust `(\s|\z)?` matches the empty end of input; in JS an optional group that matches
    // empty counts as not taking part, so the end of input is checked by hand.
    const separated = sep !== undefined || m.index + m[0].length === input.length;
    const leading = m[0].length - m[0].trimStart().length;
    const pieceStart = m.index + leading;
    const pieceEnd = m.index + m[0].length - (sep?.length ?? 0);
    if (m[5] !== undefined) {
      return { ok: false, offset: pieceStart };
    }
    if (fieldStart < 0) {
      fieldStart = pieceStart;
    }
    if (m[1] !== undefined) {
      field += m[1];
    } else if (m[2] !== undefined) {
      field += m[2];
    } else if (m[3] !== undefined) {
      field += m[3].replace(/\\([$`"\\\n])/g, '$1');
    } else if (m[4] !== undefined) {
      field += m[4].replace(/\\(.)/g, '$1');
    }
    if (separated) {
      words.push({ value: field, start: fieldStart, end: pieceEnd });
      field = '';
      fieldStart = -1;
    }
  }
  return { ok: true, words };
}

const BOOLEAN_FLAGS = new Set(['--multi', '--prevent-extra', '--expand']);
const NUMBER_FLAGS = new Set(['--headers', '--header-lines', '--column']);
const STRING_FLAGS = new Set([
  '--map',
  '--delimiter',
  '--query',
  '--filter',
  '--preview',
  '--preview-window',
  '--header',
  '--fzf-overrides',
]);

// Same as navi's VAR_LINE_REGEX `^\$\s*([^:]+):(.*)`, with the spaces captured for offsets.
const VAR_LINE = /^\$(\s*)([^:]+):(.*)/;
const STOPS = 'navi ignores the rest of this file from here.';
// Rust's `str::trim` and JS `trim` agree on what whitespace is, apart from exotic cases.
const LINE_SEPARATOR = ' \x15 ';

interface Piece {
  line: number;
  col: number;
  offset: number;
  length: number;
}

interface PendingVariable {
  text: string;
  pieces: Piece[];
  interrupted: boolean;
}

interface Description {
  line: number;
  text: string;
  section: number;
  used: boolean;
}

class Analyzer {
  readonly diagnostics: Diagnostic[] = [];
  readonly folds: Fold[] = [];

  private readonly lines: string[];
  private description: Description | undefined;
  private snippet = '';
  private snippetLine = -1;
  private section = 0;
  private sectionStart = -1;
  private fenceStart = -1;
  private insideFence = false;
  private pending: PendingVariable | undefined;
  private tags = '';
  // First command line listed for each duplicate-check key, one map per hashing scheme.
  private readonly byDescription = new Map<string, number>();
  private readonly byCommand = new Map<string, number>();

  constructor(text: string) {
    this.lines = text.split(/\r?\n/);
    // Like Rust's `BufRead::lines`, a final newline does not start another line.
    if (this.lines.length > 1 && this.lines[this.lines.length - 1] === '') {
      this.lines.pop();
    }
  }

  run(): void {
    this.lines.forEach((line, n) => this.readLine(line, n));
    const last = this.lines.length - 1;
    if (this.pending) {
      const first = this.pending.pieces[0];
      this.report(first.line, 0, this.lines[first.line].length, 'warning', 'continuation-eof',
        "Line continuation '\\' reaches the end of the file; navi drops this variable.");
    }
    this.writeCommand();
    this.checkUnusedDescription();
    this.closeSection(last);
    if (this.insideFence) {
      this.addFold(this.fenceStart, last);
    }
  }

  private readLine(line: string, n: number): void {
    if (line === '') {
      this.interruptPending(n);
      if (this.snippet !== '') {
        this.snippet += LINE_SEPARATOR;
      }
    } else if (line.startsWith('%')) {
      this.interruptPending(n);
      this.checkPrefix(line, n);
      this.writeCommand();
      this.snippet = '';
      this.tags = line.slice(1).trim();
      this.closeSection(n - 1);
      this.section++;
      this.sectionStart = n;
    } else if (line.startsWith('@')) {
      this.interruptPending(n);
      this.checkPrefix(line, n);
    } else if (line.startsWith(';')) {
      this.interruptPending(n);
    } else if (line.startsWith('#')) {
      this.interruptPending(n);
      this.checkPrefix(line, n);
      this.writeCommand();
      this.snippet = '';
      this.checkUnusedDescription();
      this.description = { line: n, text: line.slice(1).trim(), section: this.section, used: false };
    } else if (this.pending || (line.startsWith('$') && line.includes(':') && !this.insideFence)) {
      this.writeCommand();
      this.snippet = '';
      this.readVariableLine(line, n);
    } else if (line.startsWith('```')) {
      if (this.insideFence) {
        this.addFold(this.fenceStart, n);
      } else {
        this.fenceStart = n;
      }
      this.insideFence = !this.insideFence;
    } else {
      if (this.snippet === '') {
        this.snippetLine = n;
      } else {
        this.snippet += LINE_SEPARATOR;
      }
      this.snippet += line;
    }
  }

  private readVariableLine(line: string, n: number): void {
    const kept = line.replace(/\\+$/, '');
    const pending = this.pending ?? { text: '', pieces: [], interrupted: false };
    pending.pieces.push({ line: n, col: 0, offset: pending.text.length, length: kept.length });
    pending.text += kept;
    if (line.endsWith('\\')) {
      this.pending = pending;
      return;
    }
    this.pending = undefined;
    this.parseVariable(pending);
  }

  private interruptPending(n: number): void {
    if (this.pending && !this.pending.interrupted) {
      this.pending.interrupted = true;
      const first = this.pending.pieces[0];
      this.report(first.line, 0, this.lines[first.line].length, 'warning', 'continuation-interrupted',
        `Line continuation '\\' is interrupted by line ${n + 1}; navi appends the next command line to this variable instead.`);
    }
  }

  private parseVariable(v: PendingVariable): void {
    const m = VAR_LINE.exec(v.text);
    if (!m) {
      this.reportAt(v, 0, v.text.length, 'error', 'invalid-variable',
        `Variable line needs a name before ':'. ${STOPS}`);
      return;
    }
    const [, spaces, name, rest] = m;
    const restStart = 1 + spaces.length + name.length + 1;
    if (name.trim() === '') {
      this.reportAt(v, 0, restStart, 'warning', 'empty-variable-name',
        'Variable name is empty; no <placeholder> can use it.');
    }
    const parts = rest.split('---');
    if (parts.length < 2) {
      return;
    }
    const optsStart = restStart + parts[0].length + 3;
    if (parts.length > 2) {
      const extraStart = optsStart + parts[1].length;
      this.reportAt(v, extraStart, v.text.length, 'warning', 'extra-separator',
        "navi splits on every '---' and ignores the text after the second one.");
    }
    this.parseOptions(v, parts[1], optsStart);
  }

  private parseOptions(v: PendingVariable, text: string, base: number): void {
    const split = splitShellWords(text);
    if (!split.ok) {
      this.reportAt(v, base + split.offset, base + text.length, 'error', 'unclosed-quote',
        `Unclosed quote in options. ${STOPS}`);
      return;
    }
    const words = split.words.filter((w) => !BOOLEAN_FLAGS.has(w.value));
    for (let i = 0; i < words.length; i += 2) {
      const flag = words[i];
      const value = words[i + 1];
      if (!value) {
        const hint = NUMBER_FLAGS.has(flag.value) || STRING_FLAGS.has(flag.value)
          ? ''
          : ' It is not a known flag, so navi expects a value after it.';
        this.reportAt(v, base + flag.start, base + flag.end, 'error', 'missing-value',
          `Option '${flag.value}' has no value.${hint} ${STOPS}`);
        return;
      }
      if (NUMBER_FLAGS.has(flag.value)) {
        if (!/^\+?\d+$/.test(value.value) || Number(value.value) > 255) {
          // navi stops here, but the remaining options are still checked so all can be fixed.
          this.reportAt(v, base + value.start, base + value.end, 'error', 'invalid-number',
            `'${flag.value}' needs a whole number from 0 to 255. ${STOPS}`);
        }
      } else if (!STRING_FLAGS.has(flag.value)) {
        this.reportAt(v, base + flag.start, base + value.end, 'warning', 'unknown-option',
          `Unknown option '${flag.value}'; navi ignores it together with '${value.value}'.`);
      }
    }
  }

  private writeCommand(): void {
    if (this.snippet.trim() === '') {
      return;
    }
    const line = this.snippetLine;
    const range: [number, number] = [0, this.lines[line].length];
    const d = this.description;
    if (!d || d.text === '') {
      this.report(line, ...range, 'warning', 'no-description',
        "Command has no '#' description, or an empty one; navi does not list it.");
    } else {
      this.checkDuplicate(d, line, range);
    }
    if (d) {
      d.used = true;
    }
  }

  // navi skips an entry whose hash it has already seen, in any file read in the same run. Only
  // duplicates within this file can be found here.
  private checkDuplicate(d: Description, line: number, range: [number, number]): void {
    const reused = d.used || d.section !== this.section;
    const descriptionKey = `${this.tags}\n${d.text}`;
    const commandKey = `${descriptionKey}\n${this.snippet.trim()}`;
    const sameEntry = this.byCommand.get(commandKey);
    const sameDescription = this.byDescription.get(descriptionKey);
    if (sameEntry !== undefined) {
      this.report(line, ...range, 'warning', 'duplicate-description',
        `Same tags, description and command as line ${sameEntry + 1}; navi does not list it again.`);
    } else if (sameDescription !== undefined && reused) {
      this.report(line, ...range, 'warning', 'reused-description',
        `Command has no '#' description of its own. ${NAVI.descriptionHash} drops it (same tags and description as line ${sameDescription + 1}); ${NAVI.commandHash} list it as "${d.text}" from line ${d.line + 1}.`);
    } else if (sameDescription !== undefined) {
      this.report(line, ...range, 'warning', 'duplicate-description',
        `Same tags and description as line ${sameDescription + 1}. ${NAVI.descriptionHash} drops this command; ${NAVI.commandHash} list both.`);
    } else if (reused) {
      this.report(line, ...range, 'warning', 'reused-description',
        `Command has no '#' description of its own; navi lists it as "${d.text}" from line ${d.line + 1}.`);
    }
    if (sameDescription === undefined) {
      this.byDescription.set(descriptionKey, line);
    }
    if (sameEntry === undefined) {
      this.byCommand.set(commandKey, line);
    }
  }

  // '#', '%' and '@' lines go through navi's `without_prefix`, which in some releases cuts the
  // line at byte 2 instead of after the prefix character.
  private checkPrefix(line: string, n: number): void {
    const prefix = line[0];
    const next = line.codePointAt(1);
    if (next === undefined) {
      return;
    }
    if (next > 0x7f) {
      const char = String.fromCodePoint(next);
      const shown = /\s/u.test(char) ? `U+${next.toString(16).toUpperCase().padStart(4, '0')}` : `'${char}'`;
      this.report(n, 0, 1 + char.length, 'error', 'multibyte-prefix',
        `${NAVI.bytePrefix} crash on this line, so navi lists nothing at all: the character after '${prefix}' (${shown}) is not ASCII. Put a space after '${prefix}'.`);
      return;
    }
    const cut = line.slice(2).trim();
    if (cut === line.slice(1).trim()) {
      return;
    }
    const effect = prefix === '#'
      ? (cut === '' ? 'leave this description empty, so its command is not listed' : `read this description as "${cut}"`)
      : prefix === '%' ? `read these tags as "${cut}"` : `read this dependency as "${cut}"`;
    this.report(n, 0, 2, 'warning', 'missing-space',
      `${NAVI.bytePrefix} drop the character after '${prefix}' and ${effect}. Put a space after '${prefix}'.`);
  }

  private checkUnusedDescription(): void {
    const d = this.description;
    if (d && !d.used && d.text !== '') {
      this.report(d.line, 0, this.lines[d.line].length, 'warning', 'no-command',
        'Description has no command after it; navi drops it.');
    }
  }

  private closeSection(end: number): void {
    if (this.sectionStart < 0) {
      return;
    }
    let last = end;
    while (last > this.sectionStart && this.lines[last].trim() === '') {
      last--;
    }
    this.addFold(this.sectionStart, last);
  }

  private addFold(start: number, end: number): void {
    if (end > start) {
      this.folds.push({ start, end });
    }
  }

  // Maps offsets in a (possibly multi-line) variable definition back to its source lines.
  private reportAt(v: PendingVariable, from: number, to: number, severity: Severity, code: string, message: string): void {
    const locate = (offset: number) => {
      const piece = v.pieces.find((p) => offset < p.offset + p.length) ?? v.pieces[v.pieces.length - 1];
      return { line: piece.line, col: Math.min(offset - piece.offset, piece.length) };
    };
    const a = locate(from);
    const b = locate(Math.max(from, to - 1));
    const end = b.line === a.line ? Math.max(b.col + 1, a.col + 1) : v.pieces.find((p) => p.line === a.line)!.length;
    this.report(a.line, a.col, Math.min(end, this.lines[a.line].length), severity, code, message);
  }

  private report(line: number, start: number, end: number, severity: Severity, code: string, message: string): void {
    this.diagnostics.push({ line, start, end, severity, code, message });
  }
}

export function analyze(text: string): Analysis {
  const analyzer = new Analyzer(text);
  analyzer.run();
  return { diagnostics: analyzer.diagnostics, folds: analyzer.folds };
}
