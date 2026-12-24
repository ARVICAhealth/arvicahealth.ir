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
    await worker.fetch(new Request('https://www.arvicahealth.ir/products/'));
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
    assert.equal(calls[5].url,'https://arvicahealth.ir/arvica-release-nonexistent');
    assert.equal(blocked.headers.get('Cache-Control'),'no-store');
  } finally {globalThis.fetch=original;}
});
test('CDN preserves status, rejects caching errors and rewrites same-origin redirects',async()=>{
  const original=globalThis.fetch;
  try{
    globalThis.fetch=async()=>new Response('missing',{status:404,headers:{'Cache-Control':'public','Set-Cookie':'private=1','WWW-Authenticate':'Basic'}});
    const missing=await worker.fetch(new Request('https://www.arvicahealth.ir/not-found'));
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
