import { defineConfig } from '@vscode/test-cli';

export default defineConfig({
  files: 'out/test/integration/**/*.test.js',
  // Pinned: the shell-highlighting test uses VS Code's internal `_workbench.captureSyntaxTokens`
  // command and its built-in shell grammar, both of which can change between releases.
  version: '1.148.0',
  workspaceFolder: './test/fixtures',
  mocha: { timeout: 20000 },
});
