import { Check, CheckCircle2, Mail, MessageCircle, Sparkles } from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import type { InquiryKind } from '../config/inquirySubmission';

export function InquirySuccessPanel({ kind, theme, titleId, descriptionId, onClose }: {
  kind: InquiryKind;
  theme: ThemeMode;
  titleId: string;
  descriptionId: string;
  onClose: () => void;
}) {
  const isDark = theme === 'dark';
  return (
    <div data-inquiry-success={kind} dir="rtl" className="mx-auto max-w-md px-1 py-3 text-center sm:px-4 sm:py-6">
      <div className="relative mx-auto mb-5 grid h-[5.25rem] w-[5.25rem] place-items-center" aria-hidden="true">
        <span className={`absolute inset-0 rounded-[1.8rem] border ${isDark ? 'border-emerald-300/25 bg-emerald-400/10' : 'border-emerald-200 bg-emerald-50'}`} />
        <span className={`relative grid h-14 w-14 place-items-center rounded-[1.2rem] bg-emerald-600 text-white shadow-lg ${isDark ? 'shadow-emerald-950/40' : 'shadow-emerald-500/20'}`}>
          <CheckCircle2 className="h-8 w-8" strokeWidth={2} />
        </span>
        <Sparkles className={`absolute -left-2 top-1 h-6 w-6 ${isDark ? 'text-violet-300' : 'text-violet-500'}`} />
        <span className={`absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border ${isDark ? 'border-violet-300/30 bg-[#29234e] text-violet-200' : 'border-violet-200 bg-white text-violet-700'}`}><Check className="h-4 w-4" /></span>
      </div>
      <p className={`mb-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${isDark ? 'border-emerald-300/20 bg-emerald-400/10 text-emerald-200' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}><Check aria-hidden="true" className="h-3.5 w-3.5" /> ثبت موفق</p>
      <h2 id={titleId} data-autofocus tabIndex={-1} className="text-2xl font-extrabold leading-9 outline-none sm:text-3xl">
        {kind === 'demo' ? 'درخواست دمو ثبت شد!' : 'پیام شما دریافت شد!'}
      </h2>
      <p id={descriptionId} className={`mx-auto mt-2.5 max-w-sm text-sm leading-7 ${isDark ? 'text-indigo-100/80' : 'text-slate-600'}`}>
        <span aria-hidden="true">👋 </span>از ارتباط شما با آرویکا سپاسگزاریم. {kind === 'demo' ? 'تیم ما درخواست شما را بررسی می‌کند تا برای گفت‌وگوی اولیه هماهنگ شویم.' : 'تیم ما پیام شما را بررسی می‌کند و پاسخ خواهد داد.'}
      </p>
      <div className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-right ${isDark ? 'border-violet-300/20 bg-white/[0.045]' : 'border-violet-100 bg-violet-50/70'}`}>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${isDark ? 'bg-violet-400/15 text-violet-200' : 'bg-white text-violet-700'}`}>{kind === 'demo' ? <MessageCircle aria-hidden="true" className="h-5 w-5" /> : <Mail aria-hidden="true" className="h-5 w-5" />}</span>
        <div className="min-w-0">
          <p className="text-sm font-extrabold">گام بعدی</p>
          <p className={`mt-1 text-xs leading-6 ${isDark ? 'text-indigo-100/75' : 'text-slate-600'}`}>از طریق اطلاعات تماسی که وارد کردید، با شما در ارتباط خواهیم بود.</p>
        </div>
      </div>
      <button type="button" onClick={onClose} data-inquiry-success-close className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#6D39E8] to-[#35219B] px-5 py-3 text-sm font-extrabold text-white shadow-[0_12px_28px_-12px_rgba(72,40,178,0.65)] outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 motion-reduce:transition-none">
        <Check aria-hidden="true" className="h-4 w-4" /> بسیار خوب
      </button>
    </div>
  );
}
