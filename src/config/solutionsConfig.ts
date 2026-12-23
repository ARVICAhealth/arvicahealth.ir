import { clampSliderPercent, SOLUTIONS_DEFAULT_SPLIT_PCT } from './routeParams';
export { clampSliderPercent, SOLUTIONS_DEFAULT_SPLIT_PCT } from './routeParams';
import { RESPONSIVE_LAYOUT_BREAKPOINTS } from './layout';

export type IndustryId =
  | 'diagnostic-labs'
  | 'hospitals'
  | 'clinics'
  | 'lab-networks';

export type BenefitIconKey = 'layers' | 'users' | 'clock' | 'chart';

export interface IndustryTabItem {
  id: IndustryId;
  label: string;
  shortLabel: string;
}

export interface SolutionBenefitCard {
  id: string;
  icon: BenefitIconKey;
  title: string;
  /** Qualitative tag matching visual hierarchy without inventing unverified metrics */
  kicker: string;
  /** Optional verified quantitative metric slot (only render when verified data is supplied) */
  verifiedMetric?: string;
}

export interface ForegroundPlacement {
  wallSign: { leftPct: number; topPct: number; scale: number };
  dashboardScreen: {
    leftPct: number;
    topPct: number;
    widthPct: number;
    heightPct: number;
    rotateYDeg?: number;
    rotateZDeg?: number;
  };
  beforeScreen?: {
    leftPct: number;
    topPct: number;
    widthPct: number;
    heightPct: number;
  };
  signalCard: { leftPct: number; topPct: number };
}

export interface IndustrySolutionConfig {
  id: IndustryId;
  label: string;
  beforeImage: string;
  afterImage: string;
  standaloneArtwork?: boolean;
  objectPosition: string;
  placements: ForegroundPlacement;
  beforeTitle: string;
  beforeItems: string[];
  afterTitle: string;
  afterItems: string[];
  dashboardSubtitle: string;
  dashboardModules: [string, string, string];
  benefits: SolutionBenefitCard[];
}

/** Source size matches the actual object-cover stage, including the native
 * TV zoom tiers. At narrow widths the cover fit is driven by height. */
export const COMPARISON_IMAGE_SIZES = [
  '(min-width: 7680px) and (min-height: 2160px) 2684px',
  '(min-width: 5120px) and (min-height: 1800px) 2349px',
  '(min-width: 3840px) and (min-height: 1400px) 2013px',
  '(min-width: 3200px) and (min-height: 1200px) 1745px',
  '(min-width: 2560px) and (min-height: 900px) 1544px',
  '(min-width: 1280px) min(1342px, 80.2632vw)',
  '(min-width: 768px) max(641px, calc(min(100vw, 980px) - 168px))',
  '(min-width: 640px) max(392px, calc(111.1111vw - 53.3333px))',
  'max(392px, calc(111.1111vw - 35.5556px))',
].join(', ');

/** Keep every original as the final high-DPR candidate. */
export function comparisonImageSrcSet(source: string): string {
  const stem = source.replace(/\.webp$/, '');
  const originalWidth = source.includes('lab-') && source.includes('-v3.webp') ? 3000 : 1672;
  return [640, 960, 1280].map(width => `${stem}-${width}w.webp ${width}w`)
    .concat(`${source} ${originalWidth}w`).join(', ');
}

export const SOLUTIONS_REF_WIDTH = 1672;
export const SOLUTIONS_REF_HEIGHT = 846;
export const SOLUTIONS_DISCOVERY_TARGET_PCT = 65;

export const SOLUTIONS_ANIMATION_CONFIG = {
  entranceDurationMs: 650,
  tabStaggerMs: 90,
  panelDelayMs: 220,
  benefitStaggerMs: 90,
  discoveryInitialDelayMs: 550,
  discoverySweepOutMs: 950,
  discoveryReturnMs: 850,
  dashboardPulseDurationSec: 4.8,
  particleDriftDurationSec: 7.2,
  sceneCrossfadeMs: 320,
} as const;

