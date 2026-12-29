// Cloudflare is an edge-only proxy. It cannot serve a different build or
// forward arbitrary hosting/admin paths, form data, credentials, or queries.
const ORIGIN = 'https://arvicahealth.ir';
const ROUTE = /^\/(?:products|solutions|about|contact|privacy|terms|cookies)\/?$/;
const ASSET = /^\/assets\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:js|css|woff2?|webp|png|svg|jpe?g)$/;
const HASHED = /^\/assets\/[A-Za-z0-9_-]+[-_][A-Za-z0-9_-]{8}\.(?:js|css|woff2?|webp|png|svg|jpe?g)$/;
const PUBLIC = new Set(['/robots.txt','/sitemap.xml','/og-image.jpg','/og-image-cta.jpg','/release-manifest.json']);
const NOT_FOUND = '/arvica-release-nonexistent';
const baseline = {'X-ARVICA-Origin':'hidata','Strict-Transport-Security':'max-age=31536000','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cross-Origin-Opener-Policy':'same-origin'};
const noStore = (message,status,extra={}) => new Response(message,{status,headers:{...baseline,...extra,'Cache-Control':'no-store'}});
export default { async fetch(request) {
  const source = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') return noStore('Method not allowed',405,{Allow:'GET, HEAD'});
  const route=source.pathname==='/'||ROUTE.test(source.pathname);
  const allowed=route||ASSET.test(source.pathname)||PUBLIC.has(source.pathname);
  const versionCheck=source.searchParams.has('release')||source.searchParams.has('arvica-retry');
  // Non-navigation misses (including automated probes for private files or
  // unavailable script URLs) cannot reach HiData. Real document navigation
  // still receives the site's existing branded 404 from the sole origin.
  const branded404=!allowed&&(request.headers.get('Accept')||'').includes('text/html');
  const verified404=source.pathname===NOT_FOUND&&versionCheck;
  if(!allowed&&!branded404&&!verified404) return noStore('Not found',404);
  const origin = new URL(ORIGIN);
  // All content is static. Query parameters are consumed by the browser and
  // never needed by HiData. Ordinary UI/marketing query strings share the
  // same static edge entry; explicit release verification and artwork retry
  // still bypass cache.
  origin.pathname=allowed?source.pathname:NOT_FOUND;
  const headers=new Headers();
  for (const name of ['Accept','If-None-Match','If-Modified-Since','Range']) {
    const value=request.headers.get(name); if(value&&allowed) headers.set(name,value);
  }
  const cacheable=allowed&&!versionCheck&&!request.headers.has('Range');
  const immutable=HASHED.test(source.pathname);
  const ttl=cacheable&&immutable?31536000:cacheable&&route&&source.pathname.endsWith('/')?30:0;
  const cacheOptions=ttl?{cacheEverything:true,cacheTtlByStatus:{'200-299':ttl,'300-599':0}}:
    branded404&&!versionCheck?{cacheEverything:true,cacheTtlByStatus:{'200-403':0,'404':30,'405-599':0}}:{cacheTtl:0};
  let response;
  const controller=new AbortController();
  const deadline=setTimeout(()=>controller.abort(),12000);
  try{
    response=await fetch(origin,{method:request.method,headers,redirect:'manual',cf:cacheOptions,signal:controller.signal});
  }catch{
    return noStore('Origin temporarily unavailable',503,{'Retry-After':'5'});
  }finally{clearTimeout(deadline);}
  const out=new Headers(response.headers);
  for(const key of ['Set-Cookie','WWW-Authenticate','Proxy-Authenticate']) out.delete(key);
  if(out.has('Location')){
    const location=new URL(out.get('Location'),origin);
    if(location.origin!==origin.origin) return noStore('Origin redirect rejected',502);
    location.protocol=source.protocol;location.host=source.host;out.set('Location',location.href);
  }
  for(const [key,value] of Object.entries(baseline)) out.set(key,value);
  // CSP supplied in the built HTML limits all resource/script sources. This
  // header adds directives that cannot be enforced through meta alone.
  if(!out.has('Content-Security-Policy'))out.set('Content-Security-Policy',"frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
  // The edge TTL does not determine browser freshness. HTML must revalidate
  // and release manifests and explicit recovery requests must not be stored.
  if(response.status>=400||!allowed||versionCheck||source.pathname==='/release-manifest.json')out.set('Cache-Control','no-store');
  else if(route)out.set('Cache-Control','no-cache, max-age=0, must-revalidate');
  const status=allowed?response.status:404;
  return new Response(response.body,{status,headers:out});
}};
