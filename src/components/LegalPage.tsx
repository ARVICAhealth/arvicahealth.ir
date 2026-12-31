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
    subtitle: 'حریم خصوصی شما برای ما مهم است. در این صفحه توضیح می‌دهیم چه اطلاعاتی دریافت می‌کنیم، چرا به آن نیاز داریم و چگونه می‌توانید درباره آن با ما در ارتباط باشید.',
    icon: ShieldCheck,
    sections: [
      {
        id: 'scope',
        title: 'دامنه سیاست',
        body: 'این سیاست مربوط به وب‌سایت معرفی سلامت هوشمند آرویکا در نشانی‌های arvicahealth.ir و www.arvicahealth.ir است. سامانه‌های عملیاتی آزمایشگاه‌ها، پنل بیماران و دستیارهای هوشمند تابع شرایط و سیاست‌های متناسب با هر همکاری هستند. این وب‌سایت برای دریافت اطلاعات سلامت یا خدمات درمانی طراحی نشده است.',
      },
      {
        id: 'forms',
        title: 'اطلاعاتی که از شما دریافت می‌کنیم',
        body: 'هنگام ارسال فرم تماس یا درخواست دمو، اطلاعاتی را که خودتان وارد می‌کنید دریافت می‌کنیم. ارائه اطلاعات اختیاری به انتخاب شماست.',
        bullets: [
          'نام و نام خانوادگی، ایمیل کاری، نام مجموعه، سمت، موضوع درخواست و ترجیح روش تماس؛ در صورت انتخاب تماس تلفنی، شماره تماس.',
          'نوع مجموعه، شهر و توضیحات تکمیلی، در صورت ارائه.',
          'شناسه و زمان دریافت درخواست، مسیر صفحه، نوع کلی دستگاه، خانواده مرورگر و سیستم‌عامل، زبان مرورگر و دسته اندازه نمایشگر برای پیگیری و عیب‌یابی. نشانی IP و اثرانگشت دستگاه در ایمیل درخواست درج نمی‌شود.',
          'لطفاً هیچ اطلاعات پزشکی، نتیجه آزمایش، نام بیمار، شماره ملی، رمز عبور یا اطلاعات محرمانه اشخاص دیگر را وارد نکنید.',
        ],
      },
      {
        id: 'purpose',
        title: 'چرا از اطلاعات استفاده می‌کنیم؟',
        body: 'برای پاسخ به پرسش‌ها، شناخت نیاز مجموعه شما، هماهنگی جلسه یا دمو، پیگیری درخواست، بهبود تجربه وب‌سایت و جلوگیری از سوءاستفاده. ممکن است تأیید دریافت درخواست برای شما ایمیل شود. ارسال فرم به معنی ثبت‌نام در خبرنامه یا پذیرش پیام‌های تبلیغاتی نیست.',
      },
      {
        id: 'technical',
        title: 'آمار بازدید و امنیت فنی',
        body: 'برای شناخت نحوه استفاده از وب‌سایت و بهبود تجربه کاربری، آمار کلی بازدید و عملکرد صفحات را به روش بدون کوکی بررسی می‌کنیم. این آمار می‌تواند شامل تعداد تقریبی بازدیدها و بازدیدکنندگان، مسیر عمومی صفحات، منبع ارجاع، موقعیت جغرافیایی تقریبی اتصال شبکه (مانند کشور، منطقه، شهر و مختصات تقریبی در صورت دسترس بودن)، نوع دستگاه و مرورگر و شاخص‌های سرعت بارگذاری باشد. برای ارزیابی تجربه کاربری فقط باز شدن فرم دمو، تأیید دریافت درخواست یا دسته کلی خطای ارسال را نیز به شکل ناشناس ثبت می‌کنیم؛ شناسه پیگیری، ایمیل، نام و محتوای فرم وارد ابزار تحلیل نمی‌شوند.',
        bullets: [
          'برای سنجش بازدید، کوکی یا شناسه دائمی کاربر ایجاد نمی‌کنیم و متن و مقادیر فرم‌ها یا ضبط نشست را جمع‌آوری نمی‌کنیم. شناسه تصادفی بازدید فقط در حافظه موقت صفحه باقی می‌ماند و با بارگذاری مجدد تغییر می‌کند؛ بنابراین شمارش بازدیدکنندگان تقریبی است و ممکن است یک بازدیدکننده چند بار شمارش شود؛ نشانی IP در داده‌های تحلیلی رخداد ذخیره نمی‌شود. موقعیت جغرافیایی بر پایه اتصال شبکه برآورد می‌شود، ممکن است با استفاده از وی‌پی‌ان متفاوت باشد و از GPS دستگاه دریافت نمی‌شود. فعال بودن گزینه‌های حریم خصوصی مرورگر، مانند عدم ردیابی (Do Not Track) یا کنترل جهانی حریم خصوصی (Global Privacy Control)، بارگذاری تحلیل بازدید را متوقف می‌کند.',
          'زیرساخت میزبانی و شبکه ممکن است نشانی IP و سایر داده‌های فنی درخواست را برای تحویل محتوا، امنیت و عیب‌یابی پردازش کند. برای کنترل ارسال‌های خودکار از شناسه درخواست و هش‌های رمزنگاری‌شده موقت استفاده می‌شود، نه ذخیره متن پیام در پایگاه کنترل ارسال.',
          'ترجیح ظاهری روشن یا تاریک در مرورگر شما نگهداری می‌شود. جزئیات در سیاست کوکی‌ها آمده است.',
        ],
      },
      {
        id: 'providers',
        title: 'خدمات زیرساختی و دسترسی به اطلاعات',
        body: 'برای میزبانی، تحویل سریع محتوا، امنیت شبکه، تحلیل بازدید و دریافت و ارسال ایمیل‌های کاری، از خدمات ارائه‌دهندگان زیرساختی استفاده می‌کنیم. اطلاعات لازم برای انجام هر خدمت ممکن است در اختیار ارائه‌دهنده مربوط قرار گیرد و در زیرساخت داخل یا خارج از ایران پردازش شود. ایمیل تأیید دریافت درخواست نیز ممکن است از طریق خدمات ارسال ایمیل فرستاده شود.',
        bullets: ['درخواست‌های شما در صندوق کاری آرویکا برای پیگیری در دسترس افراد مسئول قرار می‌گیرد. اطلاعات فرم برای فروش یا تبلیغات شخصی‌سازی‌شده گردآوری نمی‌شود. در صورت الزام قانونی ممکن است اطلاعات لازم در اختیار مرجع صالح قرار گیرد.'],
      },
      {
        id: 'retention',
        title: 'نگهداری و حفاظت از اطلاعات',
        body: 'درخواست‌ها در صندوق ایمیل کاری برای پاسخ‌گویی و پیگیری نگهداری می‌شوند. سوابق محدودسازی ارسال به‌صورت موقت نگهداری و در درخواست‌های بعدی پس از انقضا پاک می‌شوند. مدت نگهداری گزارش‌های فنی ارائه‌دهندگان به تنظیمات و سیاست‌های آن‌ها بستگی دارد؛ برای پیام‌های کاری در حال حاضر مدت ثابت اعلام نشده است.',
        bullets: ['از ارتباط رمزگذاری‌شده، محدودسازی ارسال و کنترل دسترسی برای کاهش خطر استفاده می‌کنیم؛ این اقدامات به معنی تضمین نبود خطر در همه شرایط نیست.'],
      },
      {
        id: 'contact',
        title: 'انتخاب‌ها و ارتباط با ما',
        body: 'می‌توانید از ارسال فرم صرف‌نظر کنید یا درباره دسترسی، اصلاح یا حذف اطلاعاتی که به ما ارائه کرده‌اید درخواست خود را به info@arvicahealth.ir بفرستید. درخواست شما با توجه به امکان فنی و الزامات قانونی بررسی می‌شود. برای پرسش درباره حریم خصوصی نیز از همین نشانی استفاده کنید.',
      },
    ],
  },
  terms: {
    title: 'شرایط استفاده از وب‌سایت',
    subtitle: 'این شرایط چارچوب استفاده از وب‌سایت آرویکا، محتوای معرفی محصولات و ارسال درخواست‌های همکاری را مشخص می‌کند.',
    icon: FileText,
    sections: [
      {
        id: 'website',
        title: 'هدف و دامنه وب‌سایت',
        body: 'سلامت هوشمند آرویکا این وب‌سایت را برای معرفی پلتفرم دیجیتال آزمایشگاه و دستیارهای هوشمند متناسب با نیاز مجموعه‌های سلامت ارائه می‌کند. محتوای سایت جنبه اطلاع‌رسانی و معرفی دارد و به‌تنهایی قرارداد خرید، پیشنهاد قیمت قطعی یا تعهد به ارائه خدمت نیست.',
      },
      {
        id: 'products',
        title: 'محصولات و نحوه ارائه خدمات',
        body: 'امکانات پلتفرم و دستیارهای هوشمند با توجه به نیاز مجموعه، ماژول‌های فعال، سطح دسترسی، زیرساخت و طرح مورد توافق متفاوت است. جزئیات فنی، هزینه، زمان‌بندی، پشتیبانی، مسئولیت‌ها و شرایط پردازش داده در توافق جداگانه با هر مجموعه مشخص می‌شود.',
        bullets: ['تصاویر داشبورد، اطلاعات آماری و گفت‌وگوهای نمایشی نمونه‌های ساختگی برای توضیح تجربه کاربری هستند؛ داده زنده، وعده نتیجه یا تضمین عملکرد محسوب نمی‌شوند. قابلیت‌های معرفی‌شده به عنوان مسیر آینده به معنی عرضه فعلی نیستند.'],
      },
      {
        id: 'health',
        title: 'مرزهای پزشکی و استفاده از هوش مصنوعی',
        body: 'وب‌سایت معرفی آرویکا ابزار تشخیص، تجویز، درمان یا مشاوره پزشکی نیست. محتوای نمایشی یا خروجی دستیارهای هوشمند جایگزین قضاوت متخصص سلامت نمی‌شود. تصمیم‌های حساس و بالینی باید توسط افراد دارای صلاحیت بررسی و تأیید شوند.',
        bullets: ['در شرایط اضطراری از مسیرهای معتبر خدمات درمانی یا اورژانس استفاده کنید. در فرم تماس یا دمو هیچ پرونده، نتیجه آزمایش یا اطلاعات شناسایی‌کننده بیمار ارسال نکنید.'],
      },
      {
        id: 'demo',
        title: 'تماس، درخواست دمو و همکاری',
        body: 'با ارسال فرم، درخواست شما برای بررسی و هماهنگی به صندوق کاری آرویکا فرستاده می‌شود. لطفاً اطلاعات درست و مجاز ارائه دهید. پیام موفقیت یا ایمیل تأیید صرفاً اعلام دریافت درخواست است و به معنی رزرو قطعی جلسه، قبول سفارش یا آغاز رابطه قراردادی نیست.',
      },
      {
        id: 'acceptable-use',
        title: 'استفاده مسئولانه',
        body: 'از وب‌سایت به‌صورت قانونی و بدون ایجاد اختلال برای دیگران استفاده کنید. ارسال هرزنامه، جعل هویت، تلاش برای دسترسی غیرمجاز به اطلاعات، دور زدن کنترل‌های امنیتی و استفاده از فرم‌ها برای ارسال داده‌های محرمانه یا نامرتبط مجاز نیست. برای حفاظت از کاربران و زیرساخت ممکن است درخواست‌های مشکوک یا بیش از حد محدود شوند.',
      },
      {
        id: 'intellectual-property',
        title: 'حقوق محتوای وب‌سایت',
        body: 'نام و هویت بصری آرویکا، متن‌ها، تصاویر و طراحی‌های اختصاصی تحت حقوق صاحبان آن‌ها هستند. مشاهده و استفاده معمول از سایت برای شناخت محصولات مجاز است؛ استفاده تجاری، بازنشر یا تغییر محتوای اختصاصی به مجوز صاحب حق نیاز دارد، مگر آنچه قانون اجازه می‌دهد. حقوق محتوای متعلق به اشخاص ثالث محفوظ است.',
      },
      {
        id: 'availability',
        title: 'دسترسی و تغییرات',
        body: 'برای ارائه اطلاعات دقیق و دسترسی پایدار تلاش می‌کنیم؛ با این حال ممکن است محتوا، امکانات نمایشی یا دسترسی به سایت به دلیل به‌روزرسانی، محدودیت شبکه یا مشکلات فنی تغییر کند. این شرایط، حقوق قانونی کاربران و تعهدات مندرج در قراردادهای جداگانه را محدود نمی‌کند.',
      },
      {
        id: 'review',
        title: 'شرایط اختصاصی خدمات و ارتباط',
        body: 'این متن ناظر به استفاده از وب‌سایت عمومی است. شرایط حقوقی و مسئولیت‌های مربوط به خرید یا استفاده عملیاتی از محصولات، از جمله نحوه رسیدگی به اختلاف، در توافق مستقل با ارائه‌دهنده مشخص می‌شود. برای پرسش درباره این شرایط یا آغاز همکاری با info@arvicahealth.ir تماس بگیرید.',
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
        body: 'وب‌سایت عمومی کوکی احراز هویت یا تبلیغاتی تنظیم نمی‌کند. انتخاب حالت روشن، تاریک یا سیستمی در فضای ذخیره‌سازی محلی مرورگر نگهداری می‌شود تا در بازدیدهای بعدی اعمال شود. برای حذف آن می‌توانید داده‌های این سایت را در مرورگر پاک کنید.',
      },
      {
        id: 'hosting',
        title: 'زیرساخت و سرویس‌های بیرونی',
        body: 'خدمات میزبانی، تحویل محتوا و امنیت شبکه ممکن است برای حفاظت یا اندازه‌گیری عملکرد از داده‌های فنی و کوکی‌های ضروری استفاده کنند. وب‌سایت حساب کاربری ندارد. فرم‌های کاری اطلاعات را فقط هنگام ارسال آگاهانه کاربر به صندوق کاری آرویکا می‌فرستند.',
      },
      {
        id: 'analytics',
        title: 'آمار بازدید بدون کوکی',
        body: 'برای بررسی آمار کلی بازدید و عملکرد صفحات از روش‌های تحلیل بدون کوکی استفاده می‌کنیم. این روش‌ها کوکی یا شناسه دائمی بازدیدکننده ذخیره نمی‌کنند، نشست شما را ضبط نمی‌کنند و به متن یا مقادیر فرم‌ها دسترسی ندارند. شناسه تصادفی بازدید فقط در حافظه موقت صفحه باقی می‌ماند و با بارگذاری مجدد تغییر می‌کند؛ بنابراین شمارش بازدیدکنندگان تقریبی است. گزینه‌های عدم ردیابی یا کنترل جهانی حریم خصوصی مرورگر از بارگذاری تحلیل بازدید جلوگیری می‌کنند. با مسدود کردن تحلیل بازدید همچنان می‌توانید از وب‌سایت استفاده کنید.',
      },
      {
        id: 'future',
        title: 'اگر شیوه استفاده تغییر کند',
        body: 'اگر روش استفاده از کوکی‌ها، ذخیره‌سازی ترجیحات یا ابزار تحلیل تغییر کند، این صفحه به‌روزرسانی می‌شود تا نوع و هدف هر مورد روشن باشد.',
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
          <strong className="font-extrabold">آخرین به‌روزرسانی: ۴ دی ۱۴۰۵ (۲۵ دسامبر ۲۰۲۶).</strong>{' '}
          این راهنما فقط درباره وب‌سایت عمومی آرویکا است. شرایط اختصاصی خدمات و پردازش داده‌های سامانه‌های آزمایشگاهی در اسناد جداگانه هر همکاری مشخص می‌شود.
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
                <div className="min-w-0 break-words">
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