export const SOLUTIONS_HEADER_CONTENT = {
  headingStart: 'مسیر هوشمندسازی را از ',
  headingBrand: 'نیاز واقعی',
  headingEnd: ' شروع کنید',
  description: 'برای آزمایشگاه‌های مستقل و شبکه‌ای، کلینیک‌ها و دیگر مراکز درمانی؛ ماژول‌ها و نقش هوش مصنوعی پس از شناخت گردش‌کار هر مجموعه، متناسب‌سازی می‌شوند.',
};

export const INDUSTRY_TABS: IndustryTabItem[] = [
  { id: 'diagnostic-labs', label: 'آزمایشگاه‌های تشخیصی', shortLabel: 'آزمایشگاه‌ها' },
  { id: 'hospitals', label: 'بیمارستان‌ها', shortLabel: 'بیمارستان‌ها' },
  { id: 'clinics', label: 'کلینیک‌ها و مراکز درمانی', shortLabel: 'کلینیک‌ها' },
  { id: 'lab-networks', label: 'شبکه‌های آزمایشگاهی', shortLabel: 'شبکه‌ها' },
];

export const INDUSTRY_SOLUTIONS: Record<IndustryId, IndustrySolutionConfig> = {
  'diagnostic-labs': {
    id: 'diagnostic-labs',
    label: 'آزمایشگاه‌های تشخیصی',
    beforeImage: '/assets/solutions/lab-before-arvica-v3.webp',
    afterImage: '/assets/solutions/lab-after-arvica-v3.webp',
    standaloneArtwork: true,
    objectPosition: 'center 58%',
    placements: {
      wallSign: { leftPct: 48.2, topPct: 10.2, scale: 1.16 },
      dashboardScreen: {
        leftPct: 52.0,
        topPct: 22.3,
        widthPct: 18.2,
        heightPct: 37.3,
        rotateYDeg: -5.5,
        rotateZDeg: -0.3,
      },
      signalCard: { leftPct: 44.5, topPct: 23.2 },
    },
    beforeTitle: 'چالش‌های رایج',
    beforeItems: [
      'ثبت دستی پذیرش و نتایج',
      'ارتباط محدود با بیماران',
      'خطاهای انسانی و دوباره‌کاری',
      'عدم یکپارچگی اطلاعات',
      'صرف زمان و هزینه بیشتر',
    ],
    afterTitle: 'مسیر قابل پیکربندی',
    afterItems: [
      'درگاه دیجیتال متناسب با نیاز مرکز',
      'گردش‌کارهای منتخب در مسیری روشن‌تر',
      'آماده‌سازی وظایف مناسب برای خودکارسازی',
      'دستیار هوشمند با دسترسی‌های تعریف‌شده',
      'گزارش‌گیری متناسب با پیکربندی',
    ],
    dashboardSubtitle: 'نمونه نمایشیِ مسیر دیجیتال',
    dashboardModules: ['درگاه دیجیتال', 'گردش‌کار منتخب', 'گزارش‌گیری'],
    benefits: [
      {
        id: 'efficiency',
        icon: 'layers',
        kicker: 'فرصت قابل بررسی',
        title: 'سبک‌تر شدن کارهای تکراری',
      },
      {
        id: 'experience',
        icon: 'users',
        kicker: 'تجربه مراجعان',
        title: 'مسیر دیجیتال روشن‌تر برای بیمار',
      },
      {
        id: 'response',
        icon: 'clock',
        kicker: 'گردش‌کار',
        title: 'زمینه برای پاسخ‌گویی روان‌تر',
      },
      {
        id: 'productivity',
        icon: 'chart',
        kicker: 'همراهی تیم',
        title: 'تمرکز بیشتر بر کارهای تخصصی',
      },
    ],
  },
  hospitals: {
    id: 'hospitals',
    label: 'بیمارستان‌ها',
    beforeImage: '/assets/solutions/hospital-before-arvica.webp',
    afterImage: '/assets/solutions/hospital-after-arvica.webp',
    standaloneArtwork: true,
    objectPosition: 'center 56%',
    placements: {
      wallSign: { leftPct: 41.8, topPct: 8.8, scale: 1.04 },
      beforeScreen: { leftPct: 41.4, topPct: 48.2, widthPct: 17.2, heightPct: 32.8 },
      dashboardScreen: { leftPct: 41.4, topPct: 48.2, widthPct: 17.2, heightPct: 32.8 },
      signalCard: { leftPct: 32.0, topPct: 31.0 },
    },
    beforeTitle: 'چالش‌های رایج',
    beforeItems: [
      'ارجاع کاغذی نمونه‌های بخش‌های بستری',
      'ناهماهنگی بین آزمایشگاه و پرستاری',
      'تاخیر در مشاهده نتایج اورژانسی',
      'جستجوی دستی پرونده بیماران',
      'بار کاری بالا در شیفت‌های بیمارستانی',
    ],
    afterTitle: 'مسیر قابل بررسی',
    afterItems: [
      'بررسی امکان سامان‌دهی ارجاع‌های منتخب',
      'طراحی مسیر هماهنگی متناسب با دسترسی‌ها',
      'شفاف‌تر شدن پیگیری وظایف و مسئولیت‌ها',
      'گزارش‌گیری بر پایه داده‌های در دسترس',
      'تعریف مرحله‌های نیازمند تأیید انسانی',
    ],
    dashboardSubtitle: 'نمونه مفهومی برای گفت‌وگوی نیازسنجی',
    dashboardModules: ['ارجاع‌ها', 'گردش‌کار', 'گزارش مدیریتی'],
    benefits: [
      {
        id: 'hosp-coordination',
        icon: 'layers',
        kicker: 'هماهنگی بخش‌ها',
        title: 'طراحی مسیرهای هماهنگ‌تر',
      },
      {
        id: 'hosp-patient',
        icon: 'users',
        kicker: 'دسترسی و مجوز',
        title: 'مرزبندی روشن دسترسی‌ها',
      },
      {
        id: 'hosp-urgent',
        icon: 'clock',
        kicker: 'پیگیری کارها',
        title: 'دید روشن‌تر از مرحله‌های کار',
      },
      {
        id: 'hosp-team',
        icon: 'chart',
        kicker: 'همراهی نیروی انسانی',
        title: 'حفظ تأیید انسانی در گام‌های حساس',
      },
    ],
  },
  clinics: {
    id: 'clinics',
    label: 'کلینیک‌ها و مراکز درمانی',
    beforeImage: '/assets/solutions/clinics-before-arvica.webp',
    afterImage: '/assets/solutions/clinics-after-arvica.webp',
    standaloneArtwork: true,
    objectPosition: 'center 56%',
    placements: {
      wallSign: { leftPct: 41.8, topPct: 8.5, scale: 1.04 },
      beforeScreen: { leftPct: 40.9, topPct: 41.0, widthPct: 17.8, heightPct: 33.4 },
      dashboardScreen: { leftPct: 40.9, topPct: 41.0, widthPct: 17.8, heightPct: 33.4 },
      signalCard: { leftPct: 32.5, topPct: 24.0 },
    },
    beforeTitle: 'چالش‌های رایج',
    beforeItems: [
      'صف‌های طولانی در پذیرش کلینیک',
      'پیگیری تلفنی مکرر برای دریافت جواب',
      'ثبت پراکنده درخواست پزشکان',
      'محدودیت دسترسی مراجعان به سوابق',
      'اتلاف وقت پذیرش در کارهای تکراری',
    ],
    afterTitle: 'مسیر قابل بررسی',
    afterItems: [
      'سامان‌دهی درخواست‌ها بر اساس نیاز مرکز',
      'راهنمایی مراجعان با اطلاعات تأییدشده',
      'بررسی امکان اتصال گردش‌کارهای منتخب',
      'دستیارهای هوشمند با محدوده روشن',
      'تجربه دیجیتال منسجم‌تر برای مراجعان',
    ],
    dashboardSubtitle: 'نمونه مفهومی برای گفت‌وگوی نیازسنجی',
    dashboardModules: ['درگاه دیجیتال', 'درخواست‌ها', 'راهنمای مراجعان'],
    benefits: [
      {
        id: 'clinic-queue',
        icon: 'layers',
        kicker: 'نظم پذیرش',
        title: 'سامان‌دهی بهتر مسیر مراجعه',
      },
      {
        id: 'clinic-portal',
        icon: 'users',
        kicker: 'ارتباط مستمر',
        title: 'ارتباط روشن‌تر با مراجعان',
      },
      {
        id: 'clinic-delivery',
        icon: 'clock',
        kicker: 'پشتیبانی هوشمند',
        title: 'راهنمایی درباره گام بعدی',
      },
      {
        id: 'clinic-staff',
        icon: 'chart',
        kicker: 'کارایی تیم',
        title: 'فرصت بیشتر برای رسیدگی انسانی',
      },
    ],
  },
  'lab-networks': {
    id: 'lab-networks',
    label: 'شبکه‌های آزمایشگاهی',
    beforeImage: '/assets/solutions/network-before-arvica.webp',
    afterImage: '/assets/solutions/network-after-arvica.webp',
    standaloneArtwork: true,
    objectPosition: 'center 56%',
    placements: {
      wallSign: { leftPct: 41.8, topPct: 6.0, scale: 1.02 },
      beforeScreen: { leftPct: 38.6, topPct: 26.0, widthPct: 22.8, heightPct: 31.0 },
      dashboardScreen: { leftPct: 38.6, topPct: 26.0, widthPct: 22.8, heightPct: 31.0 },
      signalCard: { leftPct: 29.5, topPct: 16.0 },
    },
    beforeTitle: 'چالش‌های رایج',
    beforeItems: [
      'سامانه‌های مجزا در شعب مختلف',
      'پیگیری دشوار نمونه‌های ارسالی بین‌شعبی',
      'نبود دید یکپارچه از ظرفیت مراکز',
      'ناهمگونی فرمت گزارش‌دهی شعب',
      'گزارش‌گیری دستی و زمان‌بر مدیریتی',
    ],
    afterTitle: 'مسیر قابل پیکربندی',
    afterItems: [
      'بررسی نیازهای هر مرکز و کل شبکه',
      'گردش اطلاعات بر اساس مجوزهای تعریف‌شده',
      'هماهنگی وظایف منتخب میان واحدها',
      'گزارش‌گیری متناسب با داده‌های در دسترس',
      'طراحی مرحله‌ای برای رشد مجموعه',
    ],
    dashboardSubtitle: 'نمونه مفهومی برای شبکه چندمرکزی',
    dashboardModules: ['واحدها', 'گردش‌کارها', 'گزارش‌ها'],
    benefits: [
      {
        id: 'net-central',
        icon: 'layers',
        kicker: 'مدیریت متمرکز',
        title: 'دید متمرکز بر نیازهای شبکه',
      },
      {
        id: 'net-transfer',
        icon: 'users',
        kicker: 'شبکه همکاران',
        title: 'هماهنگی مرحله‌ای میان مراکز',
      },
      {
        id: 'net-logistics',
        icon: 'clock',
        kicker: 'انتقال نمونه',
        title: 'پیگیری روشن‌تر گردش کار',
      },
      {
        id: 'net-scale',
        icon: 'chart',
        kicker: 'توسعه‌پذیری',
        title: 'پایه‌ای قابل توسعه با رشد شبکه',
      },
    ],
  },
};

export function stepSliderByKey(currentPct: number, key: string, stepPct = 2): number | null {
  switch (key) {
    case 'ArrowLeft':
      return clampSliderPercent(currentPct - stepPct);
    case 'ArrowRight':
      return clampSliderPercent(currentPct + stepPct);
    case 'PageDown':
      return clampSliderPercent(currentPct - stepPct * 5);
    case 'PageUp':
      return clampSliderPercent(currentPct + stepPct * 5);
    case 'Home':
      return 0;
    case 'End':
      return 100;
    default:
      return null;
  }
}

export function computeSectionScale(viewportWidth: number): {
  scale: number;
  layout: 'desktop' | 'tablet' | 'mobile';
} {
  if (viewportWidth >= RESPONSIVE_LAYOUT_BREAKPOINTS.desktop) {
    return {
      scale: Math.min(1, viewportWidth / SOLUTIONS_REF_WIDTH),
      layout: 'desktop',
    };
  }
  if (viewportWidth >= RESPONSIVE_LAYOUT_BREAKPOINTS.tablet) {
    return {
      scale: 1,
      layout: 'tablet',
    };
  }
  return {
    scale: 1,
    layout: 'mobile',
  };
}
