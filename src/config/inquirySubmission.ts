import type { DemoRequestValues } from './demoRequest';
import { getSitePagePath, resolveSitePage } from './sitePages';
export type InquiryKind = 'contact' | 'demo';
const ENDPOINT = 'https://inquiries.arvicahealth.ir/v1/inquiries';
export type InquiryResult = { ok: true; id: string } | { ok: false; error: 'limited' | 'invalid' | 'pending' | 'unavailable' | 'conflict' };
export function inquiryMetadata(nav: Pick<Navigator, 'userAgent' | 'language' | 'maxTouchPoints'>, width: number, pathname: string) {
  const ua = nav.userAgent;
  const os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && nav.maxTouchPoints > 1) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Macintosh|Mac OS X/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'Other';
  const browser = /Edg(?:A|iOS)?\//i.test(ua) ? 'Edge' : /OPR\/|Opera/i.test(ua) ? 'Opera' : /Firefox|FxiOS/i.test(ua) ? 'Firefox' : /Chrome|CriOS/i.test(ua) ? 'Chrome' : /Safari/i.test(ua) ? 'Safari' : 'Other';
  const device = /iPad/i.test(ua) || (os === 'iOS' && !/iPhone|iPod/i.test(ua)) || (os === 'Android' && !/Mobile/i.test(ua)) ? 'tablet' : /Mobile|iPhone|iPod/i.test(ua) ? 'mobile' : ua ? 'desktop' : 'unknown';
  const route=resolveSitePage(pathname);
  const language=/^[A-Za-z]{2,3}(?:-[A-Za-z]{4})?(?:-[A-Za-z]{2}|-\d{3})?$/.test(nav.language || '') ? nav.language : 'unknown';
  return { page: route === 'notfound' ? '/' : getSitePagePath(route), device, browser, os, language, viewport: width < 640 ? 'small' : width < 1024 ? 'medium' : width < 1600 ? 'large' : 'xlarge' };
}
export async function submitInquiry(kind: InquiryKind, form: DemoRequestValues, id: string, honeypot: string, elapsedMs: number, metadata = inquiryMetadata(navigator, window.innerWidth, window.location.pathname)): Promise<InquiryResult> {
  try {
    const payload = { kind, id, fields: {...form, phone: form.preferredContact === 'phone' ? form.phone : ''}, honeypot, elapsedMs, metadata };
    const result = await fetch(ENDPOINT, { method: 'POST', mode:'cors', credentials:'omit', cache:'no-store', redirect:'error', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload), signal: AbortSignal.timeout(25000) });
    const body = await result.json();
    if (result.ok && body.ok === true && body.id === id) return {ok:true,id};
    if (['limited','invalid','pending','conflict'].includes(body.error)) return {ok:false,error:body.error};
    return {ok:false,error:'unavailable'};
  } catch { return {ok:false,error:'unavailable'}; }
}

