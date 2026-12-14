import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeRoute, renderPage } from "./site-pages.mjs";

const repoRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const serveDist = process.argv.includes("--dist");
const siteRoot = resolve(repoRoot, serveDist ? "dist" : ".");
const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || "127.0.0.1";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

if (serveDist) {
  try {
    await stat(resolve(siteRoot, "index.html"));
  } catch {
    console.error("Run npm run build before npm run preview.");
    process.exit(1);
  }
}

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end("Method Not Allowed");
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname);
  } catch {
    response.writeHead(400).end("Bad Request");
    return;
  }

  const relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  if (!serveDist && normalizeRoute(pathname)) {
    try {
      const rendered = await renderPage(pathname, repoRoot);
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Cache-Control": "no-cache",
      });
      response.end(request.method === "HEAD" ? undefined : rendered);
    } catch (error) {
      console.error(`Unable to render ${pathname}:`, error);
      response.writeHead(500).end("Unable to render page");
    }
    return;
  }
  let filePath = resolve(siteRoot, relative);
  if (serveDist && pathname !== "/" && (pathname.endsWith("/") || !extname(pathname))) filePath = resolve(filePath, "index.html");
  if (filePath !== siteRoot && !filePath.startsWith(siteRoot + sep)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const details = await stat(filePath);
    if (!details.isFile()) throw new Error("Not a file");
    response.writeHead(200, {
      "Content-Type": types[extname(filePath).toLowerCase()] || "application/octet-stream",
      "Content-Length": details.size,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cache-Control": "no-cache",
    });
    if (request.method === "HEAD") response.end();
    else response.end(await readFile(filePath));
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not Found");
  }
});

server.listen(port, host, () => {
  console.log(`ARVICA Health IR: http://${host}:${port}${serveDist ? " (dist)" : ""}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
