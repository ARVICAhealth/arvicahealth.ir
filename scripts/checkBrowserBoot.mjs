/** Run on a disposable CI runner with its preinstalled Chrome/ChromeDriver.
 * Real browser smoke test for the boot screen while the main CSS is delayed.
 * No browser requests to the live production host. */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, resolve, sep } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { createPayloadBudgetChecker } from './checkRoutePayloadBudget.mjs';
const dist = resolve(process.argv[2] ?? 'dist');
const html = await readFile(resolve(dist,'index.html'),'utf8');
const checkPayload = createPayloadBudgetChecker(dist);
const entryScript = html.match(/<script type="module" crossorigin src="([^"]+)">/)?.[1];
assert.ok(entryScript);
const entryCss = html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*data-arvica-entry-style>/)?.[1];
assert.ok(entryCss);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.txt':'text/plain','.xml':'application/xml'};
let holdCss = false;
let holdHero = false;
let heroRequested = false;
let cssRequested = false;
let posts = 0;
let failAsset = null;
const failedAttempts = new Set();
const server = createServer(async (req,res) => {
  try {
    if(req.method==='POST') posts++;
    const requestUrl = new URL(req.url,'http://127.0.0.1');
    const path = requestUrl.pathname;
    const retry = requestUrl.searchParams.get('arvica-retry');
    if (failAsset === 'stale-shell' && path === '/' && retry) failAsset = null;
    if ((failAsset === 'script' && path === entryScript) ||
        (failAsset === 'stale-shell' && path === entryScript) ||
        (failAsset === 'css' && path === entryCss && retry !== '2') ||
        (failAsset === 'hero' && path.startsWith('/assets/hero-platform-') && path.endsWith('.webp') && retry !== '2')) {
      failedAttempts.add(retry || 'initial');
      res.writeHead(503, {'Cache-Control':'no-store'}).end();
      return;
    }
    const file = resolve(dist,'.'+(path.endsWith('/') ? path+'index.html' : path));
    if(!file.startsWith(dist+sep) || !(await stat(file)).isFile()) throw new Error('not found');
    if(path===entryCss && holdCss) {
      cssRequested=true;
      const deadline=Date.now()+12_000;
      while(holdCss && Date.now()<deadline) await sleep(35);
    }
    if (holdHero && /mascot-blue-(?:320w|560)-[^/]+\.webp$/.test(path)) {
      heroRequested=true;
      const deadline=Date.now()+8_000;
      while(holdHero && Date.now()<deadline) await sleep(25);
    }
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)] ?? 'application/octet-stream','Cache-Control':'no-store'});
    res.end(bytes);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
