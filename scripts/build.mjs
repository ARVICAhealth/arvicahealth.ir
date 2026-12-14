import { cp, mkdir, rm, copyFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pages, renderPage } from "./site-pages.mjs";

const repoRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const output = resolve(repoRoot, "dist");
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const [route, page] of Object.entries(pages)) {
  const destination = route === "/" ? resolve(output, "index.html") : resolve(output, route.slice(1), "index.html");
  await mkdir(resolve(destination, ".."), { recursive: true });
  await writeFile(destination, await renderPage(route, repoRoot));
}
await cp(resolve(repoRoot, "src"), resolve(output, "src"), { recursive: true });
await copyFile(resolve(repoRoot, "favicon.ico"), resolve(output, "favicon.ico"));
const publicAssets = {
  "assets/characters": ["agent-trio.webp", "manager.webp", "patient.webp", "reception.webp"],
  "assets/illustrations": [
    "platform-concept-480.webp", "platform-concept-768.webp", "platform-concept-1152.webp", "platform-concept-1536.webp",
    "platform-modules-concept-480.webp", "platform-modules-concept-768.webp", "platform-modules-concept-1152.webp", "platform-modules-concept-1536.webp",
    "solutions-category-icons.webp", "solutions-map-mark.svg",
  ],
};
for (const [directory, filenames] of Object.entries(publicAssets)) {
  const source = resolve(repoRoot, directory);
  const destination = resolve(output, directory);
  await mkdir(destination, { recursive: true });
  for (const filename of filenames) {
    await copyFile(resolve(source, filename), resolve(destination, filename));
  }
}
await mkdir(resolve(output, "assets/fonts"), { recursive: true });
await copyFile(resolve(repoRoot, "assets/fonts/vazirmatn-variable.woff2"), resolve(output, "assets/fonts/vazirmatn-variable.woff2"));
await copyFile(resolve(repoRoot, "assets/fonts/OFL.txt"), resolve(output, "assets/fonts/OFL.txt"));
console.log(`Built ${Object.keys(pages).length} static pages to dist/ (no runtime dependencies).`);
