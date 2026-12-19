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

export const SOLUTIONS_REF_WIDTH = 1672;
export const SOLUTIONS_REF_HEIGHT = 846;
export const SOLUTIONS_DEFAULT_SPLIT_PCT = 42;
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
  headingStart: 'تفاوت را با ',
  headingBrand: 'ARVICA',
  headingEnd: ' تجربه کنید',
  description: 'از فرآیندهای سنتی و پراکنده، تا یک اکوسیستم هوشمند و یکپارچه.',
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
    beforeTitle: 'قبل از ARVICA',
    beforeItems: [
      'ثبت دستی پذیرش و نتایج',
      'ارتباط محدود با بیماران',
      'خطاهای انسانی و دوباره‌کاری',
      'عدم یکپارچگی اطلاعات',
      'صرف زمان و هزینه بیشتر',
    ],
    afterTitle: 'با ARVICA',
    afterItems: [
      'مدیریت دیجیتال پذیرش و نتایج',
      'ارتباط هوشمند با بیماران',
      'کاهش فرآیندهای دستی',
      'یکپارچگی فرآیندها',
      'مدیریت بهینه زمان و منابع',
    ],
    dashboardSubtitle: 'پایش لحظه‌ای آزمایشگاه تشخیصی',
    dashboardModules: ['پذیرش دیجیتال', 'پایش نمونه‌ها', 'گزارش هوشمند'],
    benefits: [
      {
        id: 'efficiency',
        icon: 'layers',
        kicker: 'کارایی عملیاتی',
        title: 'مدیریت بهینه هزینه‌ها',
      },
      {
        id: 'experience',
        icon: 'users',
        kicker: 'تجربه مراجعان',
        title: 'تجربه بهتر بیماران',
      },
      {
        id: 'response',
        icon: 'clock',
        kicker: 'جریان پاسخ‌دهی',
        title: 'تسریع فرآیند پاسخ‌دهی',
      },
      {
        id: 'productivity',
        icon: 'chart',
        kicker: 'بهره‌وری تیمی',
        title: 'بهبود بهره‌وری تیم آزمایشگاه',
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
    beforeTitle: 'قبل از ARVICA',
    beforeItems: [
      'ارجاع کاغذی نمونه‌های بخش‌های بستری',
      'ناهماهنگی بین آزمایشگاه و پرستاری',
      'تاخیر در مشاهده نتایج اورژانسی',
      'جستجوی دستی پرونده بیماران',
      'بار کاری بالا در شیفت‌های بیمارستانی',
    ],
    afterTitle: 'با ARVICA',
    afterItems: [
      'ارجاع دیجیتال درخواست‌های بخش‌ها',
      'هماهنگی یکپارچه آزمایشگاه و کادر درمان',
      'ارسال فوری هشدار نتایج حیاتی',
      'دسترسی سریع به سوابق بیمار',
      'اولویت‌بندی هوشمند نمونه‌های اورژانس',
    ],
    dashboardSubtitle: 'هماهنگی آزمایشگاه مرکزی بیمارستان',
    dashboardModules: ['بخش‌های بستری', 'نمونه‌های اورژانسی', 'گزارش بالینی'],
    benefits: [
      {
        id: 'hosp-coordination',
        icon: 'layers',
        kicker: 'هماهنگی بخش‌ها',
        title: 'یکپارچگی آزمایشگاه و بخش‌های بستری',
      },
      {
        id: 'hosp-patient',
        icon: 'users',
        kicker: 'مراقبت بیمار',
        title: 'پشتیبانی دقیق‌تر از تصمیم پزشک',
      },
      {
        id: 'hosp-urgent',
        icon: 'clock',
        kicker: 'نمونه‌های فوری',
        title: 'گردش کار سریع‌تر نتایج اورژانسی',
      },
      {
        id: 'hosp-team',
        icon: 'chart',
        kicker: 'مدیریت شیفت',
        title: 'تعادل بار کاری تیم آزمایشگاه',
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
    beforeTitle: 'قبل از ARVICA',
    beforeItems: [
      'صف‌های طولانی در پذیرش کلینیک',
      'پیگیری تلفنی مکرر برای دریافت جواب',
      'ثبت پراکنده درخواست پزشکان',
      'محدودیت دسترسی مراجعان به سوابق',
      'اتلاف وقت پذیرش در کارهای تکراری',
    ],
    afterTitle: 'با ARVICA',
    afterItems: [
      'پذیرش سریع و نوبت‌دهی آنلاین',
      'ارسال خودکار نتایج در پنل بیمار',
      'اتصال مستقیم نسخه و آزمایشگاه',
      'پاسخ‌گویی هوشمند به سوالات مراجعان',
      'تجربه منظم و آرام در محیط کلینیک',
    ],
    dashboardSubtitle: 'پنل یکپارچه پذیرش و کلینیک',
    dashboardModules: ['نوبت‌دهی آنلاین', 'ارجاع پزشک', 'تحویل دیجیتال'],
    benefits: [
      {
        id: 'clinic-queue',
        icon: 'layers',
        kicker: 'نظم پذیرش',
        title: 'کاهش شلوغی و انتظار مراجعان',
      },
      {
        id: 'clinic-portal',
        icon: 'users',
        kicker: 'ارتباط مستمر',
        title: 'رضایت بیشتر بیماران و پزشکان',
      },
      {
        id: 'clinic-delivery',
        icon: 'clock',
        kicker: 'تحویل نتیجه',
        title: 'اطلاع‌رسانی خودکار آماده شدن جواب',
      },
      {
        id: 'clinic-staff',
        icon: 'chart',
        kicker: 'کارایی تیم',
        title: 'تمرکز کارکنان بر کیفیت خدمات',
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
    beforeTitle: 'قبل از ARVICA',
    beforeItems: [
      'سامانه‌های مجزا در شعب مختلف',
      'پیگیری دشوار نمونه‌های ارسالی بین‌شعبی',
      'نبود دید یکپارچه از ظرفیت مراکز',
      'ناهمگونی فرمت گزارش‌دهی شعب',
      'گزارش‌گیری دستی و زمان‌بر مدیریتی',
    ],
    afterTitle: 'با ARVICA',
    afterItems: [
      'مدیریت متمرکز تمام شعب در یک پنل',
      'ردیابی لحظه‌ای لجستیک و انتقال نمونه‌ها',
      'توزیع هوشمند بار کاری بین آزمایشگاه‌ها',
      'استانداردسازی گزارش‌ها در کل شبکه',
      'تحلیل یکپارچه عملکرد شعب و مراکز',
    ],
    dashboardSubtitle: 'مرکز کنترل شبکه آزمایشگاه‌ها',
    dashboardModules: ['پایش شعب', 'لجستیک نمونه', 'گزارش جامع'],
    benefits: [
      {
        id: 'net-central',
        icon: 'layers',
        kicker: 'مدیریت متمرکز',
        title: 'نظارت یکپارچه بر تمامی شعب',
      },
      {
        id: 'net-transfer',
        icon: 'users',
        kicker: 'شبکه همکاران',
        title: 'هماهنگی روان مراکز پذیرش و مرجع',
      },
      {
        id: 'net-logistics',
        icon: 'clock',
        kicker: 'انتقال نمونه',
        title: 'ردیابی شفاف نمونه‌های ارسالی',
      },
      {
        id: 'net-scale',
        icon: 'chart',
        kicker: 'توسعه‌پذیری',
        title: 'بهره‌وری متوازن در کل شبکه',
      },
    ],
  },
};

export function clampSliderPercent(value: number): number {
  if (!Number.isFinite(value)) return SOLUTIONS_DEFAULT_SPLIT_PCT;
  return Math.max(0, Math.min(100, Math.round(value * 100) / 100));
}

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
  if (viewportWidth >= 1100) {
    return {
      scale: Math.min(1, viewportWidth / SOLUTIONS_REF_WIDTH),
      layout: 'desktop',
    };
  }
  if (viewportWidth >= 720) {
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
