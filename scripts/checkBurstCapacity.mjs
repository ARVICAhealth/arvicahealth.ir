/**
 * A repeatable 1,000-visitor cold-start burst against the exact static build.
 * Never targets a live website. This models request fan-out and byte volume;
 * it does NOT certify the shared hosting network, CPU, or device FPS.
 */
import assert from 'node:assert/strict';
import { createServer, Agent, get } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';

const dist = resolve(process.argv[2] ?? 'dist');
const visitors = 1000;
const routes = ['', 'products/', 'solutions/', 'about/', 'contact/'];
const files = new Map();
const plans = [];
async function asset(url, filename) {
  if (!files.has(url)) {
    const raw = await readFile(resolve(dist, filename));
    const compressed = /\.(?:html|js|css)$/.test(filename);
    const bytes = compressed ? gzipSync(raw, { level: 6 }) : raw;
    files.set(url, { bytes, compressed });
  }
}
for (const route of routes) {
  const path = '/' + route;
  const filename = route + 'index.html';
  const html = await readFile(resolve(dist, filename), 'utf8');
  await asset(path, filename);
  // Only critical resources actually advertised in the initial HTML, not
  // speculative requests or every below-fold image. Pick mobile hero width.
  const urls = new Set();
  for (const match of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="(\/assets\/[^"]+\.(?:js|css|woff2))"[^>]*>/g)) urls.add(match[1]);
  const hero = html.match(/imagesrcset="(\/assets\/[^"]+?\.(?:webp|png))\s+\d+w/);
  if (hero) urls.add(hero[1]);
  for (const url of urls) await asset(url, url.slice(1));
  plans.push({path, urls:[...urls]});
}
const server = createServer((req, res) => {
  const file = files.get(req.url);
  if (!file || req.method !== 'GET') { res.writeHead(404).end(); return; }
  res.writeHead(200, {
    'Content-Length': file.bytes.length,
    ...(file.compressed ? {'Content-Encoding':'gzip'} : {}),
    'Cache-Control': req.url.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  res.end(file.bytes);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const agent = new Agent({ keepAlive: true, maxSockets: 200, maxFreeSockets: 32 });
const origin = `http://127.0.0.1:${server.address().port}`;
let requests = 0, bytes = 0;
const request = path => new Promise((resolve, reject) => {
  const req = get(origin + path, { agent, timeout: 30_000, headers: {'Accept-Encoding':'gzip'} }, res => {
    let size = 0;
    res.on('data', chunk => { size += chunk.length; });
    res.on('end', () => {
      try {
        assert.equal(res.statusCode, 200, path);
        assert.equal(size, files.get(path).bytes.length, path);
        requests++; bytes += size; resolve();
      } catch (error) { reject(error); }
    });
    res.on('error', reject);
  });
  req.on('timeout', () => req.destroy(new Error('loopback request timed out')));
  req.on('error', reject);
});
try {
  for (const plan of plans) {
    const size = [plan.path, ...plan.urls].reduce((sum, path) => sum + files.get(path).bytes.length, 0);
    assert.ok(size <= 370*1024, 'Initial transfer budget exceeded: '+plan.path);
    assert.ok(plan.urls.length+1 <= 18, 'Initial request budget exceeded: '+plan.path);
    console.log(`${plan.path}: ${plan.urls.length+1} initial requests; ${Math.round(size/1024)} KiB gzip asset model`);
  }
  const started = performance.now();
  const durations = await Promise.all(Array.from({length:visitors}, async (_, i) => {
    const plan = plans[i % plans.length];
    const start = performance.now();
    await request(plan.path);
    for (let j=0; j<plan.urls.length; j+=6) await Promise.all(plan.urls.slice(j,j+6).map(request));
    return performance.now() - start;
  }));
  durations.sort((a,b) => a-b);
  const expected = Array.from({length:visitors}, (_, i) => plans[i%plans.length].urls.length+1).reduce((a,b)=>a+b,0);
  assert.equal(requests, expected);
  console.log(`PASS ${visitors} virtual visitors, ${requests} requests, ${(bytes/1e6).toFixed(1)} MB, zero failures; loopback ${((performance.now()-started)/1000).toFixed(2)}s, p95 ${Math.round(durations[Math.ceil(visitors*.95)-1])}ms (200 connection cap)`);
} finally {
  agent.destroy();
  await new Promise(resolve => server.close(resolve));
}
