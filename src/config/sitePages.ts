export type SitePageId = 'home' | 'products' | 'solutions' | 'about' | 'contact' | 'privacy' | 'terms' | 'cookies' | 'notfound';

/** Every route the site serves, in navigation order. */
export const SITE_PAGE_IDS: readonly SitePageId[] = ['home', 'products', 'solutions', 'about', 'contact', 'privacy', 'terms', 'cookies'];

const PAGE_PATHS: Record<SitePageId, string> = {
  home: '/',
  products: '/products/',
  solutions: '/solutions/',
  about: '/about/',
  contact: '/contact/',
  privacy: '/privacy/',
  terms: '/terms/',
  cookies: '/cookies/',
  notfound: '/404/',
};

export function resolveSitePage(pathname: string): SitePageId {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  switch (normalizedPath) {
    case '/products': return 'products';
    case '/solutions': return 'solutions';
    case '/about': return 'about';
    case '/contact': return 'contact';
    case '/privacy': return 'privacy';
    case '/terms': return 'terms';
    case '/cookies': return 'cookies';
    case '/':
    case '/index.html': return 'home';
    default: return 'notfound';
  }
}

export function getSitePagePath(page: SitePageId): string {
  return PAGE_PATHS[page];
}

/** Browser tab title per route. */
export const SITE_PAGE_TITLES: Record<SitePageId, string> = {
  home: 'نرم‌افزار و وب‌سایت آزمایشگاه | آرویکا',
  products: 'پلتفرم دیجیتال آزمایشگاه و دستیار هوشمند بیمار | آرویکا',
  solutions: 'پذیرش آنلاین و پیگیری مراجعان آزمایشگاه | آرویکا',
  about: 'درباره آرویکا؛ بنیان‌گذاران و رویکرد تیم | سلامت هوشمند آرویکا',
  contact: 'درخواست دمو و مشاوره نرم‌افزار آزمایشگاه | آرویکا',
  privacy: 'حریم خصوصی | سلامت هوشمند آرویکا',
  terms: 'شرایط استفاده | سلامت هوشمند آرویکا',
  cookies: 'سیاست کوکی‌ها | سلامت هوشمند آرویکا',
  notfound: 'صفحه پیدا نشد | سلامت هوشمند آرویکا',
};

