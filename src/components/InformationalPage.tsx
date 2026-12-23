import React from 'react';
import { ArrowLeft, ArrowRight, Mail, Sparkles } from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import type { SitePageId } from '../config/sitePages';

interface InformationalPageProps {
  page: Extract<SitePageId, 'about' | 'contact'>;
  theme: ThemeMode;
  onRequestDemo: () => void;
}

export const InformationalPage: React.FC<InformationalPageProps> = ({ page, theme, onRequestDemo }) => {
  const isDark = theme === 'dark';
  const isAbout = page === 'about';

  return (
    <main dir="rtl" className="mx-auto flex min-h-[68svh] w-full max-w-[1120px] items-center px-5 py-16 sm:px-8 sm:py-24">
      <section
        aria-labelledby="information-page-title"
        className={`relative isolate w-full overflow-hidden rounded-[30px] border px-6 py-10 shadow-[0_28px_80px_-56px_rgba(75,54,170,0.5)] sm:rounded-[40px] sm:px-12 sm:py-14 lg:px-16 ${
          isDark
            ? 'border-violet-300/15 bg-[#12102e]/75 text-indigo-50'
            : 'border-white/80 bg-white/65 text-[#17133f]'
        }`}
        style={{ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' }}
      >
        <div aria-hidden="true" className={`pointer-events-none absolute -left-20 -top-24 -z-10 h-72 w-72 rounded-full blur-3xl ${isDark ? 'bg-violet-600/15' : 'bg-violet-300/30'}`} />
        <div className={`mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold ${isDark ? 'border-violet-300/20 bg-violet-400/10 text-violet-200' : 'border-violet-200 bg-white/80 text-violet-700'}`}>
          {isAbout ? <Sparkles aria-hidden="true" className="h-4 w-4" /> : <Mail aria-hidden="true" className="h-4 w-4" />}
          <span>{isAbout ? 'درباره آرویکا' : 'ارتباط با آرویکا'}</span>
        </div>

        <h1 id="information-page-title" className="max-w-[760px] text-3xl font-black leading-[1.45] sm:text-4xl lg:text-5xl">
          {isAbout ? 'زیرساخت دیجیتال برای آزمایشگاه‌های آینده' : 'آینده کاری مجموعه‌تان را با هم ترسیم کنیم'}
        </h1>
        <p className={`mt-5 max-w-[760px] text-base leading-8 sm:text-lg sm:leading-9 ${isDark ? 'text-indigo-100/75' : 'text-[#49456c]'}`}>
          {isAbout
            ? 'آرویکا زیرساخت دیجیتال آزمایشگاه و دستیارهای هوشمندِ متناسب با گردش‌کار را کنار هم می‌چیند؛ تا کارهای منتخب قابلیت خودکارسازی پیدا کنند و تیم بتواند با تمرکز بیشتر، تجربه‌ای منسجم‌تر برای مراجعان بسازد. مسیر هر مجموعه، از آزمایشگاه مستقل تا شبکه‌های بزرگ‌تر، با توجه به اندازه و نیازهای خودش طراحی می‌شود.'
            : 'هر آزمایشگاه، کلینیک و مجموعه درمانی مسیر کاری خودش را دارد. در جلسه دمو می‌توان نیازها، کارهای تکراری و فرصت‌های بهره‌گیری از زیرساخت دیجیتال و هوش مصنوعی را مرور کرد. فرم فعلی پیش‌نمایش محلی است و اطلاعات را ارسال یا ذخیره نمی‌کند.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRequestDemo}
            data-signature-button="primary"
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-l from-[#6D39E8] to-[#35219B] px-6 py-3 text-sm font-bold text-white shadow-[0_12px_28px_-12px_rgba(72,40,178,0.65)] transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
          >
            <span>درخواست دمو</span>
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          <a
            href={isAbout ? '/products/' : '/'}
            data-signature-button="secondary"
            className={`inline-flex min-h-12 items-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${
              isDark
                ? 'border-indigo-200/25 text-indigo-100 hover:bg-white/5'
                : 'border-violet-200 bg-white/45 text-[#282255] hover:bg-white/80'
            }`}
          >
            <span>{isAbout ? 'مشاهده محصولات' : 'بازگشت به خانه'}</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
        </div>
      </section>
    </main>
  );
};