const driverPort=9515;
const driver=spawn('chromedriver',['--port='+driverPort,'--allowed-ips=127.0.0.1'],{stdio:['ignore','ignore','inherit']});
let session;
async function call(method,path,body) {
  const response=await fetch('http://127.0.0.1:'+driverPort+path,{method,headers:{'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
  const data=await response.json();
  if(!response.ok||data.value?.error) throw new Error(JSON.stringify(data.value).slice(0,1000));
  return data.value;
}
async function until(fn, timeout=12000) {
  const deadline=Date.now()+timeout;
  for(;;) {
    try { const result=await fn();if(result)return result; } catch {}
    if(Date.now()>deadline)throw new Error('Browser readiness timed out');
    await sleep(100);
  }
}
try {
  await until(async()=>(await call('GET','/status')).ready);
  const created=await call('POST','/session',{capabilities:{alwaysMatch:{browserName:'chrome',pageLoadStrategy:'none','goog:chromeOptions':{args:['--headless=new','--no-sandbox','--disable-dev-shm-usage','--window-size=1440,900']}}}});
  session=created.sessionId;
  const send=(method,path,body)=>call(method,'/session/'+session+path,body);
  const run=script=>send('POST','/execute/sync',{script,args:[]});
  await send('POST','/goog/cdp/execute',{cmd:'Page.addScriptToEvaluateOnNewDocument',params:{source:"window.__arvicaCspViolations=[];window.__arvicaLcp=0;window.__arvicaCls=0;document.addEventListener('securitypolicyviolation',e=>window.__arvicaCspViolations.push(e.effectiveDirective));try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__arvicaLcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__arvicaCls+=e.value}).observe({type:'layout-shift',buffered:true});}catch{}"}});
  await send('POST','/goog/cdp/execute',{cmd:'Emulation.setDeviceMetricsOverride',params:{width:390,height:844,deviceScaleFactor:2,mobile:true}});
  holdCss=true;
  await send('POST','/url',{url:url+'/?theme=light'});
  await until(()=>cssRequested);
  await until(()=>run("const el=document.querySelector('#arvica-boot-loader'); const logo=el?.querySelector('img'); return !!(el && logo?.naturalWidth && el.getBoundingClientRect().height>0 && getComputedStyle(el).display==='grid' && !document.querySelector('#top'));"));
  console.log('PASS mobile inline loading logo is visible while application CSS is held');
  holdCss=false;
  await until(()=>run("return !!document.querySelector('#top h1') && !document.querySelector('#arvica-boot-loader') && document.querySelector('[data-arvica-entry-style]')?.media==='all';"));
  for(const [route,theme] of [['/','dark'],['/products/','light'],['/solutions/','dark'],['/about/','light'],['/contact/','dark']]) {
    await send('POST','/url',{url:url+route+'?theme='+theme});
    await until(()=>run(`return location.pathname===${JSON.stringify(route)} && location.search===${JSON.stringify('?theme='+theme)} && !!document.querySelector('#top h1') && !document.querySelector('#arvica-boot-loader') && document.querySelector('[data-arvica-entry-style]')?.media==='all' && document.documentElement.classList.contains('dark')===${theme==='dark'};`));
    assert.deepEqual(await run('return window.__arvicaCspViolations;'),[],`Unexpected security policy violation on ${route}`);
    assert.equal(await run("return Boolean(document.querySelector('script[src*=\"cloudflareinsights.com\"]'));"),false,'Preview must not send real analytics');
    const metadata = await run("const canonical=document.querySelector('link[rel=canonical]')?.href;const schema=[...document.querySelectorAll('script[type=\"application/ld+json\"]')];const data=schema.length===1?JSON.parse(schema[0].textContent):null;const page=data?.['@graph'].find(node=>node['@id']===canonical+'#webpage');return {count:schema.length,canonical,url:page?.url,title:page?.name,documentTitle:document.title};");
    assert.equal(metadata.count, 1, route);
    assert.equal(metadata.canonical, 'https://arvicahealth.ir'+route);
    assert.equal(metadata.url, metadata.canonical);
    assert.equal(metadata.title, metadata.documentTitle);
    console.log('PASS browser',route,theme);
  }
  // A real internal link must update the single structured-data block and
  // canonical metadata after client-side navigation, without extra scripts.
  await send('POST','/url',{url:url+'/about/?theme=light&qa=seo'});
  await until(()=>run("return location.pathname==='/about/' && new URLSearchParams(location.search).get('qa')==='seo' && document.querySelectorAll('.about-founders__card').length===2 && !document.querySelector('#arvica-boot-loader');"));
  assert.equal(await run("return document.querySelector('.about-founders').textContent.includes('عرشیا فرمهینی فراهانی') && document.querySelector('.about-founders').textContent.includes('علوم آزمایشگاهی');"),true);
  await run("document.querySelector('.about-founders__links a[href=\"/solutions/\"]').click();return true;");
  await until(()=>run("return location.pathname==='/solutions/' && !!document.querySelector('#solutions-title') && document.querySelectorAll('script[type=\"application/ld+json\"]').length===1 && JSON.parse(document.getElementById('arvica-site-structured-data').textContent)['@graph'].some(n=>n['@id']==='https://arvicahealth.ir/solutions/#webpage');"));
  assert.deepEqual(await run('return window.__arvicaCspViolations;'),[]);
  console.log('PASS founder content and client-navigation structured data');
  // On a partial network failure, recover without replacing artwork or using
  // a production origin. The exact canonical-host retry is verified separately
  // against the emitted inline bootstrap by the route-shell test.
  failAsset='css'; failedAttempts.clear();
  await send('POST','/url',{url:url+'/?theme=light&qa=css'});
  await until(()=>run("return location.pathname==='/' && new URLSearchParams(location.search).get('qa')==='css' && !!document.querySelector('#top h1') && !document.querySelector('#arvica-boot-loader');"),25000);
  assert.ok(failedAttempts.has('initial') && failedAttempts.has('1'),'CSS failed twice before recovering');
  console.log('PASS two interrupted CSS transfers recover');
  failAsset='hero'; failedAttempts.clear();
  await send('POST','/url',{url:url+'/?theme=light&qa=hero'});
  await until(()=>run("return new URLSearchParams(location.search).get('qa')==='hero' && !!document.querySelector('#top h1') && !document.querySelector('#arvica-boot-loader') && [...document.images].some(img=>img.currentSrc.includes('hero-platform-') && img.currentSrc.includes('arvica-retry=2') && img.naturalWidth>0);"),25000);
  assert.ok(failedAttempts.has('initial') && failedAttempts.has('1'),'hero failed twice before recovering');
  console.log('PASS two interrupted artwork transfers recover');
  failAsset='stale-shell'; failedAttempts.clear();
  await send('POST','/url',{url:url+'/?theme=dark&qa=stale'});
  await until(()=>run("return new URLSearchParams(location.search).get('qa')==='stale' && /^auto1-/.test(new URLSearchParams(location.search).get('arvica-retry')||'') && !!document.querySelector('#top h1') && !document.querySelector('#arvica-boot-loader') && document.documentElement.classList.contains('dark');"),25000);
  assert.ok(failedAttempts.has('initial'));
  console.log('PASS stale entry transfer recovers automatically using a fresh route');
  failAsset='script'; failedAttempts.clear();
  await send('POST','/url',{url:url+'/?theme=dark&qa=script'});
  await until(()=>run("return new URLSearchParams(location.search).get('qa')==='script' && /^auto2-/.test(new URLSearchParams(location.search).get('arvica-retry')||'') && !!document.querySelector('#arvica-boot-loader.arvica-loader-failed') && !!document.querySelector('.arvica-route-summary h1') && !document.querySelector('#root').inert;"),25000);
  const permanentFailureUrl = await run('return location.href;');
  await sleep(1800);
  assert.equal(await run('return location.href;'),permanentFailureUrl,'automatic recovery must stop after two attempts');
  failAsset=null;
  await run("document.querySelector('.arvica-loader-retry').click();return true;");
  await until(()=>run("return !!document.querySelector('#top h1') && !document.querySelector('#arvica-boot-loader') && new URLSearchParams(location.search).has('arvica-retry') && document.documentElement.classList.contains('dark');"),25000);
  console.log('PASS unavailable module leaves usable summary and explicit retry restores route');
  await send('POST','/url',{url:url+'/contact/?theme=dark'});
  await until(()=>run("return location.pathname==='/contact/' && !!document.querySelector('form.contact-form') && !document.querySelector('#arvica-boot-loader');"),25000);
  // The browser must block a newly inserted inline script even though the
  // legitimate hashed bootstrap ran, and prevent native form submission.
  assert.equal(await run("return document.querySelector('form.contact-form')?.method;"),'post');
  await run("const injected=document.createElement('script');injected.textContent='window.__arvicaUntrustedScript=1';document.body.append(injected);return true;");
  await until(()=>run("return window.__arvicaCspViolations.includes('script-src-elem');"));
  assert.equal(await run('return Boolean(window.__arvicaUntrustedScript);'),false);
  await run("document.querySelector('form.contact-form').submit();return true;");
  await until(()=>run("return window.__arvicaCspViolations.includes('form-action');"));
  assert.equal(posts,0);
  console.log('PASS CSP blocks untrusted inline JavaScript and native form submission');
  await send('POST','/goog/cdp/execute',{cmd:'Emulation.clearDeviceMetricsOverride',params:{}});
  // Deliberately stall above-the-fold artwork. The committed page must become
  // usable while the image remains held; the loader must not wait for the
  // network. The artwork still appears once the request completes.
  holdHero=true;
  heroRequested=false;
  await send('POST','/url',{url:url+'/?theme=light'});
  await until(()=>heroRequested);
  await until(()=>run("return !!document.querySelector('#top h1');"));
  const committedAt=Date.now();
  await until(()=>run("const loader=document.querySelector('#arvica-boot-loader');return !!document.querySelector('#top h1') && !document.querySelector('#root').inert && (!loader||getComputedStyle(loader).pointerEvents==='none');"),1800);
  const revealDelay=Date.now()-committedAt;
  assert.ok(revealDelay<1800,'Slow artwork must not block a committed page');
  assert.equal(await run("const img=[...document.querySelectorAll('#top img')].find(x=>x.src.includes('mascot-blue-'));return !!img && img.naturalWidth===0;"),true,'Delayed artwork must still be held at reveal');
  holdHero=false;
  await until(()=>run("const img=[...document.querySelectorAll('#top img')].find(x=>x.src.includes('mascot-blue-'));return !!img?.naturalWidth && !document.querySelector('#arvica-boot-loader');"));
  console.log('PASS page usable before delayed hero artwork arrives',revealDelay+'ms');
  assert.equal(await run("return getComputedStyle(document.querySelector('.hero-underline-draw')).animationDelay;"),'1.4s');
  console.log('PASS original 1.4s underline delay preserved');
  await until(()=>run("return innerWidth>=1000 && !!document.querySelector('#top h1') && document.querySelector('[data-arvica-entry-style]')?.media==='all';"));
  console.log('PASS desktop boot');
  // The approved cleanup applies only to Products. Verify all content is
  // still present as plain definition rows (not floating badge/cards),
  // and the interactive demo and details remain usable in both themes.
  for (const [width,height] of [[320,568],[390,844],[768,1024],[1440,900],[3840,2160]]) {
    for (const theme of ['light','dark']) {
      await send('POST','/goog/cdp/execute',{cmd:'Emulation.setDeviceMetricsOverride',params:{width,height,deviceScaleFactor:1,mobile:width<768}});
      await send('POST','/url',{url:url+'/products/?theme='+theme});
      await until(()=>run(`return location.pathname==='/products/' && location.search===${JSON.stringify('?theme='+theme)} && Boolean(document.querySelector('#product-platform')) && !document.querySelector('#arvica-boot-loader');`));
      const result=await run("const sections=['#product-platform','#product-assistants'].map(id=>document.querySelector(id));return {counts:sections.map(x=>x.querySelectorAll('.prod-orbit__info-row').length),labels:sections.map(x=>Array.from(x.querySelectorAll('.prod-orbit__info-row dt')).map(e=>e.textContent)),badges:document.querySelectorAll('.prod-orbit__index').length,overflow:[...document.querySelectorAll('.prod-orbit__info-row, .prod-orbit__info-row dd')].some(e=>e.scrollWidth>e.clientWidth+2),tabs:document.querySelectorAll('.detail-tabs [role=tab]').length,detail:sections.every(x=>x.querySelector('details summary')),art:Boolean(document.querySelector('.prod-orbit__art--crew img')),dark:document.documentElement.classList.contains('dark')};");
      assert.deepEqual(result.counts,[3,3]);
      assert.deepEqual(result.labels,[['چیست؟','برای چه کسانی؟','چرا این محصول؟'],['چیست؟','برای چه کسانی؟','چرا این محصول؟']]);
      assert.equal(result.badges,0); assert.equal(result.overflow,false);
      assert.equal(result.tabs,4); assert.equal(result.detail,true); assert.equal(result.art,true);
      assert.equal(result.dark,theme==='dark');
      await run("document.querySelectorAll('.detail-tabs [role=tab]')[3].click();document.querySelector('#product-assistants details summary').click();return true;");
      await until(()=>run("return document.querySelectorAll('.detail-tabs [role=tab]')[3].getAttribute('aria-selected')==='true' && document.querySelector('#product-assistants details').open;"));
      console.log('PASS Products editorial rows, tabs and details',width,height,theme);
    }
  }
  // Longer Persian policies must remain readable and navigable on narrow and wide screens.
  for (const [width,height] of [[320,568],[1440,900]]) {
    for (const theme of ['light','dark']) {
      await send('POST','/goog/cdp/execute',{cmd:'Emulation.setDeviceMetricsOverride',params:{width,height,deviceScaleFactor:1,mobile:width<768}});
      for (const route of ['/privacy/','/terms/','/cookies/']) {
        await send('POST','/url',{url:url+route+'?theme='+theme});
        await until(()=>run(`return location.pathname===${JSON.stringify(route)} && location.search===${JSON.stringify('?theme='+theme)} && !!document.querySelector('article nav[aria-label="راهنمای همین صفحه"]') && !document.querySelector('#arvica-boot-loader') && document.documentElement.classList.contains('dark')===${theme==='dark'};`));
        const legal=await run(`const article=document.querySelector('article:has(nav[aria-label="راهنمای همین صفحه"])');const nav=article.querySelector('nav');const links=[...nav.querySelectorAll('a')];return {sections:links.length,anchors:links.every(a=>document.getElementById(a.hash.slice(1))),overflow:[...article.querySelectorAll('section p,section li, nav')].some(e=>e.scrollWidth>e.clientWidth+2),contact:article.textContent.includes('info@arvicahealth.ir'),rtl:article.closest('[dir="rtl"]')!==null};`);
        assert.ok(legal.sections>=5);assert.equal(legal.anchors,true);assert.equal(legal.overflow,false);assert.equal(legal.contact,true);assert.equal(legal.rtl,true);
        console.log('PASS legal policy anchors, contact and RTL readability',route,width,theme);
      }
    }
  }
  // Disabled fieldset descendants and hidden honeypot must never become tab stops.
  await send('POST','/goog/cdp/execute',{cmd:'Emulation.setDeviceMetricsOverride',params:{width:1440,height:900,deviceScaleFactor:1,mobile:false}});
  await send('POST','/url',{url:url+'/products/?theme=light'});
  await until(()=>run("return location.pathname==='/products/' && !!document.querySelector('#product-platform') && !document.querySelector('#arvica-boot-loader');"));
  await run("const btn=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='درخواست دمو');if(!btn)throw new Error('no demo button');btn.click();return true;");
  await until(()=>run("return !!document.querySelector('[aria-labelledby=demo-modal-title]');"));
  const focusTrap=await run("const d=document.querySelector('[aria-labelledby=demo-modal-title]');d.querySelector('details').open=true;d.querySelectorAll('fieldset').forEach(x=>x.disabled=true);d.querySelector('button[type=submit]').disabled=true;const close=d.querySelector('button[aria-label=\"بستن فرم درخواست دمو\"]');const summary=d.querySelector('summary');const privacy=d.querySelector('a[href=\"/privacy/\"]');close.focus();const reverse=new KeyboardEvent('keydown',{key:'Tab',shiftKey:true,bubbles:true,cancelable:true});close.dispatchEvent(reverse);const reverseOk=reverse.defaultPrevented&&document.activeElement===privacy;const forward=new KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true});privacy.dispatchEvent(forward);return {reverseOk,forwardOk:forward.defaultPrevented&&document.activeElement===close,disabled:d.querySelector('#demo-description').matches(':disabled')};");
  assert.deepEqual(focusTrap,{reverseOk:true,forwardOk:true,disabled:true});
  console.log('PASS demo modal focus trap skips disabled fieldset descendants and honeypot');
  // Mock only the inquiry endpoint inside the disposable browser; no email,
  // customer record, analytics diagnostic or production request is created.
  await send('POST','/goog/cdp/execute',{cmd:'Page.addScriptToEvaluateOnNewDocument',params:{source:`(() => {
    const original=window.fetch.bind(window);
    window.__arvicaMockInquiry=0;
    window.fetch=async (input,init)=> {
      const target=typeof input==='string'?input:input instanceof Request?input.url:String(input);
      if(target==='https://inquiries.arvicahealth.ir/v1/inquiries'){
        window.__arvicaMockInquiry++;
        const data=JSON.parse(init.body);
        return new Response(JSON.stringify({ok:true,id:data.id}),{status:200,headers:{'Content-Type':'application/json'}});
      }
      return original(input,init);
    };
  })();`}});
  for(const [kind,route,theme,width,height] of [['contact','/contact/','light',390,844],['demo','/products/','dark',1440,900]]) {
    await send('POST','/goog/cdp/execute',{cmd:'Emulation.setDeviceMetricsOverride',params:{width,height,deviceScaleFactor:1,mobile:width<600}});
    await send('POST','/url',{url:url+route+'?theme='+theme});
    await until(()=>run(`return location.pathname===${JSON.stringify(route)} && !!document.querySelector('#top h1') && !document.querySelector('#arvica-boot-loader');`));
    if(kind==='demo') {
      await run("const btn=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='درخواست دمو');btn.click();return true;");
      await until(()=>run("return !!document.querySelector('[aria-labelledby=demo-modal-title]');"));
    }
    const formSelector=kind==='contact'?'form.contact-form':'[aria-labelledby=demo-modal-title] form';
    const formCheck=await run(`const f=document.querySelector(${JSON.stringify(formSelector)});return {privacy:!!f.querySelector('a[href="/privacy/"]'),notice:f.parentElement.textContent.includes('دسته‌بندی کلی دستگاه و مرورگر'),patientWarning:f.textContent.includes('پرونده')} `);
    assert.deepEqual(formCheck,{privacy:true,notice:false,patientWarning:true});
    for(const [field,value] of [['fullName','نمونه آزمایشی'],['roleTitle','مدیر آزمایشگاه'],['workEmail','test@example.invalid'],['organizationName','مجموعه آزمایشی']]){
      await run(`const e=document.getElementById(${JSON.stringify(kind+'-'+field)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));return true;`);
    }
    await run(`document.getElementById(${JSON.stringify(kind+'-topic')}).click();return true;`);
    await until(()=>run(`return !!document.querySelector('#${kind}-topic-listbox [role=option]:not([aria-disabled=true])');`));
    await run(`document.querySelector('#${kind}-topic-listbox [role=option]:not([aria-disabled=true])').click();return true;`);
    await run(`document.querySelector(${JSON.stringify(formSelector)}+' button[type=submit]').click();return true;`);
    await until(()=>run(`const s=document.querySelector('[data-inquiry-success="${kind}"]');return !!s && s.getClientRects().length>0;`));
    const success=await run(`const s=document.querySelector('[data-inquiry-success="${kind}"]');const dialog=s.closest('dialog,[role=dialog]');const rect=dialog.getBoundingClientRect();return {mock:window.__arvicaMockInquiry,icon:s.querySelectorAll('svg').length>=3,heading:document.activeElement===s.querySelector('h2'),close:!!s.querySelector('[data-inquiry-success-close]'),fits:rect.width<=innerWidth+1&&rect.height<=innerHeight+1};`);
    assert.deepEqual(success,{mock:1,icon:true,heading:true,close:true,fits:true});
    await run(`document.querySelector('[data-inquiry-success="${kind}"] [data-inquiry-success-close]').click();return true;`);
    await until(()=>run(kind==='contact'?"return !document.querySelector('#contact-success-title')?.closest('dialog')?.open && document.activeElement?.classList.contains('contact-form__result');":"return !document.querySelector('[aria-labelledby=demo-modal-title]');"));
    console.log('PASS mock-only inquiry success modal',kind,theme,width);
  }
  // Real Chromium request traces, not just the HTML's preload inventory.
  // Heavy traffic is replayed against a disposable local origin in the next
  // CI step. No load generation targets the production shared host.
  const traffic=[];
  const replayRoutes=['/','/products/','/solutions/','/about/','/contact/'];
  const routes=[...replayRoutes,'/privacy/','/terms/','/cookies/'];
  const actualTransfers=()=>run("return performance.getEntriesByType('resource').filter(e=>e.transferSize>0).map(e=>new URL(e.name)).filter(u=>u.origin===location.origin).map(u=>u.pathname);");
  const resources=()=>run("return [...new Set(performance.getEntriesByType('resource').map(e=>new URL(e.name)).filter(u=>u.origin===location.origin).map(u=>u.pathname))];");
  await send('POST','/goog/cdp/execute',{cmd:'Network.enable',params:{}});
  for(const device of ['mobile','desktop']){
    const mobile=device==='mobile';
    await send('POST','/goog/cdp/execute',{cmd:'Emulation.setDeviceMetricsOverride',params:{width:mobile?390:1440,height:mobile?844:900,deviceScaleFactor:mobile?2:1,mobile}});
    for(const route of routes){
      const slow=mobile&&route==='/';
      if(slow){
        await send('POST','/goog/cdp/execute',{cmd:'Network.emulateNetworkConditions',params:{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:75000}});
        await send('POST','/goog/cdp/execute',{cmd:'Emulation.setCPUThrottlingRate',params:{rate:4}});
      }
      await send('POST','/url',{url:url+route+'?theme=light'});
      await until(()=>run(`return location.pathname===${JSON.stringify(route)} && !!document.querySelector('#top h1') && !document.querySelector('#arvica-boot-loader') && !document.querySelector('#root').inert;`),25000);
      const first=await resources();
      const ready=await run('return Math.round(performance.now())');
      // Preserve the ready-time metric above, but allow visible artwork/font requests
      // to finish before checking the whole initial viewport payload.
      await until(()=>run("return [...document.images].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;}).every(e=>e.complete&&e.naturalWidth>0);"),25000);
      const firstTransfers=await actualTransfers();
      const metrics=await run("return {fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),lcp:Math.round(window.__arvicaLcp||0),cls:Number((window.__arvicaCls||0).toFixed(3))};");
      metrics.ready=ready;
      if(slow){
        console.log('PASS controlled slow-mobile first viewport',JSON.stringify(metrics));
        await send('POST','/goog/cdp/execute',{cmd:'Network.emulateNetworkConditions',params:{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1}});
        await send('POST','/goog/cdp/execute',{cmd:'Emulation.setCPUThrottlingRate',params:{rate:1}});
      }
      // Sweep the actual route to discover the artwork/components requested
      // when a visitor scrolls. Inactive carousels are not force-prefetched.
      const length=await run("return document.documentElement.scrollHeight;");
      const step=mobile?650:720;
      for(let y=0;y<length;y+=step){
        await run(`window.scrollTo({top:${y},behavior:'instant'});return true;`);
        await sleep(70);
      }
      await run("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});return true;");
      await sleep(750);
      const full=await resources();
      const fullTransfers=await actualTransfers();
      await checkPayload(route, device, firstTransfers, fullTransfers);
      const geometry=await run("return {overflow:document.documentElement.scrollWidth>innerWidth+2,rtl:document.documentElement.dir==='rtl',missing:[...document.images].filter(x=>x.complete&&x.currentSrc&&!x.naturalWidth).length,csp:window.__arvicaCspViolations};");
      assert.deepEqual(geometry,{overflow:false,rtl:true,missing:0,csp:[]},device+' '+route);
      await send('POST','/url',{url:url+route+'?theme=dark'});
      await until(()=>run("return location.pathname===" + JSON.stringify(route) + " && !!document.querySelector('#top h1') && !document.querySelector('#arvica-boot-loader') && document.documentElement.classList.contains('dark');"),25000);
      assert.equal(await run("return document.documentElement.scrollWidth<=innerWidth+2 && document.documentElement.dir==='rtl';"),true);
      assert.deepEqual(await run('return window.__arvicaCspViolations'),[]);
      assert.ok(first.some(p=>p.endsWith('.js'))&&full.some(p=>p.endsWith('.css')),'Missing real browser request trace');
      if(replayRoutes.includes(route)) traffic.push({device,route,first,full:[...new Set([...first,...full])],metrics});
      console.log('PASS browser traffic trace',device,route,first.length,full.length);
    }
  }
  await writeFile(resolve(process.env.RUNNER_TEMP??tmpdir(),'arvica-browser-traffic.json'),JSON.stringify(traffic));
} finally {
  holdCss=false;
  holdHero=false;
  if(session) await call('DELETE','/session/'+session).catch(()=>{});
  driver.kill();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
}

