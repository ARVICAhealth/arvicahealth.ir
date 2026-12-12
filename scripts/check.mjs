import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pages, renderPage } from "./site-pages.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const css = await readFile(resolve(root, "src/styles.css"), "utf8");
const js = await readFile(resolve(root, "src/app.js"), "utf8");
const ambient = await readFile(resolve(root, "src/ambient-scientific-background.js"), "utf8");
const rendered = new Map();
for (const route of Object.keys(pages)) rendered.set(route, await renderPage(route, root));

assert.equal(rendered.size, 5, "Homepage and four dedicated pages must be generated");
const assetPaths = new Set();
for (const [route, html] of rendered) {
  const metadata = pages[route];
  assert.match(html, /<html lang="fa" dir="rtl">/);
  assert.match(html, /سلامت هوشمند آرویکا/);
  assert.match(html, new RegExp(`<title>${metadata.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</title>`));
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1, `${route} must have exactly one page heading`);
  assert.match(html, /class="theme-toggle"[^>]*aria-pressed="false"/);
  assert.match(html, /class="ambient-science" aria-hidden="true"/);
  const active = [...html.matchAll(/<a href="([^"]+)" aria-current="page">([^<]+)<\/a>/g)];
  assert.equal(active.length, 1, `${route} must have exactly one accessible active navigation item`);
  assert.equal(active[0][1], route);

  for (const match of html.matchAll(/(?:src|href)="(\/(?:assets|src)\/[^"#?]+)"/g)) assetPaths.add(match[1]);
  for (const match of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
    const url = new URL(match[1], `http://arvica.local${route}`);
    if (url.origin !== "http://arvica.local") continue;
    if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/src/")) continue;
    const targetRoute = url.pathname === "/" ? "/" : `${url.pathname.replace(/\/$/, "")}/`;
    assert.ok(rendered.has(targetRoute), `Internal link ${match[1]} from ${route} must resolve to a page`);
    if (url.hash) {
      const id = decodeURIComponent(url.hash.slice(1));
      const targetHtml = rendered.get(targetRoute);
      assert.match(targetHtml, new RegExp(`\\bid="${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`), `Fragment ${match[1]} from ${route} must resolve`);
    }
  }
}
for (const match of css.matchAll(/url\(["']?(\/(?:assets|src)\/[^"')]+)["']?\)/g)) assetPaths.add(match[1]);
for (const match of js.matchAll(/["'](\/(?:assets|src)\/[^"']+)["']/g)) assetPaths.add(match[1]);
for (const asset of assetPaths) await access(resolve(root, asset.slice(1)));

assert.match(rendered.get("/") , /href="\/products\/"/);
assert.match(rendered.get("/") , /href="\/solutions\/"/);
assert.match(rendered.get("/") , /href="\/about\/"/);
assert.match(rendered.get("/") , /href="\/contact\/"/);
const homepage = rendered.get("/");
const homepageSequence = [...homepage.matchAll(/<section\b[^>]*\bid="(products-preview|solutions-preview|home-how|home-principles|contact-preview|home-faq)"/g)].map((match) => match[1]);
assert.deepEqual(homepageSequence, ["products-preview", "solutions-preview", "home-how", "home-principles", "contact-preview", "home-faq"], "Homepage previews must follow the approved order");
assert.match(homepage, /<div class="home-contact-copy">[\s\S]*<div class="home-contact-actions">[\s\S]*<\/div>\s*<\/div>\s*<div class="home-contact-art">\s*<img src="\/assets\/characters\/agent-trio\.webp"/, "Contact actions should sit with the copy beside the restored character artwork");
const homepageFaqItems = [...homepage.matchAll(/<details class="home-faq-item" name="homepage-faq" data-faq-pose="([^"]+)">([\s\S]*?)<\/details>/g)];
assert.deepEqual(homepageFaqItems.map((match) => match[1]), ["products", "settings", "synthetic", "unconfirmed"], "Each homepage FAQ must map to its question-specific mascot pose");
assert.equal(homepageFaqItems.length, 4, "Homepage FAQ must contain four native disclosure items");
for (const [, pose, item] of homepageFaqItems) {
  assert.match(item, new RegExp(`class="home-faq-mascot faq-pose-${pose}" aria-hidden="true"`), `${pose} FAQ art should stay decorative for assistive technology`);
  assert.match(item, /<summary>[^<]+<\/summary>[\s\S]*<div class="home-faq-answer">[\s\S]*<p>[^<]+<\/p>/, `${pose} FAQ should keep its native summary and text answer`);
}
assert.match(homepage, /پیش‌نمایش‌ها مفهومی و بدون اتصال زنده‌اند و از داده‌های ساختگی استفاده می‌کنند/);
assert.match(homepage, /داده‌های آن ساختگی‌اند/);
assert.doesNotMatch(homepage, /<b>\s*(?:۲۴|۰۸|۱۲)\s*<\/b>/, "Homepage dashboard must not present synthetic metrics as statistics");
assert.match(homepage, /بیمارستان‌ها[\s\S]*مراکز درمانی و کلینیک‌ها[\s\S]*آزمایشگاه‌های تشخیصی[\s\S]*شبکه‌های آزمایشگاهی/);
assert.match(rendered.get("/products/"), /پلتفرم دیجیتال آزمایشگاه[\s\S]*دستیارهای هوشمند آزمایشگاه/);
const solutionsPage = rendered.get("/solutions/");
assert.match(solutionsPage, /آزمایشگاه‌های تشخیصی[\s\S]*بیمارستان‌ها و کلینیک‌ها[\s\S]*شبکه‌های آزمایشگاهی/);
assert.match(solutionsPage, /آزمایشگاه شما از کجا شروع می‌کند؟/);
assert.equal([...solutionsPage.matchAll(/data-solution-context="(?:visitor|team|management|organizations)"/g)].length, 4, "Solutions atlas must provide four real work contexts");
assert.match(solutionsPage, /aria-live="polite"[\s\S]*data-solution-title[\s\S]*data-solution-copy/);
assert.match(solutionsPage, /href="\/products\/">مشاهده جزئیات محصولات/);
assert.match(solutionsPage, /data-open-request="demo"/);
assert.match(solutionsPage, /تضمین تناسب یا استقرار نیستند/);
assert.match(solutionsPage, /rel="icon" type="image\/svg\+xml" href="\/assets\/illustrations\/solutions-map-mark\.svg"/);
assert.match(rendered.get("/about/"), /id="how"[\s\S]*id="why"/);
assert.match(rendered.get("/contact/"), /هیچ اطلاعاتی ذخیره یا ارسال نمی‌شود/);
assert.doesNotMatch([...rendered.values()].join("\n") + js, /NanoLab|\bLIS\b|مشاوره رایگان/);
assert.doesNotMatch([...rendered.values()].join("\n"), /href="#"/);
assert.match(css, /prefers-reduced-motion:\s*reduce/);
assert.match(css, /\.home-faq-item\[open\] \.home-faq-mascot \{ animation: faq-pose-enter/);
assert.match(css, /@keyframes faq-pose-enter/);
assert.match(css, /prefers-reduced-motion: no-preference\)\s*\{\s*\.home-faq-item\[open\] \.home-faq-mascot/);
assert.match(css, /main \{ overflow-x: clip; \}/, "Decorative section backgrounds must not create horizontal page overflow");
assert.match(css, /@keyframes hero-halo-drift/);
assert.match(css, /hero-art::before \{ animation: hero-halo-drift 14s/);
assert.match(css, /@media \(hover: hover\) and \(pointer: fine\) and \(prefers-reduced-motion: no-preference\)/);
assert.match(css, /\.product-card:hover \.product-art/);
assert.match(css, /\.product-card:focus-within \.product-art/);
assert.doesNotMatch(js, /"\.hero-art"|\.hero-art, \.product-art/);
assert.match(css, /:focus-visible/);
assert.match(css, /:root\[data-theme="dark"\]/);
assert.match(js, /showModal\(\)/);
assert.match(js, /localStorage\.setItem\("arvica-theme"/);
assert.match(js, /aria-live/);
assert.match(js, /بدون اتصال زنده/);
assert.equal([...ambient.split("];", 1)[0].matchAll(/"(?:ambient-|i-)[^"]+"/g)].length, 30, "The scientific background uses 30 unique symbols");
assert.match(ambient, /IntersectionObserver/);
assert.match(css, /\.ambient-science \{[^}]*pointer-events: none/);
assert.match(css, /\.ambient-icon \{ animation: none !important; transform: none !important; \}/);

console.log(`Smoke checks passed for ${rendered.size} routes; ${assetPaths.size} local assets and all internal page/fragment links resolve.`);
