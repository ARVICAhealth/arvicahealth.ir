import { FOUNDERS } from './founders.ts';
import { getSiteMetadata, SITE_ORIGIN } from './siteMetadata.ts';
import { getSitePagePath, type SitePageId } from './sitePages.ts';

/** Search-friendly fallback uses only content also explained on the public site. */
type RouteLink = readonly [SitePageId, string];
type RouteSummary = { sections?: readonly { title: string; text: string }[]; links: readonly RouteLink[] };

const commonLinks = {
  home: ['home', 'خانه آرویکا'],
  products: ['products', 'پلتفرم دیجیتال و دستیارهای هوشمند آزمایشگاه'],
  solutions: ['solutions', 'راهکارها و مراحل همکاری با آزمایشگاه'],
  about: ['about', 'آشنایی با تیم و بنیان‌گذاران آرویکا'],
  contact: ['contact', 'درخواست دمو و تماس با آرویکا'],
  privacy: ['privacy', 'سیاست حریم خصوصی'],
  terms: ['terms', 'شرایط استفاده'],
  cookies: ['cookies', 'سیاست کوکی‌ها'],
} as const satisfies Record<string, RouteLink>;

const ROUTES: Record<SitePageId, RouteSummary> = {
  home: {
    sections: [
      { title: 'پلتفرم دیجیتال آزمایشگاه', text: 'وب‌سایت و درگاه مراجعان، پذیرش دیجیتال و گردش‌کارهای منتخب مدیریت، بر اساس امکانات طرح هر آزمایشگاه قابل بررسی‌اند.' },
      { title: 'دستیارهای هوشمند آزمایشگاه', text: 'دستیارهای نقش‌محور برای پاسخ به پرسش‌های عمومی یا پشتیبانی از وظایف مشخص، در محدوده امکانات فعال و دسترسی‌های مجاز طراحی می‌شوند.' },
    ],
    links: [commonLinks.products, commonLinks.solutions, commonLinks.about, commonLinks.contact],
  },
  products: {
    sections: [
      { title: 'وب‌سایت و درگاه دیجیتال مراجعان', text: 'آزمایشگاه می‌تواند امکانات حضور دیجیتال، اطلاعات خدمات و مراحل پذیرش و پیگیری را متناسب با طرح خود انتخاب کند.' },
      { title: 'دستیار هوشمند بیمار', text: 'دستیار بیمار می‌تواند پرسش‌های عمومی درباره خدمات آزمایشگاه و گام بعدی مراجعه را در چارچوب اطلاعات مجاز پاسخ دهد. امکانات عملیاتی وابسته به پلتفرم و دسترسی‌های فعال‌اند.' },
    ],
    links: [commonLinks.solutions, commonLinks.about, commonLinks.contact, commonLinks.home],
  },
  solutions: {
    sections: [
      { title: 'راهکار متناسب با نوع مجموعه', text: 'نیازهای آزمایشگاه مستقل، بیمارستان، کلینیک و شبکه آزمایشگاهی متفاوت‌اند؛ امکانات با توجه به نیاز و طرح هر مجموعه بررسی می‌شوند.' },
      { title: 'از نیاز تا راه‌اندازی', text: 'شناخت گردش‌کار، پیکربندی ماژول‌ها و نقش‌ها، راه‌اندازی مرحله‌ای و بازبینی بر اساس بازخورد تیم از مراحل همکاری هستند.' },
    ],
    links: [commonLinks.products, commonLinks.contact, commonLinks.about, commonLinks.home],
  },
  about: {
    sections: [
      { title: 'بنیان‌گذاران آرویکا', text: FOUNDERS.map((founder) => `${founder.name}، ${founder.role}، ${founder.education}.`).join(' ') },
      { title: 'رویکرد تیم', text: 'آرویکا دانش زیست‌شناسی و علوم آزمایشگاهی را با فناوری و هوش مصنوعی پیوند می‌دهد و گردش‌کارهای دیجیتال برای آزمایشگاه‌ها می‌سازد. در حال استفاده در یک آزمایشگاه فعال.' },
    ],
    links: [commonLinks.products, commonLinks.solutions, commonLinks.contact, commonLinks.home],
  },
  contact: { links: [commonLinks.products, commonLinks.solutions, commonLinks.about, commonLinks.privacy] },
  privacy: { links: [commonLinks.cookies, commonLinks.terms, commonLinks.contact, commonLinks.home] },
  terms: { links: [commonLinks.privacy, commonLinks.cookies, commonLinks.contact, commonLinks.home] },
  cookies: { links: [commonLinks.privacy, commonLinks.terms, commonLinks.contact, commonLinks.home] },
  notfound: { links: [commonLinks.home, commonLinks.products, commonLinks.solutions, commonLinks.contact] },
};

export function getRouteSummary(page: SitePageId) {
  const route = ROUTES[page];
  return { sections: route.sections ?? [], links: route.links.map(([id, label]) => ({ href: getSitePagePath(id), label })) };
}

/** No ratings, pricing, clinical claims, or speculative third-party identities. */
export function getSiteStructuredData(page: SitePageId) {
  const meta = getSiteMetadata(page);
  if (meta.noIndex) return null;
  const organizationId = `${SITE_ORIGIN}/#organization`;
  const websiteId = `${SITE_ORIGIN}/#website`;
  const organization = {
    '@type': 'Organization',
    '@id': organizationId,
    name: 'سلامت هوشمند آرویکا',
    alternateName: 'ARVICA Health',
    url: `${SITE_ORIGIN}/`,
    logo: `${SITE_ORIGIN}/assets/brand/arvica-mark-180.png`,
    ...(page === 'about' ? { founder: FOUNDERS.map(founder => ({
      '@type': 'Person', name: founder.name, jobTitle: founder.role,
    })) } : {}),
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      { '@type': 'WebSite', '@id': websiteId, url: `${SITE_ORIGIN}/`, name: 'سلامت هوشمند آرویکا', alternateName: 'ARVICA Health', inLanguage: 'fa-IR', publisher: { '@id': organizationId } },
      { '@type': page === 'about' ? 'AboutPage' : page === 'contact' ? 'ContactPage' : 'WebPage',
        '@id': `${meta.url}#webpage`, url: meta.url, name: meta.title, description: meta.description,
        inLanguage: 'fa-IR', isPartOf: { '@id': websiteId }, about: { '@id': organizationId } },
    ],
  };
}

export const SITE_JSON_LD_ID = 'arvica-site-structured-data';

export function serializeSiteStructuredData(page: SitePageId): string | null {
  const data = getSiteStructuredData(page);
  // Escape any HTML tag opener in JSON before embedding it in the document.
  return data ? JSON.stringify(data).replace(/</g, '\\u003c') : null;
}

