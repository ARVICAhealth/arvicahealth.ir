import { spawn } from "node:child_process";
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, resolve, sep } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const screenshotDir = resolve(root, "artifacts/visual/screenshots");
const baseUrl = process.env.ARVICA_PREVIEW_URL || "http://127.0.0.1:5173/";
const edgeCandidates = [
  process.env.ARVICA_EDGE_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
].filter(Boolean);
let edgePath;
for (const candidate of edgeCandidates) {
  try { await access(candidate); edgePath = candidate; break; } catch {}
}
if (!edgePath) throw new Error("Microsoft Edge was not found. Set ARVICA_EDGE_PATH to its executable.");
if (typeof WebSocket !== "function") throw new Error("This script requires a Node.js version with built-in WebSocket support.");

const profileDir = await mkdtemp(join(tmpdir(), "arvica-ir-cdp-"));
const child = spawn(edgePath, [
  "--headless=new",
  "--disable-gpu",
  "--disable-background-networking",
  "--no-first-run",
  "--no-default-browser-check",
  "--remote-debugging-port=0",
  `--user-data-dir=${profileDir}`,
  "about:blank",
], { stdio: "ignore", windowsHide: true });

let socket;
let messageId = 0;
const pending = new Map();
const delay = (ms) => new Promise((done) => setTimeout(done, ms));

function command(method, params = {}, sessionId, timeoutMs = 15000) {
  const id = ++messageId;
  const message = { id, method, params };
  if (sessionId) message.sessionId = sessionId;
  return new Promise((resolveCommand, rejectCommand) => {
    const timeout = setTimeout(() => {
      pending.delete(id);
      rejectCommand(new Error(`Timed out waiting for ${method}`));
    }, timeoutMs);
    pending.set(id, { resolve: resolveCommand, reject: rejectCommand, timeout });
    socket.send(JSON.stringify(message));
  });
}

function evaluate(expression, sessionId) {
  return command("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId)
    .then((result) => {
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || "Page evaluation failed");
      return result.result?.value;
    });
}

async function waitForDebuggerPort() {
  const activePortFile = join(profileDir, "DevToolsActivePort");
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`Edge exited before CDP started (exit ${child.exitCode}).`);
    try {
      const [port, browserPath] = (await readFile(activePortFile, "utf8")).trim().split(/\r?\n/);
      if (port && browserPath) return `ws://127.0.0.1:${port}${browserPath}`;
    } catch {}
    await delay(100);
  }
  throw new Error("Edge did not open its local CDP endpoint.");
}

