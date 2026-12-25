import React from 'react';
import { ArrowLeft, Cookie, FileText, ShieldCheck } from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import type { SitePageId } from '../config/sitePages';

type LegalPageId = Extract<SitePageId, 'privacy' | 'terms' | 'cookies'>;

interface LegalSection {
  id: string;
  title: string;
  body: string;
  bullets?: string[];
}

interface LegalPageContent {
  title: string;
  subtitle: string;
  icon: typeof ShieldCheck;
  sections: LegalSection[];
}

const LEGAL_CONTENT: Record<LegalPageId, LegalPageContent> = {
  privacy: {
    title: 'سیاست حریم خصوصی',
    subtitle: 'این صفحه درباره اطلاعاتی است که ممکن است هنگام بازدید از وب‌سایت آرویکا با آن روبه‌رو شوید.',
    icon: ShieldCheck,
    sections: [
      {
        id: 'scope',
        title: 'دامنه این صفحه',
        body: 'این توضیحات فقط برای وب‌سایت معرفی آرویکا است و درباره سامانه‌های آزمایشگاهی یا وب‌سایت‌های مراکز دیگر صدق نمی‌کند. در این سایت اطلاعات بیمار، پرونده پزشکی یا نتیجه آزمایش درخواست نکنید.',
      },
      {
        id: 'forms',
        title: 'فرم‌های تماس و درخواست دمو',
        body: 'اطلاعات کاری که در فرم تماس یا درخواست دمو می‌نویسید برای پاسخ‌گویی و هماهنگی به صندوق ایمیل آرویکا ارسال می‌شود. برای تحویل پیام به صندوق کاری از سرویس ایمیل کلادفلر استفاده می‌کنیم و ممکن است تأیید دریافت درخواست را از طریق سرویس Resend به ایمیل کاری شما بفرستیم. اطلاعات فرم در ذخیره‌سازی دائمی مرورگر ثبت نمی‌شود. خبرنامه هنوز ثبت‌نام فعال ندارد.',
        bullets: ['فیلدهای فرم شامل نام، ایمیل کاری، نام مجموعه، نقش، موضوع، اطلاعات تکمیلی اختیاری و شماره تماس در صورت انتخاب تماس تلفنی است. همراه درخواست، نوع کلی دستگاه، خانواده مرورگر و سیستم‌عامل، زبان مرورگر، دسته اندازه نمایشگر، مسیر صفحه و زمان دریافت ثبت می‌شود. نشانی IP یا اثرانگشت دستگاه در ایمیل درخواست درج نمی‌شود.', 'اطلاعات سلامت، نام بیمار، شناسه ملی، پرونده یا نتیجه آزمایش را وارد نکنید.'],
      },
      {
        id: 'technical',
        title: 'داده‌های فنی و زیرساخت میزبانی',
        body: 'ترجیح نمایش روشن، تاریک یا سیستمی فقط در فضای محلی مرورگر ذخیره می‌شود. وب‌سایت روی های‌دیتا میزبانی می‌شود و مسیر www از شبکه تحویل محتوای کلادفلر استفاده می‌کند. این سرویس‌ها ممکن است داده‌های فنی مانند نشانی IP، زمان درخواست و اطلاعات مرورگر را برای تحویل، امنیت و عیب‌یابی پردازش کنند. برای آمار کلی بازدید و سنجش سرعت و تجربه کاربری از Cloudflare Web Analytics در هر دو نشانی اصلی و www استفاده می‌کنیم. این ابزار مسیر صفحات، منبع ارجاع، کشور تقریبی، دسته دستگاه و مرورگر و شاخص‌های عملکرد را به‌صورت آماری می‌سنجد؛ از کوکی، localStorage، شناسه دائمی کاربر، ضبط نشست یا محتوای فیلدهای فرم استفاده نمی‌کند. در صورت فعال بودن ترجیح Global Privacy Control یا Do Not Track مرورگر، این ابزار بارگذاری نمی‌شود. برای مقابله با ارسال خودکار، شناسه درخواست و اثر رمزنگاری‌شده موقت برای محدودکردن تعداد درخواست‌ها استفاده می‌شود؛ متن پیام در پایگاه داده محدودیت ارسال ذخیره نمی‌شود. درخواست‌ها در صندوق ایمیل کاری برای پیگیری نگهداری می‌شوند. مدت نگهداری گزارش‌های زیرساختی از کد سایت قابل تعیین نیست.',
      },
      {
        id: 'contact',
        title: 'پرسش درباره حریم خصوصی',
        body: 'برای سؤال درباره اطلاعات ارسالی و حریم خصوصی، به info@arvicahealth.ir ایمیل بزنید.',
      },
    ],
  },
  terms: {
    title: 'شرایط استفاده',
    subtitle: 'چارچوب استفاده از محتوای معرفی و پیش‌نمایش‌های این وب‌سایت را توضیح می‌دهد.',
    icon: FileText,
    sections: [
      {
        id: 'website',
        title: 'کاربری وب‌سایت',
        body: 'محتوای این وب‌سایت برای آشنایی با آرویکا و گفت‌وگو درباره نیازهای مجموعه‌های آزمایشگاهی و درمانی ارائه شده است. توضیحات عمومی سایت به‌تنهایی پیشنهاد فنی، قیمت یا توافق برای ارائه خدمت مشخصی محسوب نمی‌شود.',
      },
      {
        id: 'products',
        title: 'محصولات و پیکربندی',
        body: 'امکانات قابل ارائه به محصول، طرح و پیکربندی مورد توافق بستگی دارد. جزئیات هر همکاری باید جداگانه بررسی و تأیید شود. تصاویر داشبورد و گفت‌وگوهای نمایشی، نمونه‌های رابط هستند و نباید به‌عنوان داده زنده یا تضمین عملکرد تلقی شوند.',
      },
      {
        id: 'health',
        title: 'اطلاعات سلامت',
        body: 'این وب‌سایت ابزار تشخیص یا مشاوره پزشکی نیست. برای تصمیم‌های بالینی از محتوای نمایشی سایت استفاده نکنید و اطلاعات شناسایی‌کننده یا پزشکی را در فرم‌های آن ننویسید.',
      },
      {
        id: 'demo',
        title: 'درخواست دمو',
        body: 'فرم دمو برای درخواست گفت‌وگو و هماهنگی ارسال می‌شود. نمایش پیام دریافت موفق به معنی پذیرش درخواست توسط سامانه است، نه تأیید زمان دمو یا تعهد قراردادی.',
      },
      {
        id: 'review',
        title: 'تکمیل شرایط نهایی',
        body: 'نام حقوقی طرف ارائه‌دهنده، مسیر ارتباط رسمی، شیوه رسیدگی به اختلاف و سایر جزئیات قراردادی در این پیش‌نویس تعیین نشده‌اند. این موارد باید پیش از استفاده به‌عنوان شرایط رسمی با رویه واقعی و بازبینی حقوقی تکمیل شوند.',
      },
    ],
  },
  cookies: {
    title: 'سیاست کوکی‌ها',
    subtitle: 'وضعیت کوکی‌ها و ذخیره‌سازی مرورگر را بر اساس پیاده‌سازی فعلی سایت شرح می‌دهد.',
    icon: Cookie,
    sections: [
      {
        id: 'current-use',
        title: 'وضعیت فعلی',
        body: 'خود رابط کاربری کوکی احراز هویت یا تبلیغاتی تنظیم نمی‌کند. انتخاب روشن، تاریک یا سیستمی در فضای محلی مرورگر (localStorage) با کلید arvica-theme-preference نگهداری می‌شود تا در بازدیدهای بعدی اعمال شود. می‌توانید آن را با پاک کردن داده‌های سایت در مرورگر حذف کنید.',
      },
      {
        id: 'hosting',
        title: 'زیرساخت و سرویس‌های بیرونی',
        body: 'های‌دیتا میزبان سایت است و کلادفلر مسیر www را برای تحویل محتوا و امنیت پشتیبانی می‌کند. این زیرساخت‌ها ممکن است برای حفاظت یا اندازه‌گیری عملکرد از داده‌های فنی و کوکی‌های ضروری استفاده کنند. سایت حساب کاربری ندارد. فرم‌های کاری اطلاعات را فقط هنگام ارسال آگاهانه کاربر به صندوق کاری آرویکا می‌فرستند.',
      },
      {
        id: 'analytics',
        title: 'آمار بازدید بدون کوکی',
        body: 'Cloudflare Web Analytics در هر دو نشانی وب‌سایت برای آمار کلی صفحات و عملکرد استفاده می‌شود. این ابزار برای سنجش بازدید کوکی یا داده‌ای در localStorage ذخیره نمی‌کند، ابزار تبلیغاتی یا ضبط نشست نیست و متن یا مقادیر فرم‌ها را جمع‌آوری نمی‌کند. انتخاب Do Not Track یا Global Privacy Control در مرورگر از بارگذاری ابزار جلوگیری می‌کند. مسدود شدن ابزار تحلیل مانع استفاده از وب‌سایت نیست.',
      },
      {
        id: 'future',
        title: 'اگر شیوه استفاده تغییر کند',
        body: 'در صورت تغییر نوع کوکی، ذخیره‌سازی ترجیحات یا ابزار تحلیل، متن این صفحه باید با رفتار واقعی سایت به‌روزرسانی شود و نوع و هدف هر مورد به زبان روشن توضیح داده شود.',
      },
      {
        id: 'contact',
        title: 'اطلاعات تکمیلی',
        body: 'برای پرسش درباره داده‌های مرورگر و کوکی‌ها به info@arvicahealth.ir ایمیل بزنید.',
      },
    ],
  },
};

