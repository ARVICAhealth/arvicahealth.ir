import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

// Build artifact budget: gzipped JS and CSS that a cold direct route needs.
// Images/fonts and real mobile loading timings are measured separately. Do
// not interpret this as an actual CDN transfer or field Core Web Vitals.
const dist = resolve(process.argv[2] ?? 'dist');
const manifest = JSON.parse(await readFile(resolve(dist, '.vite/manifest.json'), 'utf8'));
const entry = Object.keys(manifest).find(key => manifest[key].isEntry && key === 'index.html');
assert.ok(entry, 'missing production entry');
const budgetsKiB = {
  shell: 135,
  'src/pages/HomePage.tsx': 165,
  'src/components/ProductsPage.tsx': 155,
  'src/components/SolutionsPage.tsx': 145,
  'src/components/AboutPage.tsx': 140,
  'src/components/ContactPage.tsx': 140,
  'src/components/LegalPage.tsx': 140,
  'src/components/NotFoundPage.tsx': 140,
};
function filesFor(keys) {
  const seen = new Set(), files = new Set();
  function visit(key) {
    if (seen.has(key)) return;
    seen.add(key);
    const chunk = manifest[key];
    assert.ok(chunk, `missing manifest chunk ${key}`);
    if (/\.(?:js|css)$/.test(chunk.file)) files.add(chunk.file);
    for (const css of chunk.css ?? []) files.add(css);
    for (const dep of chunk.imports ?? []) visit(dep);
  }
  keys.forEach(visit);
  return [...files];
}
async function size(files) {
  let bytes = 0;
  for (const file of files) bytes += gzipSync(await readFile(resolve(dist, file)), { level: 9 }).length;
  return bytes;
}
// A direct inner page must not pull in the homepage; closed dialogs must
// remain separate rather than being accidentally included by the shell.
const shell = filesFor([entry]);
assert.ok(!shell.some(file => /(?:HomePage|DemoModal|ProductDetailModal)-/.test(file)), 'eager page or closed dialog leaked into shell');
for (const [route, limit] of Object.entries(budgetsKiB)) {
  const files = route === 'shell' ? shell : filesFor([entry, route]);
  if (route !== 'src/pages/HomePage.tsx') {
    assert.ok(!files.some(file => /HomePage-/.test(file)), `homepage chunk leaked into ${route}`);
  }
  assert.ok(!files.some(file => /(?:DemoModal|ProductDetailModal)-/.test(file)), `closed dialog leaked into ${route}`);
  const bytes = await size(files);
  console.log(`PASS ${route}: ${(bytes / 1024).toFixed(1)} KiB gzip JS+CSS (budget ${limit} KiB)`);
  assert.ok(bytes <= limit * 1024, `performance budget exceeded on ${route}: ${bytes} > ${limit * 1024}`);
}
