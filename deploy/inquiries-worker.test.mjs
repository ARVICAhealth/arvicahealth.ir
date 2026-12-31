import {createConfirmation} from './inquiry-confirmation.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {createHandler,validate,createEmail,createMime} from './inquiries-worker.mjs';
const env={NOTIFY:{},RATE_KEY:'test-rate-key',QUOTA:{}};const origin='https://arvicahealth.ir';const id='00000000-0000-4000-8000-000000000001';
const fields={fullName:'نام آزمایشی',workEmail:'test@example.com',organizationName:'Example Lab',roleTitle:'Lab Manager',topic:'arvica-lab',organizationType:'diagnostic-labs',city:'Tehran',description:'Synthetic test; no patient data.',preferredContact:'email',phone:''};
const payload={id,kind:'contact',fields,honeypot:'',elapsedMs:2000,metadata:{page:'/contact/',device:'mobile',browser:'Chrome',os:'Android',language:'fa-IR',viewport:'small',ip:'1.2.3.4',userAgent:'untrusted'}};
const req=(body=payload,extra={},url='https://inquiries.arvicahealth.ir/v1/inquiries')=>new Request(url,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1',...extra},body:JSON.stringify(body)});

test('accepts demo requests with each optional organization type, city and Persian description', () => {
  for (const organizationType of ['diagnostic-labs', 'hospitals', 'clinics', 'lab-networks']) {
    const input = validate({
      ...payload,
      kind: 'demo',
      fields: { ...fields, organizationType, city: 'تهران', description: 'لطفاً برای هماهنگی دمو تماس بگیرید.' },
    });
    assert.ok(input);
    assert.equal(input.fields.organizationType, organizationType);
    assert.equal(input.fields.city, 'تهران');
  }
  assert.equal(validate({ ...payload, kind: 'demo', fields: { ...fields, city: 'ش'.repeat(101) } }), null);
});
test('validated email has fixed sender and recipient, genuine reply-to and no sensitive technical identifiers',()=>{const input=validate(payload);assert.ok(input);assert.deepEqual(Object.keys(input.metadata),['page','device','browser','os','language','viewport']);const m=createEmail(input,'2026-12-25T12:00:00.000Z');assert.deepEqual(m.to,['info@arvicahealth.ir']);assert.match(m.from,/website@arvicahealth\.ir/);assert.equal(m.reply_to,fields.workEmail);assert.match(m.text,/Received \(Tehran\)/);assert.match(m.text,/Device: mobile/);assert.ok(!m.text.includes('1.2.3.4'));assert.ok(!m.text.includes('untrusted'));assert.notEqual(createEmail({...input,kind:'demo'},'2026-12-25T12:00:00Z').subject,m.subject);});
test('rejects invalid required/enum fields, CRLF email, bot honeypot and oversized text',()=>{for(const b of [{...payload,id:'bad'},{...payload,honeypot:'spam'},{...payload,elapsedMs:10},{...payload,fields:{...fields,topic:'unknown'}},{...payload,fields:{...fields,workEmail:'a@x.com\r\nBcc:x@y.com'}},{...payload,fields:{...fields,description:'x'.repeat(501)}},{...payload,kind:'demo',fields:{...fields,description:'x'.repeat(301)}},{...payload,fields:{...fields,preferredContact:'phone',phone:'abc'}}])assert.equal(validate(b),null);});
test('discards unused telephone field and normalizes Persian phone digits',()=>{assert.equal(validate({...payload,fields:{...fields,phone:'09123456789'}}).fields.phone,'');assert.equal(validate({...payload,fields:{...fields,preferredContact:'phone',phone:'۰۹۱۲۳۴۵۶۷۸۹'}}).fields.phone,'09123456789');});
test('fail closed origin/method/type/length and unconfigured worker; no send',async()=>{let sends=0;const h=createHandler({reserve:async()=>{throw Error('should not reserve')},send:async()=>++sends});assert.equal((await h.fetch(req(payload,{Origin:'https://evil.example'}),env)).status,403);assert.equal((await h.fetch(req(payload,{'Content-Type':'text/plain'}),env)).status,400);assert.equal((await h.fetch(req(payload,{'Content-Length':'100000'}),env)).status,400);assert.equal((await h.fetch(req(payload,{},'https://inquiries.arvicahealth.ir/v1/inquiries?secret=x'),env)).status,404);assert.equal((await h.fetch(req(),{})).status,503);assert.equal(sends,0);});
test('preflight only for approved origin and POST, responses are uncached',async()=>{const h=createHandler();const r=await h.fetch(new Request('https://inquiries.arvicahealth.ir/v1/inquiries',{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST'}}),env);assert.equal(r.status,204);assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);assert.equal(r.headers.get('Cache-Control'),'no-store');});
test('only report success after provider accepts and idempotency state stored',async()=>{let sent=0,marked=0;const h=createHandler({reserve:async()=>({state:'new',receivedAt:'2026-12-25T12:00:00Z'}),send:async(_,input,when)=>{assert.equal(input.id,id);assert.equal(when,'2026-12-25T12:00:00Z');sent++;return true},markSent:async()=>{marked++}});const r=await h.fetch(req(),env);assert.equal(r.status,200);assert.deepEqual(await r.json(),{ok:true,id});assert.equal(sent,1);assert.equal(marked,1);});
test('quota, pending, conflicts, and duplicate successes do not send',async()=>{for(const [state,expected] of [['limited',429],['waiting',503],['conflict',409],['sent',200]]){const h=createHandler({reserve:async()=>state,send:async()=>{throw Error('unexpected')}});assert.equal((await h.fetch(req(),env)).status,expected);}});
test('delivery failure does not falsely confirm',async()=>{let marked=false;const h=createHandler({reserve:async()=>({state:'new',receivedAt:'2026-12-25T12:00:00Z'}),send:async()=>false,markSent:async()=>{marked=true}});const r=await h.fetch(req(),env);assert.equal(r.status,503);assert.equal(marked,false);assert.equal((await r.json()).error,'unavailable');});

test('MIME includes fixed envelope, unique ID and safe base64-encoded body',()=>{const input=validate(payload);const mime=createMime(input,'2026-12-25T12:00:00Z');const [head,body]=mime.split('\r\n\r\n');assert.match(head,/To: info@arvicahealth\.ir/);assert.match(head,/Message-ID: <inquiry-/);assert.ok(!head.includes('نام آزمایشی'));assert.equal(Buffer.from(body.replace(/\r\n/g,''),'base64').toString('utf8'),createEmail(input,'2026-12-25T12:00:00Z').text);});

test('confirmation includes official inline logo, fixed reply-to, no submitted text or metadata and RTL formatting',()=>{const input=validate(payload);const message=createConfirmation(input);assert.deepEqual(message.to,[fields.workEmail]);assert.equal(message.reply_to,'info@arvicahealth.ir');assert.match(message.html,/dir="rtl"/);assert.match(message.html,/cid:arvica-logo/);assert.equal(message.attachments[0].content_id,'arvica-logo');assert.equal(Buffer.from(message.attachments[0].content,'base64').subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.ok(!message.text.includes(fields.description));assert.ok(!message.html.includes(fields.fullName));assert.ok(!message.html.includes('Android'));});
test('optional confirmation runs only after internal delivery and never invalidates intake',async()=>{const events=[];const h=createHandler({reserve:async()=>({state:'new',receivedAt:'2026-12-25T12:00:00Z'}),send:async()=>{events.push('internal');return true},markSent:async()=>{events.push('stored')},claimConfirmation:async()=>{events.push('claim');return true},confirm:async()=>{events.push('external');throw Error('quota')}});assert.equal((await h.fetch(req(),env)).status,200);assert.deepEqual(events,['internal','stored','claim','external']);});

test('actual SQLite schema enforces per-IP, global and confirmation recipient limits, and duplicates are not resent',async()=>{
  const {DatabaseSync}=await import('node:sqlite');
  const {readFileSync}=await import('node:fs');
  const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('./inquiries-schema.sql',import.meta.url),'utf8'));
  const QUOTA={prepare(sql){return {bind(...args){const s=db.prepare(sql);return {first:async()=>s.get(...args)||null,all:async()=>({results:s.all(...args)}),run:async()=>s.run(...args)}}}}};
  const configured={NOTIFY:{},QUOTA,RATE_KEY:'test-hmac-key',RESEND_API_KEY:'not-a-live-key'};
  let sent=0,confirmations=0;const alerts=[];
  const h=createHandler({report:event=>alerts.push(event),now:()=> '2026-12-25T12:00:00.000Z',send:async()=>{sent++;return true},confirm:async()=>{confirmations++;return true}});
  const submission=(i,ip,email='test@example.com')=>req({...payload,id:`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`,fields:{...fields,workEmail:email}},{'CF-Connecting-IP':ip});
  for(let i=1;i<=4;i++)assert.equal((await h.fetch(submission(i,'192.0.2.1'),configured)).status,200);
  assert.equal((await h.fetch(submission(5,'192.0.2.1'),configured)).status,429);
  assert.equal((await h.fetch(submission(1,'192.0.2.1'),configured)).status,200);
  assert.equal(sent,4);assert.equal(confirmations,1);
  for(let i=6;i<=21;i++)assert.equal((await h.fetch(submission(i,`192.0.2.${i}`,`test${i}@example.com`),configured)).status,200);
  assert.equal((await h.fetch(submission(22,'192.0.2.22'),configured)).status,429);
  assert.equal(sent,20);assert.equal(confirmations,17);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM submissions').get().n,20);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM confirmations').get().n,17);
  assert.ok(alerts.some(e=>e.scope==='inquiry'&&e.used===16&&e.threshold==='near_limit'));
  assert.ok(alerts.some(e=>e.scope==='inquiry'&&e.used===20&&e.threshold==='exhausted'));
  assert.ok(alerts.some(e=>e.scope==='confirmation'&&e.used===16));
  assert.equal(alerts.filter(e=>e.scope==='inquiry').length,5);
  assert.doesNotMatch(JSON.stringify(alerts),/test@example|192\\.0\\.2|00000000/);
  const later=createHandler({report:()=>{},now:()=> '2026-12-28T12:00:00.000Z',send:async()=>{throw Error('expired ID must never send')}});
  assert.equal((await later.fetch(submission(1,'192.0.2.1'),configured)).status,409);
  db.close();
});

test('malformed structured submission IDs fail closed without throwing or reserving quota',async()=>{
  for(const bad of [[id],{id},null,1,true,[],{},'bad']){
    assert.equal(validate({...payload,id:bad}),null);
    const h=createHandler({reserve:async()=>{throw Error('must not reserve')},send:async()=>{throw Error('must not send')}});
    assert.equal((await h.fetch(req({...payload,id:bad}),env)).status,400);
  }
  assert.equal(validate({...payload,metadata:{...payload.metadata,language:'en-x-secret'}}).metadata.language,'unknown');
});

test('aggregate operational failure signals contain no inquiry identifiers or provider content',async()=>{
  const reports=[];
  const h=createHandler({report:event=>reports.push(event),reserve:async()=>({state:'new',receivedAt:'2026-12-25T12:00:00Z'}),send:async()=>{throw Error('secret workEmail test@example.com '+id)}});
  assert.equal((await h.fetch(req(),env)).status,503);
  assert.deepEqual(reports,[{event:'arvica_inquiry_issue',stage:'internal_delivery'}]);
  const receiptReports=[];
  const success=createHandler({report:event=>receiptReports.push(event),reserve:async()=>({state:'new',receivedAt:'2026-12-25T12:00:00Z'}),send:async()=>true,markSent:async()=>{},claimConfirmation:async()=>true,confirm:async()=>false});
  assert.equal((await success.fetch(req(),env)).status,200);
  assert.deepEqual(receiptReports,[{event:'arvica_inquiry_issue',stage:'confirmation_delivery'}]);
  const noisy=createHandler({report:()=>{throw Error('log sink offline')},reserve:async()=>({state:'new',receivedAt:'2026-12-25T12:00:00Z'}),send:async()=>false});
  assert.equal((await noisy.fetch(req(),env)).status,503);
});

