import * as vscode from 'vscode';
import { analyze, Diagnostic } from './parser';

const LANGUAGE = 'navi-cheat';

function toVsDiagnostic(d: Diagnostic): vscode.Diagnostic {
  const range = new vscode.Range(d.line, d.start, d.line, Math.max(d.end, d.start + 1));
  const severity = d.severity === 'error' ? vscode.DiagnosticSeverity.Error : vscode.DiagnosticSeverity.Warning;
  const diagnostic = new vscode.Diagnostic(range, d.message, severity);
  diagnostic.source = 'navi';
  diagnostic.code = d.code;
  return diagnostic;
}

export function activate(context: vscode.ExtensionContext): void {
  const collection = vscode.languages.createDiagnosticCollection(LANGUAGE);

  const refresh = (doc: vscode.TextDocument) => {
    if (doc.languageId === LANGUAGE) {
      collection.set(doc.uri, analyze(doc.getText()).diagnostics.map(toVsDiagnostic));
    }
  };

  vscode.workspace.textDocuments.forEach(refresh);

  context.subscriptions.push(
    collection,
    vscode.workspace.onDidOpenTextDocument(refresh),
    vscode.workspace.onDidChangeTextDocument((e) => refresh(e.document)),
    vscode.workspace.onDidCloseTextDocument((doc) => collection.delete(doc.uri)),
    vscode.languages.registerFoldingRangeProvider(LANGUAGE, {
      provideFoldingRanges(doc) {
        return analyze(doc.getText()).folds.map((f) => new vscode.FoldingRange(f.start, f.end));
      },
    }),
  );
}

export function deactivate(): void {}
