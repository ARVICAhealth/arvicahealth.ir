import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const files = ["src/app.js", "src/ambient-scientific-background.js", "scripts/site-pages.mjs", "scripts/serve.mjs", "scripts/build.mjs", "scripts/lint.mjs", "scripts/check.mjs", "scripts/capture-visual-evidence.mjs"];
for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", resolve(root, file)], { encoding: "utf8" });
  if (result.status !== 0) {
    process.stderr.write(result.stderr || result.stdout);
    process.exit(result.status || 1);
  }
}
console.log(`Syntax check passed for ${files.length} JavaScript files.`);