const POLICY_LINKS: { id: LegalPageId; label: string; href: string }[] = [
  { id: 'privacy', label: 'حریم خصوصی', href: '/privacy/' },
  { id: 'terms', label: 'شرایط استفاده', href: '/terms/' },
  { id: 'cookies', label: 'سیاست کوکی‌ها', href: '/cookies/' },
];

export const LegalPage: React.FC<{ page: LegalPageId; theme: ThemeMode; onNavigatePage: (page: LegalPageId) => void }> = ({ page, theme, onNavigatePage }) => {
  const isDark = theme === 'dark';
  const content = LEGAL_CONTENT[page];
  const PageIcon = content.icon;
  const colors = isDark
    ? {
        panel: 'border-indigo-200/10 bg-[#11102b]/78 text-indigo-50',
        muted: 'text-indigo-100/70',
        accent: 'border-violet-300/20 bg-violet-400/10 text-violet-200',
        section: 'border-indigo-200/10 bg-white/[0.035]',
        notice: 'border-amber-300/20 bg-amber-300/[0.07] text-amber-100/85',
      }
    : {
        panel: 'border-white/80 bg-white/70 text-[#17133f]',
        muted: 'text-[#545071]',
        accent: 'border-violet-200 bg-white/75 text-violet-700',
        section: 'border-violet-100 bg-white/55',
        notice: 'border-amber-200 bg-amber-50/85 text-[#73551b]',
      };

  return (
    <main dir="rtl" className="relative mx-auto w-full max-w-[1120px] px-4 pb-20 pt-8 sm:px-8 sm:pb-28 sm:pt-12">
      <article className={`relative isolate overflow-hidden rounded-[30px] border px-5 py-7 shadow-[0_32px_90px_-56px_rgba(72,54,160,0.5)] sm:rounded-[40px] sm:px-10 sm:py-10 lg:px-14 ${colors.panel}`} style={{ backdropFilter: 'blur(var(--arvica-glass-blur, 20px))', WebkitBackdropFilter: 'blur(var(--arvica-glass-blur, 20px))' }}>
        <div aria-hidden="true" className={`pointer-events-none absolute -left-20 -top-24 -z-10 h-80 w-80 rounded-full blur-3xl ${isDark ? 'bg-violet-600/16' : 'bg-violet-300/40'}`} />
        <div aria-hidden="true" className={`pointer-events-none absolute -right-28 top-[340px] -z-10 h-72 w-72 rounded-full blur-3xl ${isDark ? 'bg-cyan-600/10' : 'bg-cyan-300/20'}`} />

        <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-[760px]">
            <div className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold ${colors.accent}`}>
              <PageIcon aria-hidden="true" className="h-4 w-4" />
              <span>راهنمای وب‌سایت</span>
            </div>
            <h1 className="text-3xl font-black leading-[1.4] sm:text-4xl lg:text-[44px]">{content.title}</h1>
            <p className={`mt-3 text-base leading-8 sm:text-lg ${colors.muted}`}>{content.subtitle}</p>
          </div>
          <div aria-hidden="true" className={`flex h-20 w-20 shrink-0 items-center justify-center self-start rounded-[28px] border shadow-[0_20px_45px_-28px_rgba(97,55,214,0.6)] sm:h-24 sm:w-24 sm:self-center ${colors.accent}`}>
            <PageIcon className="h-10 w-10 sm:h-12 sm:w-12" strokeWidth={1.6} />
          </div>
        </header>

        <div className={`mt-7 rounded-2xl border px-4 py-4 text-sm leading-7 sm:px-5 ${colors.notice}`}>
          <strong className="font-extrabold">یادداشت نسخه:</strong>{' '}
          این متن بر اساس رفتار نسخه فعلی رابط کاربری تنظیم شده و پیش‌نویس است. اطلاعات مسئول وب‌سایت، مسیر تماس و جزئیات زیرساخت باید پیش از انتشار رسمی با رویه واقعی تطبیق داده و بازبینی حقوقی شوند.
        </div>

        <nav aria-label="راهنمای همین صفحه" className="mt-7 flex flex-wrap gap-2">
          {content.sections.map((section, index) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 sm:text-sm ${
                isDark
                  ? 'border-indigo-100/10 bg-white/[0.035] text-indigo-100/80 hover:border-violet-300/35 hover:bg-violet-300/10'
                  : 'border-violet-100 bg-white/55 text-[#4c4771] hover:border-violet-300 hover:bg-white'
              }`}
            >
              <span className="ml-1 opacity-60">{String(index + 1).padStart(2, '0')}</span>{section.title}
            </a>
          ))}
        </nav>

        <div className="mt-8 space-y-3 sm:mt-10 sm:space-y-4">
          {content.sections.map((section, index) => (
            <section id={section.id} key={section.id} className={`scroll-mt-8 rounded-2xl border p-5 sm:rounded-3xl sm:p-7 ${colors.section}`}>
              <div className="flex items-start gap-3 sm:gap-4">
                <span aria-hidden="true" className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${isDark ? 'bg-violet-400/15 text-violet-200' : 'bg-violet-100 text-violet-700'}`}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold leading-7 sm:text-xl">{section.title}</h2>
                  <p className={`mt-2.5 text-sm leading-7 sm:text-base sm:leading-8 ${colors.muted}`}>{section.body}</p>
                  {section.bullets && (
                    <ul className={`mt-3 list-inside list-disc space-y-2 text-sm leading-7 sm:text-base ${colors.muted}`}>
                      {section.bullets.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>

        <nav aria-label="سایر سیاست‌ها" className={`mt-8 flex flex-wrap items-center gap-2 border-t pt-6 ${isDark ? 'border-indigo-200/10' : 'border-violet-100'}`}>
          <span className={`ml-1 text-sm font-semibold ${colors.muted}`}>صفحه‌های مرتبط</span>
          {POLICY_LINKS.filter((link) => link.id !== page).map((link) => (
            <a key={link.id} href={link.href} onClick={(event) => { if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onNavigatePage(link.id); }} className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isDark ? 'border-violet-300/15 bg-white/[0.04] text-indigo-100 hover:bg-violet-300/10' : 'border-violet-100 bg-white/65 text-[#3f3477] hover:border-violet-300 hover:bg-white'}`}>
              {link.label}<ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          ))}
        </nav>
      </article>
    </main>
  );
};
