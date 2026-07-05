const test = require('node:test');
const assert = require('node:assert/strict');
const { shouldIgnorePath } = require('../utils/projectRunner');

test('ignores common gitignored paths and node_modules', () => {
  assert.equal(shouldIgnorePath('node_modules/react/index.js', ['node_modules/', '.env']), true);
  assert.equal(shouldIgnorePath('dist/app.js', ['dist/']), true);
  assert.equal(shouldIgnorePath('.env.local', ['.env*']), true);
  assert.equal(shouldIgnorePath('src/App.jsx', ['dist/', '.env*']), false);
});

test('does not ignore regular source files', () => {
  assert.equal(shouldIgnorePath('src/main.jsx', ['dist/', '.env*']), false);
  assert.equal(shouldIgnorePath('README.md', ['dist/', '.env*']), false);
});
