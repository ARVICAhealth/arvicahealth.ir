// Cloudflare is an edge-only proxy. It cannot serve a different build or
// forward arbitrary hosting/admin paths, form data, credentials, or queries.
const ORIGIN = 'https://arvicahealth.ir';
const ROUTE = /^\/(?:products|solutions|about|contact|privacy|terms|cookies)\/?$/;
const ASSET = /^\/assets\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:js|css|woff2?|webp|png|svg|jpe?g)$/;
const HASHED = /^\/assets\/[A-Za-z0-9_-]+[-_][A-Za-z0-9_-]{8}\.(?:js|css|woff2?|webp|png|svg|jpe?g)$/;
const PUBLIC = new Set(['/robots.txt','/sitemap.xml','/og-image.jpg','/release-manifest.json']);
const NOT_FOUND = '/arvica-release-nonexistent';
const baseline = {'X-ARVICA-Origin':'hidata','Strict-Transport-Security':'max-age=31536000','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cross-Origin-Opener-Policy':'same-origin'};
const noStore = (message,status,extra={}) => new Response(message,{status,headers:{...baseline,...extra,'Cache-Control':'no-store'}});
export default { async fetch(request) {
  const source = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') return noStore('Method not allowed',405,{Allow:'GET, HEAD'});
  const route=source.pathname==='/'||ROUTE.test(source.pathname);
  const allowed=route||ASSET.test(source.pathname)||PUBLIC.has(source.pathname);
  const origin = new URL(ORIGIN);
  // All content is static. Query parameters are consumed by the browser and
  // never needed by HiData. Their presence only disables the edge cache.
  origin.pathname=allowed?source.pathname:NOT_FOUND;
  const headers=new Headers();
  for (const name of ['Accept','If-None-Match','If-Modified-Since','Range']) {
    const value=request.headers.get(name); if(value&&allowed) headers.set(name,value);
  }
  const cacheable=allowed&&!source.search&&!request.headers.has('Range');
  const ttl=cacheable&&HASHED.test(source.pathname)?31536000:cacheable&&route&&source.pathname.endsWith('/')?30:0;
  const response=await fetch(origin,{method:request.method,headers,redirect:'manual',cf:ttl?{cacheEverything:true,cacheTtlByStatus:{'200-299':ttl,'300-599':0}}:{cacheTtl:0}});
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
  if(response.status>=400||!allowed)out.set('Cache-Control','no-store');
  const status=allowed?response.status:404;
  return new Response(response.body,{status,headers:out});
}};
