// Dedicated public inquiry intake. No mailbox/database access beyond quota records.
const ORIGINS = new Set(['https://arvicahealth.ir', 'https://www.arvicahealth.ir']);
const PATH = '/v1/inquiries';
const DESTINATION = 'info@arvicahealth.ir';
const FROM = 'ARVICA Website <website@arvicahealth.ir>';
export const SENDER_ADDRESS = 'website@arvicahealth.ir';
export const DESTINATION_ADDRESS = DESTINATION;
const TOPICS = { consultation:'Free consultation', other:'Other', 'arvica-lab':'Digital Laboratory Platform', 'ai-agents':'AI Assistants', 'diagnostic-labs':'Diagnostic laboratories', hospitals:'Hospitals', clinics:'Clinics', 'lab-networks':'Lab networks' };
const ORGANIZATIONS = new Set(['diagnostic-labs','hospitals','clinics','lab-networks']);
const PAGES = new Set(['/','/products/','/solutions/','/about/','/contact/','/privacy/','/terms/','/cookies/']);
const FIELD_LIMITS = {fullName:100,workEmail:254,organizationName:180,roleTitle:120,topic:40,organizationType:40,city:100,description:500,preferredContact:10,phone:32};
const REQUIRED = ['fullName','workEmail','organizationName','roleTitle','topic','preferredContact'];
const DAILY_LIMIT = 20;
const IP_LIMIT = 4;
const RETENTION_MS = 2 * 86400000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DEVICE = new Set(['mobile','tablet','desktop','unknown']);
const BROWSER = new Set(['Chrome','Edge','Firefox','Safari','Opera','Other','Unknown']);
const OS = new Set(['Windows','macOS','Android','iOS','Linux','Other','Unknown']);
const encoder = new TextEncoder();
function json(origin, body, status=200, extra={}) { return new Response(JSON.stringify(body), { status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",'Strict-Transport-Security':'max-age=31536000',...(ORIGINS.has(origin)?{'Access-Control-Allow-Origin':origin}:{}),...extra} }); }
const tidy = (s) => s.trim().replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/gu,'');
function boundedString(value, max) { if(typeof value!=='string'||value.length>max)return null;return tidy(value); }
function enumValue(value, set, fallback) {return typeof value==='string'&&set.has(value)?value:fallback;}
export function validate(body) {
  if(!body||typeof body!=='object'||Array.isArray(body)||typeof body.id!=='string'||!UUID.test(body.id)||!['contact','demo'].includes(body.kind)||!body.fields||typeof body.fields!=='object'||Array.isArray(body.fields))return null;
  if(typeof body.honeypot!=='string'||body.honeypot!==''||!Number.isFinite(body.elapsedMs)||body.elapsedMs<1000||body.elapsedMs>24*60*60*1000)return null;
  const fields={};for(const [key,max] of Object.entries(FIELD_LIMITS)){const v=boundedString(body.fields[key],max);if(v===null)return null;fields[key]=v;}
  if(REQUIRED.some(k=>!fields[k])||fields.fullName.length<2||fields.roleTitle.length<2||fields.organizationName.length<2||!Object.hasOwn(TOPICS,fields.topic)||fields.organizationType&&!ORGANIZATIONS.has(fields.organizationType)||!['email','phone'].includes(fields.preferredContact))return null;
  // Strict ASCII mailbox; visitor email is text-only, never passed as a sender or header by default.
  if(!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(fields.workEmail)||fields.workEmail.includes('..'))return null;
  fields.phone=fields.preferredContact==='phone'?fields.phone.replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)-(d>='۰'?0x06f0:0x0660))).replace(/[\s\-().]/g,''):'';
  if(fields.preferredContact==='phone'&&!/^(?:(?:\+?98|0)?9\d{9}|\d{8,14})$/.test(fields.phone))return null;
  if(body.kind==='demo'&&fields.description.length>300)return null;
  const m=body.metadata&&typeof body.metadata==='object'?body.metadata:{};
  const page=typeof m.page==='string'?m.page.replace(/\/?$/, '/'):'';
  const metadata={page:PAGES.has(page)?page:'/',device:enumValue(m.device,DEVICE,'unknown'),browser:enumValue(m.browser,BROWSER,'Unknown'),os:enumValue(m.os,OS,'Unknown'),language:typeof m.language==='string'&&/^[A-Za-z]{2,3}(?:-[A-Za-z]{4})?(?:-[A-Za-z]{2}|-\d{3})?$/.test(m.language)?m.language:'unknown',viewport:enumValue(m.viewport,new Set(['small','medium','large','xlarge']),'unknown')};
  return {id:body.id.toLowerCase(),kind:body.kind,fields,metadata};
}
export function createEmail(input, receivedAt) {
  const f=input.fields,m=input.metadata;
  const subject=(input.kind==='demo'?'[ARVICA IR] New demo request':'[ARVICA IR] New contact inquiry')+' #'+input.id;
  const rows=[['Submission ID',input.id],['Received (UTC)',receivedAt],['Received (Tehran)',new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'long',timeZone:'Asia/Tehran'}).format(new Date(receivedAt))],['Full name',f.fullName],['Work email',f.workEmail],['Organization',f.organizationName],['Role',f.roleTitle],['Topic',TOPICS[f.topic]],['Organization type',f.organizationType||'Not provided'],['City',f.city||'Not provided'],['Preferred contact',f.preferredContact],['Phone',f.phone||'Not provided'],['Message',f.description||'Not provided'],['Page',m.page],['Device',m.device],['Browser family',m.browser],['OS family',m.os],['Browser language',m.language],['Viewport category',m.viewport]];
  return {from:FROM,to:[DESTINATION],subject,text:rows.map(([k,v])=>`${k}: ${v}`).join('\n'),reply_to:f.workEmail};
}
async function readBounded(request,max=8192){const reader=request.body?.getReader();if(!reader)return null;let total=0;const chunks=[];try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max)return null;chunks.push(value);}const bytes=new Uint8Array(total);let pos=0;for(const c of chunks){bytes.set(c,pos);pos+=c.byteLength;}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{return null;}finally{await reader.cancel().catch(()=>{});}}
const hex=(bytes)=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
async function hmac(key,value){const k=await crypto.subtle.importKey('raw',encoder.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',k,encoder.encode(value)));}
// An isolated D1 database stores only expiring keyed hashes, rate counts and request IDs; no message bodies.
// Log only bounded operational categories and aggregate counts, never request
// IDs, IPs, email, payloads, exception objects or provider response bodies.
function defaultReport(event) { console.warn(JSON.stringify(event)); }
function safeReport(report,event) { try { report(event); } catch { /* telemetry cannot block delivery */ } }
async function reportDailyQuota(env,day,scope,report) {
  try {
    const table=scope==='confirmation'?'confirmations':'submissions';
    const row=await env.QUOTA.prepare(`SELECT COUNT(*) AS used FROM ${table} WHERE day=?`).bind(day).first();
    const used=Number(row?.used);
    // At most five warnings after accepted reservations per quota/day.
    if(Number.isSafeInteger(used)&&used>=Math.ceil(DAILY_LIMIT*0.8)&&used<=DAILY_LIMIT){
      safeReport(report,{event:'arvica_inquiry_quota',scope,used,limit:DAILY_LIMIT,threshold:used===DAILY_LIMIT?'exhausted':'near_limit'});
    }
  } catch { /* failed observability read is not a failed inquiry */ }
}
async function claim(env,input,ip,now,report){
  const day=now.slice(0,10),hash=await hmac(env.RATE_KEY,JSON.stringify(input)),ipKey=await hmac(env.RATE_KEY,day+'|'+ip);
  const existing=await env.QUOTA.prepare('SELECT digest,status,created_at FROM submissions WHERE id=?').bind(input.id).first();
  if(existing){if(Date.parse(now)-Number(existing.created_at)>RETENTION_MS)return 'expired';if(existing.digest!==hash)return 'conflict';if(existing.status==='sent')return 'sent';if(existing.status==='limited')return 'limited';return 'waiting';}
  // A single conditional INSERT is atomic in D1. Every reserved ID counts against the limits;
  // denied IDs are never inserted and can never bypass the quota on retry.
  await env.QUOTA.prepare('DELETE FROM submissions WHERE created_at < ?').bind(Date.parse(now)-RETENTION_MS).run();
  const inserted=await env.QUOTA.prepare(`INSERT INTO submissions(id,digest,status,created_at,day,ip_key)
    SELECT ?,?,'claimed',?,?,? WHERE
      (SELECT COUNT(*) FROM submissions WHERE day=?)<${DAILY_LIMIT} AND
      (SELECT COUNT(*) FROM submissions WHERE day=? AND ip_key=?)<${IP_LIMIT}
    ON CONFLICT(id) DO NOTHING RETURNING id`).bind(input.id,hash,Date.parse(now),day,ipKey,day,day,ipKey).all();
  if(!inserted.results.length){const duplicate=await env.QUOTA.prepare('SELECT digest,status FROM submissions WHERE id=?').bind(input.id).first();if(duplicate)return duplicate.digest!==hash?'conflict':duplicate.status==='sent'?'sent':'waiting';return 'limited';}
  await reportDailyQuota(env,day,'inquiry',report);
  return {state:'new',receivedAt:now};
}
// Stable, safe MIME envelope; message contents are base64-encoded, never introduced into headers.
export function createMime(input, now) {
  const message=createEmail(input,now);
  const bytes=encoder.encode(message.text);
  const body=btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')).match(/.{1,76}/g)?.join('\r\n')||'';
  return [`From: ${message.from}`,`To: ${DESTINATION}`,`Reply-To: ${message.reply_to}`,`Subject: ${message.subject}`,`Date: ${new Date(now).toUTCString()}`,`Message-ID: <inquiry-${input.id}@arvicahealth.ir>`,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',body,''].join('\r\n');
}
// Cloudflare Email Routing does not offer an idempotency key. A claimed submission
// is never automatically sent again after an ambiguous outcome, avoiding duplicate mail.
async function deliver(){throw new Error('Email delivery binding missing');}
async function reserveConfirmation(env,input,now,report){
  if(!env.RESEND_API_KEY)return false;
  const day=now.slice(0,10),key=await hmac(env.RATE_KEY,'confirmation|'+day+'|'+input.fields.workEmail.toLowerCase());
  await env.QUOTA.prepare('DELETE FROM confirmations WHERE created_at < ?').bind(Date.parse(now)-RETENTION_MS).run();
  const inserted=await env.QUOTA.prepare(`INSERT INTO confirmations(id,day,email_key,created_at) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM confirmations WHERE day=?)<${DAILY_LIMIT} ON CONFLICT DO NOTHING RETURNING id`).bind(input.id,day,key,Date.parse(now),day).all();
  const reserved=inserted.results.length===1;
  if(reserved)await reportDailyQuota(env,day,'confirmation',report);
  return reserved;
}
export function createHandler({reserve=claim,send=deliver,confirm=async()=>false,claimConfirmation=reserveConfirmation,report=defaultReport,markSent=async(env,id)=>env.QUOTA.prepare("UPDATE submissions SET status='sent' WHERE id=?").bind(id).run(),now=()=>new Date().toISOString()}={}){return {async fetch(request,env){const origin=request.headers.get('Origin')||'',url=new URL(request.url);if(url.pathname!==PATH||url.search)return json(origin,{error:'not_found'},404);if(!ORIGINS.has(origin))return json(origin,{error:'origin_denied'},403);if(request.method==='OPTIONS'){if(request.headers.get('Access-Control-Request-Method')!=='POST')return json(origin,{error:'method'},405);return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600','Vary':'Origin','Cache-Control':'no-store'}});}if(request.method!=='POST')return json(origin,{error:'method'},405,{Allow:'POST, OPTIONS'});if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||'')||Number(request.headers.get('Content-Length')||0)>8192)return json(origin,{error:'invalid'},400);if(!env?.NOTIFY||!env?.RATE_KEY||!env?.QUOTA)return json(origin,{error:'unavailable'},503);const input=validate(await readBounded(request));if(!input)return json(origin,{error:'invalid'},400);const ip=request.headers.get('CF-Connecting-IP');if(!ip)return json(origin,{error:'unavailable'},503);try{const receivedAt=now();const reservation=await reserve(env,input,ip,receivedAt,report);const state=typeof reservation==='string'?reservation:reservation.state;const timestamp=typeof reservation==='string'?receivedAt:reservation.receivedAt;if(state==='sent')return json(origin,{ok:true,id:input.id});if(state==='conflict'||state==='expired')return json(origin,{error:'conflict'},409);if(state==='limited')return json(origin,{error:'limited'},429,{'Retry-After':'3600'});if(state==='waiting')return json(origin,{error:'pending'},503,{'Retry-After':'60'});if(state!=='new')return json(origin,{error:'unavailable'},503);try{if(!await send(env,input,timestamp))throw new Error('delivery');}catch{safeReport(report,{event:'arvica_inquiry_issue',stage:'internal_delivery'});return json(origin,{error:'unavailable'},503);}try{await markSent(env,input.id);}catch{safeReport(report,{event:'arvica_inquiry_issue',stage:'record_delivery'});return json(origin,{error:'unavailable'},503);}try{if(await claimConfirmation(env,input,timestamp,report)&&!await confirm(env,input))safeReport(report,{event:'arvica_inquiry_issue',stage:'confirmation_delivery'});}catch{safeReport(report,{event:'arvica_inquiry_issue',stage:'confirmation_delivery'});/* The inquiry is already delivered; optional receipt cannot invalidate it. */}return json(origin,{ok:true,id:input.id});}catch{return json(origin,{error:'unavailable'},503);}}};}
export default createHandler();

