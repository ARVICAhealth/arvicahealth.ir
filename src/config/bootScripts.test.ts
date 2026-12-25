import test from 'node:test';
import assert from 'node:assert/strict';
import { readBootScripts } from './bootScripts';

const entry = '<script type="module" crossorigin src="/assets/index-Abc_123.js"></script>';
const inline = '<script>  const a = 1;\n</script><SCRIPT>const b = 2;</ScRiPt>';
test('CSP build extracts both inline scripts case-insensitively without changing their bytes', () => {
  assert.deepEqual(readBootScripts(inline + entry), ['  const a = 1;\n', 'const b = 2;']);
});
test('unknown, attributed, malformed, and extra scripts fail closed in the generated template', () => {
  assert.throws(() => readBootScripts(inline + entry + '<SCRIPT>extra</SCRIPT>'), /Unexpected/);
  assert.throws(() => readBootScripts(inline.replace('<script>', '<script defer>') + entry), /Unexpected/);
  assert.throws(() => readBootScripts(inline.replace('</script>', '</script invalid>') + entry), /Unexpected/);
  assert.throws(() => readBootScripts(inline + entry.replace('/assets/', 'https://other.example/')), /Unexpected/);
});
