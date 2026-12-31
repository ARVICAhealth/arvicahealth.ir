import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

// Conservative cold, no-cache budgets for actual browser-discovered requests.
// Count every transferred request (including repeated ones), HTML, compressed
// scripts/styles, fonts and artwork. No field timing or CDN capacity claims.
const budgets = {
  '/': {mobile: [700, 2000, 34, 80], desktop: [1150, 2300, 44, 90]},
  '/products/': {mobile: [720, 1900, 28, 70], desktop: [880, 2300, 35, 75]},
  '/solutions/': {mobile: [720, 1900, 30, 75], desktop: [900, 2200, 38, 85]},
  '/about/': {mobile: [700, 1300, 25, 45], desktop: [680, 1500, 30, 50]},
  '/contact/': {mobile: [430, 650, 20, 32], desktop: [430, 650, 20, 32]},
  '/privacy/': {mobile: [430, 650, 20, 32], desktop: [430, 650, 20, 32]},
  '/terms/': {mobile: [430, 650, 20, 32], desktop: [430, 650, 20, 32]},
  '/cookies/': {mobile: [430, 650, 20, 32], desktop: [430, 650, 20, 32]},
};

export function createPayloadBudgetChecker(dist) {
  const root = resolve(dist);
  const sizes = new Map();
  async function bytes(path) {
    if (sizes.has(path)) return sizes.get(path);
    assert.ok(path.startsWith('/') && !path.includes('?'), 'unsafe trace path');
    const file = resolve(root, '.' + (path.endsWith('/') ? path + 'index.html' : path));
    assert.ok(file.startsWith(root + sep), 'trace path escape');
    const content = await readFile(file);
    const size = /\.(html|js|css|svg)$/.test(file) ? gzipSync(content, {level: 6}).length : content.length;
    sizes.set(path, size);
    return size;
  }
  async function summarize(route, paths) {
    const encoded = await Promise.all([route, ...paths].map(bytes));
    return {requests: paths.length + 1, bytes: encoded.reduce((a,b) => a+b, 0)};
  }
  return async function check(route, device, first, full) {
    const limit = budgets[route]?.[device];
    assert.ok(limit, 'missing route payload budget');
    const initial = await summarize(route, first);
    const entire = await summarize(route, full);
    const [initialKiB, totalKiB, initialRequests, totalRequests] = limit;
    const label = device + ' ' + route;
    assert.ok(initial.bytes <= initialKiB * 1024, label + ' initial bytes exceeded');
    assert.ok(entire.bytes <= totalKiB * 1024, label + ' full route bytes exceeded');
    assert.ok(initial.requests <= initialRequests, label + ' initial request count exceeded');
    assert.ok(entire.requests <= totalRequests, label + ' full route request count exceeded');
    console.log('PASS payload model', label, 'initial', Math.ceil(initial.bytes / 1024) + ' KiB', initial.requests, 'requests; full', Math.ceil(entire.bytes / 1024) + ' KiB', entire.requests, 'requests');
    return {initial, entire};
  };
}
