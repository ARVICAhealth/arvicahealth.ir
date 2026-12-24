export default { async fetch(request, env) {
  const url = new URL(request.url);
  const reserved = ['/404','/404/','/404.html'].includes(url.pathname);
  if (reserved) { url.pathname = '/__arvica_reserved_not_found__'; url.search = ''; }
  const response = await env.ASSETS.fetch(new Request(url, request));
  if (reserved || response.status === 404) {
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'no-store');
    headers.set('X-Robots-Tag', 'noindex');
    return new Response(response.body, {status:404,headers});
  }
  return response;
} };
