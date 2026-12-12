import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const html = await readFile(resolve(root, "index.html"), "utf8");
const css = await readFile(resolve(root, "src/styles.css"), "utf8");
const js = await readFile(resolve(root, "src/app.js"), "utf8");
const ambient = await readFile(resolve(root, "src/ambient-scientific-background.js"), "utf8");

assert.match(html, /<html lang="fa" dir="rtl">/);
assert.match(html, /سلامت هوشمند آرویکا/);
assert.match(html, /class="theme-toggle"[^>]*aria-pressed="false"/);
assert.match(html, /<main id="main">/);
assert.match(html, /fetchpriority="high"/);
assert.match(html, /id="products"[\s\S]*id="solutions"[\s\S]*id="how"[\s\S]*id="why"[\s\S]*id="contact"/);
assert.match(html, /پلتفرم دیجیتال آزمایشگاه/);
assert.match(html, /دستیارهای هوشمند آزمایشگاه/);
assert.doesNotMatch(html + js, /NanoLab|\bLIS\b|مشاوره رایگان/);
assert.doesNotMatch(html, /href="#"/);
assert.match(css, /prefers-reduced-motion:\s*reduce/);
assert.match(css, /:focus-visible/);
assert.match(css, /:root\[data-theme="dark"\]/);
assert.match(js, /showModal\(\)/);
assert.match(js, /localStorage\.setItem\("arvica-theme"/);
assert.match(js, /aria-live/);
assert.match(js, /بدون اتصال زنده/);
assert.match(html, /class="ambient-science" aria-hidden="true"/);
assert.equal([...ambient.split("];", 1)[0].matchAll(/"(?:ambient-|i-)[^"]+"/g)].length, 30, "The scientific background has 30 unique icon symbols");
assert.match(ambient, /IntersectionObserver/);
assert.match(css, /\.ambient-science \{[^}]*pointer-events: none/);
assert.match(css, /\.ambient-icon \{ animation: none !important; transform: none !important; \}/);

const localAssets = new Set();
for (const match of html.matchAll(/(?:src|href)="(\/(?:assets|src)\/[^"#?]+)"/g)) localAssets.add(match[1]);
for (const match of css.matchAll(/url\(["']?(\/(?:assets|src)\/[^"')]+)["']?\)/g)) localAssets.add(match[1]);
for (const match of js.matchAll(/["'](\/assets\/[^"']+)["']/g)) localAssets.add(match[1]);
for (const asset of localAssets) await access(resolve(root, asset.slice(1)));

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
for (const match of html.matchAll(/<a\b[^>]*href="#([^"]+)"/g)) {
  assert.ok(ids.has(match[1]), `Anchor target #${match[1]} must exist`);
}

console.log(`Smoke checks passed; ${localAssets.size} local assets and all in-page links resolve.`);