try {
  socket = new WebSocket(await waitForDebuggerPort());
  await new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener("open", resolveOpen, { once: true });
    socket.addEventListener("error", rejectOpen, { once: true });
  });
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id || !pending.has(message.id)) return;
    const item = pending.get(message.id);
    clearTimeout(item.timeout);
    pending.delete(message.id);
    if (message.error) item.reject(new Error(message.error.message));
    else item.resolve(message.result || {});
  });

  const responsiveWidths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
  const responsiveResults = [];
  for (const width of responsiveWidths) {
    // A fresh page per width prevents resize and intersection state from
    // changing the composition in full-page captures at wider breakpoints.
    const target = await command("Target.createTarget", { url: "about:blank" });
    const attached = await command("Target.attachToTarget", { targetId: target.targetId, flatten: true });
    const sessionId = attached.sessionId;
    try {
      await command("Page.enable", {}, sessionId);
      await command("Runtime.enable", {}, sessionId);
      await command("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }, sessionId);
      await command("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId);
      await command("Page.navigate", { url: baseUrl }, sessionId);
      const pageOrigin = new URL(baseUrl).origin;
      let pageReady = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        try { pageReady = await evaluate(`document.readyState === 'complete' && location.origin === ${JSON.stringify(pageOrigin)}`, sessionId); } catch {}
        if (pageReady) break;
        await delay(100);
      }
      if (!pageReady) throw new Error(`Preview at ${baseUrl} did not load at ${width}px.`);
      const initialTheme = await evaluate("document.documentElement.dataset.theme || 'light'", sessionId);
      if (initialTheme !== "light") {
        await evaluate("document.querySelector('.theme-toggle').click()", sessionId);
        await delay(600);
      }
      const assetsReady = await evaluate("(async()=>{document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,0);await document.fonts.ready;const images=[...document.images];for(const image of images)image.loading='eager';await Promise.all(images.map(image=>image.decode().catch(()=>{})));await new Promise(requestAnimationFrame);return images.every(image=>image.complete&&image.naturalWidth>0)})()", sessionId);
      if (!assetsReady) throw new Error(`Page assets did not finish loading at ${width}px.`);
      const metrics = await evaluate(`(()=>{const d=document.documentElement,b=document.body,hero=document.querySelector('.hero-art img'),icons=[...document.querySelectorAll('.ambient-icon')];return {width:innerWidth,clientWidth:d.clientWidth,scrollWidth:d.scrollWidth,bodyScrollWidth:b.scrollWidth,theme:d.dataset.theme||'light',lang:d.lang,dir:d.dir,brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.getAttribute('src')),vazirmatn:document.fonts.check('500 16px Vazirmatn'),heroImageVisible:!!hero&&getComputedStyle(hero).visibility!=='hidden'&&Number(getComputedStyle(hero).opacity)>0,mobileDiagram:getComputedStyle(document.querySelector('.workflow-mobile')).display,ambientIcons:icons.length,ambientReducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,ambientAnimations:icons.length?getComputedStyle(icons[0]).animationName:'missing',ambientActive:icons.filter(i=>i.classList.contains('is-moving')).length}})()`, sessionId);
      if (metrics.ambientIcons !== 60) throw new Error(`Expected 60 background icons at ${width}px.`);
      if (metrics.ambientReducedMotion && (metrics.ambientAnimations !== "none" || metrics.ambientActive !== 0)) throw new Error(`Reduced motion was not static at ${width}px.`);
      responsiveResults.push(metrics);
      if ([390, 768, 1440].includes(width)) {
        const layout = await command("Page.getLayoutMetrics", {}, sessionId);
        const pageSize = layout.cssContentSize || layout.contentSize;
        const captureOptions = {
          format: "png",
          fromSurface: true,
          captureBeyondViewport: true,
          clip: { x: 0, y: 0, width, height: Math.ceil(pageSize.height), scale: 1 },
        };
        const saveScreenshot = async (file) => {
          const captured = await command("Page.captureScreenshot", captureOptions, sessionId, 45000);
          await mkdir(dirname(file), { recursive: true });
          await writeFile(file, Buffer.from(captured.data, "base64"));
          console.log(`${file} (${width}×${Math.ceil(pageSize.height)} CSS px)`);
        };
        await saveScreenshot(join(screenshotDir, `homepage-${width}.png`));
        await evaluate("document.querySelector('.theme-toggle').click()", sessionId);
        await delay(600);
        const darkTheme = await evaluate("document.documentElement.dataset.theme === 'dark'", sessionId);
        if (!darkTheme) throw new Error(`Dark theme did not activate at ${width}px.`);
        await saveScreenshot(join(screenshotDir, `homepage-${width}-dark.png`));
      }
    } finally {
      await command("Target.closeTarget", { targetId: target.targetId });
    }
  }

  console.log("Responsive verification (width, viewport, scroll, broken images, font, mobile diagram):");
  for (const item of responsiveResults) console.log(JSON.stringify(item));
} finally {
  for (const item of pending.values()) clearTimeout(item.timeout);
  try { await command("Browser.close"); } catch {}
  await Promise.race([new Promise((done) => child.once("exit", done)), delay(1500)]);
  if (child.exitCode === null) child.kill();
  await Promise.race([new Promise((done) => child.once("exit", done)), delay(1000)]);
  try { socket?.close(); } catch {}
  const tempRoot = resolve(tmpdir()) + sep;
  if (isAbsolute(profileDir) && profileDir.startsWith(tempRoot) && profileDir.split(sep).at(-1).startsWith("arvica-ir-cdp-")) {
    await rm(profileDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 500 });
  }
}
