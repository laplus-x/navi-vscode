import * as assert from 'node:assert/strict';
import * as path from 'node:path';
import * as vscode from 'vscode';

const FIXTURES = path.resolve(__dirname, '../../../test/fixtures');
const open = (name: string) => vscode.workspace.openTextDocument(path.join(FIXTURES, name));

async function diagnosticsFor(uri: vscode.Uri, expected: number): Promise<vscode.Diagnostic[]> {
  for (let i = 0; i < 50; i++) {
    const found = vscode.languages.getDiagnostics(uri);
    if (found.length >= expected) {
      return found;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  return vscode.languages.getDiagnostics(uri);
}

suite('navi-cheat extension', () => {
  test('.cheat files use the navi-cheat language', async () => {
    assert.equal((await open('valid.cheat')).languageId, 'navi-cheat');
  });

  test('.cheat.md files use navi-cheat, not markdown', async () => {
    assert.equal((await open('notes.cheat.md')).languageId, 'navi-cheat');
  });

  test('diagnostics are reported for invalid files', async () => {
    const doc = await open('invalid.cheat');
    const found = await diagnosticsFor(doc.uri, 2);
    assert.deepEqual(
      found.map((d) => [d.range.start.line, d.code, d.severity]),
      [
        [5, 'unknown-option', vscode.DiagnosticSeverity.Warning],
        [10, 'unclosed-quote', vscode.DiagnosticSeverity.Error],
      ],
    );
  });

  test('valid files have no diagnostics', async () => {
    const doc = await open('valid.cheat');
    await vscode.window.showTextDocument(doc);
    await new Promise((r) => setTimeout(r, 300));
    assert.deepEqual(vscode.languages.getDiagnostics(doc.uri), []);
  });

  test('% sections fold', async () => {
    const doc = await open('notes.cheat.md');
    const ranges = await vscode.commands.executeCommand<vscode.FoldingRange[]>(
      'vscode.executeFoldingRangeProvider', doc.uri);
    assert.deepEqual(ranges.map((r) => [r.start, r.end]).sort(), [[0, 7], [3, 5]]);
  });

  test('toggle line comment inserts ";", not "#"', async () => {
    const doc = await vscode.workspace.openTextDocument({ language: 'navi-cheat', content: 'echo hi\n' });
    const editor = await vscode.window.showTextDocument(doc);
    editor.selection = new vscode.Selection(0, 0, 0, 0);
    await vscode.commands.executeCommand('editor.action.commentLine');
    assert.equal(doc.lineAt(0).text, '; echo hi');
  });
});
