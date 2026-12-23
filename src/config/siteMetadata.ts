import { getSitePagePath, SITE_PAGE_TITLES, type SitePageId } from './sitePages.ts';

const ORIGIN = 'https://arvicahealth.ir';

const DESCRIPTIONS: Record<SitePageId, string> = {
  home: 'آرویکا زیرساخت دیجیتال آزمایشگاه و دستیارهای هوشمند را متناسب با گردش‌کار و نیاز هر مجموعه کنار هم می‌چیند.',
  products: 'پلتفرم دیجیتال آزمایشگاه و دستیارهای هوشمند آرویکا را برای پذیرش، ارجاع و پیگیری درخواست‌ها ببینید.',
  solutions: 'ببینید آزمایشگاه‌ها، مراکز درمانی و شبکه‌های ارجاع چطور می‌توانند گردش‌کارشان را با آرویکا یکپارچه کنند.',
  about: 'با آرویکا و رویکرد تیم آن به طراحی نرم‌افزار برای گردش‌کار آزمایشگاه‌ها آشنا شوید.',
  contact: 'برای گفت‌وگو درباره نیاز آزمایشگاه یا مرکز درمانی و آشنایی با آرویکا، به صفحه تماس بروید.',
  privacy: 'اطلاعات مربوط به حریم خصوصی و نحوه پردازش داده‌ها در وب‌سایت آرویکا را بخوانید.',
  terms: 'شرایط استفاده از وب‌سایت آرویکا و حدود استفاده از محتوای آن را بخوانید.',
  cookies: 'راهنمای آرویکا درباره کوکی‌ها و ذخیره تنظیمات مرورگر را بخوانید.',
  notfound: 'صفحه موردنظر در وب‌سایت آرویکا پیدا نشد.',
};

export function getSiteMetadata(page: SitePageId) {
  return {
    title: SITE_PAGE_TITLES[page],
    description: DESCRIPTIONS[page],
    url: `${ORIGIN}${getSitePagePath(page)}`,
    noIndex: page === 'notfound',
  };
}
