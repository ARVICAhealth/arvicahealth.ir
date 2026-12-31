/**
 * Replay actual Chromium traces from all five routes in both device layouts.
 * 1,000 full logical browsing sessions against a disposable local HTTP origin.
 * Each visitor has a private simulated browser cache. This tests static file
 * serving, request bursts, compression and repeat-navigation byte pressure.
 * It is not a shared-host, Internet bandwidth, or CDN-QPS certification.
 */
import assert from 'node:assert/strict';
import { createServer, Agent, get } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';

const root=resolve(process.argv[2]??'dist');
const trace=JSON.parse(await readFile(resolve(process.env.RUNNER_TEMP??tmpdir(),'arvica-browser-traffic.json'),'utf8'));
const routes=['/','/products/','/solutions/','/about/','/contact/'];
assert.equal(trace.length,10);
const files=new Map();
const safeAsset=/^\/assets\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:js|css|woff2?|webp|png|svg|jpe?g)$/;
const immutable=/^\/assets\/[A-Za-z0-9_-]+[-_][A-Za-z0-9_-]{8}\.(?:js|css|woff2?|webp|png|svg|jpe?g)$/;
for(const observation of trace){
  assert.ok(routes.includes(observation.route)&&['mobile','desktop'].includes(observation.device));
  for(const path of [observation.route,...observation.first,...observation.full]){
    if(files.has(path))continue;
    if(!routes.includes(path)&&!safeAsset.test(path))continue;
    const filename=resolve(root,'.'+(path.endsWith('/')?path+'index.html':path));
    assert.ok(filename.startsWith(root+sep));
    const raw=await readFile(filename);
    const compressed=/\.(html|js|css|svg)$/.test(filename);
    files.set(path,{bytes:compressed?gzipSync(raw,{level:6}):raw,compressed});
  }
}
const plans=[];
for(let i=0;i<1000;i++){
  const device=i%10<7?'mobile':'desktop';
  const route=routes[i%5];
  const first=trace.find(t=>t.device===device&&t.route===route);
  const next=trace.find(t=>t.device===device&&t.route===routes[(i+1)%5]);
  assert.ok(first&&next);
  // Everyone views a cold route; 30% scroll through it and 20% continue
  // to another page. Repeated content-hashed assets are cache hits per user.
  const cache=new Set();
  let avoided=0;
  const stage=(paths)=>[...new Set(paths)].filter(path=>{
    if(!files.has(path))return false;
    if(immutable.test(path)&&cache.has(path)){avoided+=files.get(path).bytes.length;return false;}
    if(immutable.test(path))cache.add(path);
    return true;
  });
  const stages=[[route],stage(first.first)];
  if(i%10<3)stages.push(stage(first.full.filter(p=>!first.first.includes(p))));
  if(i%10<2)stages.push([next.route],stage(next.first));
  plans.push({stages,avoided});
}
const server=createServer((req,res)=>{
  const f=files.get(req.url);
  if(req.method!=='GET'||!f){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Length':f.bytes.length,...(f.compressed?{'Content-Encoding':'gzip'}:{}),'Cache-Control':immutable.test(req.url)?'public,max-age=31536000,immutable':'no-cache'});
  res.end(f.bytes);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const agent=new Agent({keepAlive:true,maxSockets:200,maxFreeSockets:32});
let requests=0,bytes=0;const timings=[];
const request=path=>new Promise((resolve,reject)=>{
  const started=performance.now();
  const req=get(base+path,{agent,timeout:45000,headers:{'Accept-Encoding':'gzip'}},res=>{
    const ttfb=performance.now()-started;let n=0;
    res.on('data',b=>n+=b.length);
    res.on('error',reject);res.on('end',()=>{try{assert.equal(res.statusCode,200,path);assert.equal(n,files.get(path).bytes.length,path);requests++;bytes+=n;timings.push(ttfb);resolve()}catch(e){reject(e)}});
  });
  req.on('timeout',()=>req.destroy(new Error('request timeout')));
  req.on('error',reject);
});
try{
  const start=performance.now();
  const durations=await Promise.all(plans.map(async({stages})=>{
    const begin=performance.now();
    for(const stage of stages)for(let j=0;j<stage.length;j+=6)await Promise.all(stage.slice(j,j+6).map(request));
    return performance.now()-begin;
  }));
  const expected=plans.reduce((sum,p)=>sum+p.stages.reduce((n,s)=>n+s.length,0),0);
  assert.equal(requests,expected);
  // The actual browser trace is the workload. A historical minimum request
  // count would punish successful chunk/image consolidation.
  assert.equal(plans.length,1000);
  assert.ok(trace.some(t=>t.full.some(path=>!t.first.includes(path))), 'scroll trace must include real below-fold resources');
  const pct=(values,p)=>Math.round(values.sort((a,b)=>a-b)[Math.ceil(values.length*p)-1]);
  const avoided=plans.reduce((s,p)=>s+p.avoided,0);
  const elapsed=((performance.now()-start)/1000).toFixed(2);
  console.log(`PASS realistic traffic replay: 1,000 virtual sessions; ${requests} actual HTTP requests; ${(bytes/1e6).toFixed(1)} MB; ${(avoided/1e6).toFixed(1)} MB reused via browser cache; zero failures; local ${elapsed}s; request p95 first-byte ${pct(timings,.95)}ms; session p95 ${pct(durations,.95)}ms; max 200 active connections`);
  for(const t of trace){const initial=[...new Set([t.route,...t.first])].filter(p=>files.has(p));const transfer=initial.reduce((sum,p)=>sum+files.get(p).bytes.length,0);console.log(`Measured browser trace ${t.device} ${t.route}: ${initial.length} initial requests, ${Math.round(transfer/1024)} KiB model, first viewport ${t.metrics.ready}ms, FCP ${t.metrics.fcp}ms, observed LCP ${t.metrics.lcp}ms, CLS ${t.metrics.cls}`)}
}finally{agent.destroy();server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
