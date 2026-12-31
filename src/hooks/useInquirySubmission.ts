import { useCallback, useRef, useState } from 'react';
import type { DemoRequestValues } from '../config/demoRequest';
import { submitInquiry, inquiryMetadata, type InquiryKind } from '../config/inquirySubmission';
import { recordInquiryResult } from '../config/posthogAnalytics';
export function useInquirySubmission(kind: InquiryKind) {
  const [status,setStatus] = useState<'idle'|'sending'|'sent'|'error'>('idle');
  const [message,setMessage] = useState('');
  const [honeypot,setHoneypot] = useState('');
  const begun=useRef(Date.now());
  const request=useRef<{id:string;fingerprint:string;metadata:ReturnType<typeof inquiryMetadata>;reportedSuccess?:boolean}|null>(null);
  const sending=useRef(false);
  const sequence=useRef(0);
  const clearStatus=useCallback(()=>{if(!sending.current){setStatus('idle');setMessage('');}},[]);
  const reset=useCallback(()=>{sequence.current++;sending.current=false;request.current=null;begun.current=Date.now();setHoneypot('');setStatus('idle');setMessage('');},[]);
  const send=async(form:DemoRequestValues)=>{
    if(sending.current)return;
    // Reuse the ID for unchanged submissions after network failures. Never store form values in browser storage.
    const fingerprint=JSON.stringify(form);
    if(!request.current||request.current.fingerprint!==fingerprint)request.current={id:crypto.randomUUID(),fingerprint,metadata:inquiryMetadata(navigator,window.innerWidth,window.location.pathname)};
    const id=request.current.id,current=++sequence.current; sending.current=true;setStatus('sending');setMessage('');
    const result=await submitInquiry(kind,form,id,honeypot,Date.now()-begun.current,request.current.metadata);
    if(sequence.current!==current)return;
    sending.current=false;
    if(result.ok){if(request.current?.id===id&&!request.current.reportedSuccess){request.current.reportedSuccess=true;recordInquiryResult(kind,'success');}setStatus('sent');setMessage('درخواست شما با موفقیت دریافت شد. از طریق اطلاعات تماسی که وارد کردید با شما در ارتباط خواهیم بود.');return;}
    recordInquiryResult(kind,result.error);
    setStatus('error');
    setMessage(result.error==='limited'?'محدودیت ارسال موقتاً فعال است. لطفاً بعداً دوباره تلاش کنید یا به info@arvicahealth.ir ایمیل بزنید.':result.error==='pending'?'وضعیت ارسال قبلی هنوز تأیید نشده است. برای جلوگیری از ارسال تکراری، لطفاً مستقیماً با info@arvicahealth.ir تماس بگیرید.':result.error==='invalid'?'اطلاعات فرم معتبر نیست. لطفاً فیلدها را بررسی کنید.':'ثبت درخواست تأیید نشد. اطلاعات شما در فرم باقی مانده است؛ لطفاً دوباره تلاش کنید یا مستقیماً به info@arvicahealth.ir ایمیل بزنید.');
    if(result.error==='conflict')request.current=null;
  };
  return {status,message,honeypot,setHoneypot,send,reset,clearStatus};
}

