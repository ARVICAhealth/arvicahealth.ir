import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';

test('CDN uses only HiData, caches immutable files and briefly caches public routes', async () => {
  const original=globalThis.fetch;
  const calls=[];
  globalThis.fetch=async(url,options)=>{
    calls.push({url:url.href,options});
    return new Response('origin',{headers:{'Cache-Control':'no-cache'}});
  };
  try {
    const r=await worker.fetch(new Request('https://www.arvicahealth.ir/assets/index-ABCD1234.js',{headers:{Cookie:'private',Authorization:'private'}}));
    assert.equal(await r.text(),'origin');
    assert.equal(r.headers.get('X-ARVICA-Origin'),'hidata');
    assert.equal(calls[0].url,'https://arvicahealth.ir/assets/index-ABCD1234.js');
    assert.equal(calls[0].options.headers.has('Cookie'),false);
    assert.equal(calls[0].options.headers.has('Authorization'),false);
    assert.equal(calls[0].options.cf.cacheTtlByStatus['200-299'],31536000);
    const route = await worker.fetch(new Request('https://www.arvicahealth.ir/products/'));
    assert.equal(route.headers.get('Cache-Control'),'no-store, max-age=0, must-revalidate');
    assert.equal(calls[1].options.cf.cacheTtlByStatus['200-299'],30);
    await worker.fetch(new Request('https://www.arvicahealth.ir/products/?release=123'));
    assert.equal(calls[2].options.cf.cacheTtl,0);
    assert.equal(calls[2].url,'https://arvicahealth.ir/products/');
    await worker.fetch(new Request('https://www.arvicahealth.ir/release-manifest.json'));
    assert.equal(calls[3].options.cf.cacheTtl,0);
    await worker.fetch(new Request('https://www.arvicahealth.ir/assets/index-ABCD1234.js',{headers:{Range:'bytes=0-99'}}));
    assert.equal(calls[4].options.cf.cacheTtl,0);
    const denied=await worker.fetch(new Request('https://www.arvicahealth.ir/',{method:'POST',body:'no'}));
    assert.equal(denied.status,405);
    assert.equal(calls.length,5);
    const blocked=await worker.fetch(new Request('https://www.arvicahealth.ir/.env?secret=private'));
    assert.equal(blocked.status,404);
    assert.equal(calls.length,5);
    assert.equal(blocked.headers.get('Cache-Control'),'no-store');
  } finally {globalThis.fetch=original;}
});
test('CDN preserves status, rejects caching errors and rewrites same-origin redirects',async()=>{
  const original=globalThis.fetch;
  try{
    globalThis.fetch=async()=>new Response('missing',{status:404,headers:{'Cache-Control':'public','Set-Cookie':'private=1','WWW-Authenticate':'Basic'}});
    const missing=await worker.fetch(new Request('https://www.arvicahealth.ir/not-found',{headers:{Accept:'text/html'}}));
    assert.equal(missing.status,404);
    assert.equal(missing.headers.has('Set-Cookie'),false);
    assert.equal(missing.headers.has('WWW-Authenticate'),false);
    assert.equal(missing.headers.get('Cache-Control'),'no-store');
    globalThis.fetch=async()=>new Response(null,{status:301,headers:{Location:'https://arvicahealth.ir/products/'}});
    const redirect=await worker.fetch(new Request('https://www.arvicahealth.ir/products'));
    assert.equal(redirect.headers.get('Location'),'https://www.arvicahealth.ir/products/');
    globalThis.fetch=async()=>new Response(null,{status:302,headers:{Location:'https://untrusted.invalid/'}});
    assert.equal((await worker.fetch(new Request('https://www.arvicahealth.ir/products'))).status,502);
  }finally{globalThis.fetch=original;}
});

test('ordinary client-only query strings reuse the edge; verification and retry bypass',async()=>{
  const original=globalThis.fetch;
  const calls=[];
  globalThis.fetch=async(url,options)=>{calls.push({url:url.href,options});return new Response('html',{headers:{'Cache-Control':'public, max-age=14400'}})};
  try{
    for(const query of ['?theme=dark','?subject=consultation','?utm_source=test']){
      const res=await worker.fetch(new Request('https://www.arvicahealth.ir/products/'+query));
      assert.equal(res.headers.get('Cache-Control'),'no-store, max-age=0, must-revalidate');
    }
    assert.ok(calls.every(c=>c.url==='https://arvicahealth.ir/products/' && c.options.cf.cacheTtlByStatus['200-299']===30));
    for(const query of ['?release=abc','?arvica-retry=1']){
      const res=await worker.fetch(new Request('https://www.arvicahealth.ir/products/'+query));
      assert.equal(res.headers.get('Cache-Control'),'no-store');
      assert.equal(calls.at(-1).options.cf.cacheTtl,0);
    }
    await worker.fetch(new Request('https://www.arvicahealth.ir/arvica-release-nonexistent?release=abc'));
    assert.equal(calls.at(-1).url,'https://arvicahealth.ir/arvica-release-nonexistent');
  }finally{globalThis.fetch=original;}
});
test('one thousand irrelevant burst requests never hit the shared origin; branded 404 stays available',async()=>{
  const original=globalThis.fetch;
  let upstream=0;
  globalThis.fetch=async(url,options)=>{upstream++;assert.equal(url.pathname,'/arvica-release-nonexistent');assert.equal(options.cf.cacheTtlByStatus['404'],30);return new Response('branded',{status:404})};
  try{
    const res=await Promise.all(Array.from({length:1000},(_,i)=>worker.fetch(new Request('https://www.arvicahealth.ir/missing-resource-'+i+'.txt'))));
    assert.ok(res.every(r=>r.status===404 && r.headers.get('Cache-Control')==='no-store'));
    assert.equal(upstream,0);
    const html=await worker.fetch(new Request('https://www.arvicahealth.ir/old-page',{headers:{Accept:'text/html'}}));
    assert.equal(html.status,404);assert.equal(await html.text(),'branded');assert.equal(upstream,1);
    assert.equal(html.headers.get('Cache-Control'),'no-store');
  }finally{globalThis.fetch=original;}
});
test('origin errors return retryable no-store responses without a separate site',async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=async()=>{throw new Error('upstream connection failed')};
  try{const res=await worker.fetch(new Request('https://www.arvicahealth.ir/'));assert.equal(res.status,503);assert.equal(res.headers.get('Retry-After'),'5');assert.equal(res.headers.get('Cache-Control'),'no-store')}
  finally{globalThis.fetch=original;}
});
