export default { async fetch(request) {
  const source = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD','Cache-Control':'no-store'}});
  const origin = new URL('https://arvicahealth.ir');
  origin.pathname=source.pathname; origin.search=source.search;
  const headers=new Headers();
  for (const name of ['Accept','If-None-Match','If-Modified-Since','Range']) {
    const value=request.headers.get(name); if(value)headers.set(name,value);
  }
  // Static delivery only: no customer credentials, cookies or form payloads.
  const immutable=/^\/assets\/[A-Za-z0-9_-]+[-_][A-Za-z0-9_-]{8}\.(?:js|css|woff2?|webp|png|svg|jpe?g)$/.test(source.pathname)&&!source.search&&!request.headers.has('Range');
  const route=/^\/(?:products\/|solutions\/|about\/|contact\/|privacy\/|terms\/|cookies\/)?$/.test(source.pathname)&&!source.search&&!request.headers.has('Range');
  const ttl=immutable?31536000:route?30:0;
  const response=await fetch(origin,{method:request.method,headers,redirect:'manual',cf:ttl?{cacheEverything:true,cacheTtlByStatus:{'200-299':ttl,'300-599':0}}:{cacheTtl:0}});
  const out=new Headers(response.headers);
  if(out.has('Location')){
    const location=new URL(out.get('Location'),origin);
    if(location.origin===origin.origin){location.protocol=source.protocol;location.host=source.host;out.set('Location',location.href);}
  }
  out.set('X-ARVICA-Origin','hidata');
  out.set('Strict-Transport-Security','max-age=31536000');
  if(response.status>=400)out.set('Cache-Control','no-store');
  return new Response(response.body,{status:response.status,headers:out});
}};
