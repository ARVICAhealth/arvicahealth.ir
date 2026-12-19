export type FaqItemId =
  | 'what-is-arvica'
  | 'ai-workflow'
  | 'pricing'
  | 'demo-request'
  | 'lab-product'
  | 'ai-agents'
  | 'demo-meeting';

export type FaqIconKey = 'layers' | 'cpu' | 'coins' | 'calendar';

export type FaqGestureType =
  | 'present-symbol'
  | 'hold-ai-processor'
  | 'calculate-pricing'
  | 'present-demo-invite';

export type FaqEmergenceSide = 'left' | 'right';
export type FaqCharacterColor = 'blue' | 'purple' | 'green';

export interface FaqItemConfig {
  id: FaqItemId;
  question: string;
  answer: string;
  icon: FaqIconKey;
  handAsset: string;
  handFacing: 'left' | 'right';
  characterColor: FaqCharacterColor;
  emergenceSide: FaqEmergenceSide;
  heldObjectAsset: string;
  heldObjectAlt: string;
  secondaryObjectAsset?: string;
  gestureType: FaqGestureType;
  hasMotionLines?: boolean;
  actionLabel?: string;
  animationDurationMs: number;
  animationDelayMs: number;
  movementDistancePx: number;
  rotationDeg: number;
  idleMotionIntensity: number;
  themeEffects: {
    lightGlow: string;
    darkGlow: string;
    ringAccentHex: string;
  };
}

export const FAQ_REF_WIDTH = 1774;
export const FAQ_REF_HEIGHT = 440;
export const FAQ_DEFAULT_ACTIVE_ID: FaqItemId = 'ai-workflow';

export const FAQ_ANIMATION_CONFIG = {
  accordionDurationMs: 300,
  handEmergenceDelayMs: 120,
  handEmergenceDurationMs: 330,
  gestureDelayMs: 340,
  gestureDurationMs: 300,
  objectRevealDelayMs: 420,
  objectRevealDurationMs: 320,
  idleFloatDurationSec: 3.4,
} as const;

export const FAQ_HEADER_CONTENT = {
  badgeLabel: 'سوالات متداول',
  headingBefore: 'پاسخ به ',
  headingHighlight: 'سوالات',
  headingAfter: ' شما',
  descBefore: 'آنچه درباره ',
  descHighlight: 'ARVICA',
  descAfter: ' بیشتر می‌خواهید بدانید.',
};

export const FAQ_ITEMS: FaqItemConfig[] = [
  {
    id: 'what-is-arvica',
    question: 'ARVICA دقیقاً چیست؟',
    answer:
      'ARVICA یک اکوسیستم هوشمند مدیریت آزمایشگاه با دو محصول مکمل است: سامانه جامع آزمایشگاه (ARVICA Lab) برای مدیریت پذیرش، نمونه‌ها و گزارش‌دهی، و دستیاران هوشمند (AI Agents) برای پاسخ‌گویی به بیماران و اتوماسیون فرآیندها.',
    icon: 'layers',
    handAsset: '/src/assets/faq/hands/blue-robotic-hand.webp',
    handFacing: 'left',
    characterColor: 'blue',
    emergenceSide: 'left',
    heldObjectAsset: '/src/assets/faq/objects/arvica-symbol.webp',
    heldObjectAlt: 'نماد سه‌گانه اکوسیستم ARVICA',
    gestureType: 'present-symbol',
    hasMotionLines: true,
    animationDurationMs: 440,
    animationDelayMs: 120,
    movementDistancePx: 118,
    rotationDeg: 3,
    idleMotionIntensity: 4,
    themeEffects: {
      lightGlow: 'rgba(59, 130, 246, 0.34)',
      darkGlow: 'rgba(96, 165, 250, 0.48)',
      ringAccentHex: '#3B82F6',
    },
  },
  {
    id: 'ai-workflow',
    question: 'هوش مصنوعی در ARVICA چگونه کار می‌کند؟',
    answer:
      'ARVICA از مدل‌های پیشرفته هوش مصنوعی برای خودکارسازی فرآیندهای آزمایشگاهی، تحلیل نتایج و افزایش دقت و سرعت استفاده می‌کند.',
    icon: 'cpu',
    handAsset: '/src/assets/faq/hands/purple-robotic-hand.webp',
    handFacing: 'right',
    characterColor: 'purple',
    emergenceSide: 'right',
    heldObjectAsset: '/src/assets/faq/objects/ai-processor.webp',
    heldObjectAlt: 'پردازنده هوش مصنوعی ARVICA',
    gestureType: 'hold-ai-processor',
    hasMotionLines: true,
    animationDurationMs: 450,
    animationDelayMs: 120,
    movementDistancePx: 114,
    rotationDeg: -4,
    idleMotionIntensity: 4.5,
    themeEffects: {
      lightGlow: 'rgba(124, 58, 237, 0.42)',
      darkGlow: 'rgba(167, 139, 250, 0.62)',
      ringAccentHex: '#7C3AED',
    },
  },
  {
    id: 'pricing',
    question: 'هزینه استفاده از ARVICA چقدر است؟',
    answer:
      'هزینه استفاده از ARVICA بر اساس محصول انتخابی، ماژول‌های مورد نیاز و ابعاد آزمایشگاه شما تعیین می‌شود. برای دریافت برآورد متناسب با نیازهای مرکز خود می‌توانید با تیم ما جلسه مشاوره هماهنگ کنید.',
    icon: 'coins',
    handAsset: '/src/assets/faq/hands/purple-robotic-hand.webp',
    handFacing: 'right',
    characterColor: 'purple',
    emergenceSide: 'left',
    heldObjectAsset: '/src/assets/faq/objects/calculator.webp',
    heldObjectAlt: 'ماشین‌حساب برآورد امکانات ARVICA',
    secondaryObjectAsset: '/src/assets/faq/objects/confirmation-check.webp',
    gestureType: 'calculate-pricing',
    hasMotionLines: false,
    actionLabel: 'هماهنگی مشاوره',
    animationDurationMs: 440,
    animationDelayMs: 120,
    movementDistancePx: 112,
    rotationDeg: 3.5,
    idleMotionIntensity: 3.5,
    themeEffects: {
      lightGlow: 'rgba(139, 92, 246, 0.36)',
      darkGlow: 'rgba(167, 139, 250, 0.54)',
      ringAccentHex: '#8B5CF6',
    },
  },
  {
    id: 'demo-request',
    question: 'چگونه می‌توانیم درخواست دمو ثبت کنیم؟',
    answer:
      'در حال حاضر ثبت آنلاین درخواست دمو فعال نیست. فرم فقط اطلاعات را بررسی می‌کند و آن‌ها را ارسال یا ذخیره نمی‌کند.',
    icon: 'calendar',
    handAsset: '/src/assets/faq/hands/green-robotic-hand.webp',
    handFacing: 'right',
    characterColor: 'green',
    emergenceSide: 'right',
    heldObjectAsset: '/src/assets/faq/objects/calendar.webp',
    heldObjectAlt: 'کارت زمان‌بندی جلسه دمو ARVICA',
    secondaryObjectAsset: '/src/assets/faq/objects/confirmation-check.webp',
    gestureType: 'present-demo-invite',
    hasMotionLines: true,
    actionLabel: 'ثبت درخواست دمو',
    animationDurationMs: 450,
    animationDelayMs: 120,
    movementDistancePx: 114,
    rotationDeg: -3.5,
    idleMotionIntensity: 4,
    themeEffects: {
      lightGlow: 'rgba(16, 185, 129, 0.36)',
      darkGlow: 'rgba(52, 211, 153, 0.52)',
      ringAccentHex: '#10B981',
    },
  },
  {
    id: 'lab-product',
    question: 'ARVICA Lab چه بخش‌هایی را پوشش می‌دهد؟',
    answer:
      'ARVICA Lab برای مدیریت پذیرش، انجام آزمایش‌ها، گزارش‌دهی و تحلیل نتایج طراحی شده است.',
    icon: 'layers',
    handAsset: '',
    handFacing: 'left',
    characterColor: 'blue',
    emergenceSide: 'left',
    heldObjectAsset: '',
    heldObjectAlt: '',
    gestureType: 'present-symbol',
    animationDurationMs: 0,
    animationDelayMs: 0,
    movementDistancePx: 0,
    rotationDeg: 0,
    idleMotionIntensity: 0,
    themeEffects: { lightGlow: '', darkGlow: '', ringAccentHex: '#3B82F6' },
  },
  {
    id: 'ai-agents',
    question: 'دستیاران هوشمند ARVICA چه نقشی دارند؟',
    answer:
      'دستیاران هوشمند برای پاسخ‌گویی به پرسش‌های بیماران، راهنمایی و پشتیبانی از فرایندهای آزمایشگاه معرفی شده‌اند.',
    icon: 'cpu',
    handAsset: '',
    handFacing: 'right',
    characterColor: 'purple',
    emergenceSide: 'right',
    heldObjectAsset: '',
    heldObjectAlt: '',
    gestureType: 'hold-ai-processor',
    animationDurationMs: 0,
    animationDelayMs: 0,
    movementDistancePx: 0,
    rotationDeg: 0,
    idleMotionIntensity: 0,
    themeEffects: { lightGlow: '', darkGlow: '', ringAccentHex: '#7C3AED' },
  },
  {
    id: 'demo-meeting',
    question: 'برای آشنایی با ARVICA چطور جلسه هماهنگ کنیم؟',
    answer:
      'در حال حاضر ثبت آنلاین درخواست دمو فعال نیست. فرم فقط اطلاعات را بررسی می‌کند و آن‌ها را ارسال یا ذخیره نمی‌کند.',
    icon: 'calendar',
    handAsset: '',
    handFacing: 'right',
    characterColor: 'green',
    emergenceSide: 'right',
    heldObjectAsset: '',
    heldObjectAlt: '',
    gestureType: 'present-demo-invite',
    animationDurationMs: 0,
    animationDelayMs: 0,
    movementDistancePx: 0,
    rotationDeg: 0,
    idleMotionIntensity: 0,
    themeEffects: { lightGlow: '', darkGlow: '', ringAccentHex: '#10B981' },
  },
];

export function toggleFaqItem(
  currentId: FaqItemId | null,
  targetId: FaqItemId
): FaqItemId | null {
  return currentId === targetId ? null : targetId;
}

export function stepFaqItemByKey(
  currentFocusId: FaqItemId,
  key: string
): FaqItemId | null {
  const idx = FAQ_ITEMS.findIndex((item) => item.id === currentFocusId);
  if (idx === -1) return null;

  if (key === 'ArrowDown') {
    return FAQ_ITEMS[(idx + 1) % FAQ_ITEMS.length].id;
  }
  if (key === 'ArrowUp') {
    return FAQ_ITEMS[(idx - 1 + FAQ_ITEMS.length) % FAQ_ITEMS.length].id;
  }
  if (key === 'Home') {
    return FAQ_ITEMS[0].id;
  }
  if (key === 'End') {
    return FAQ_ITEMS[FAQ_ITEMS.length - 1].id;
  }
  return null;
}

export function resolveFaqParam(faqParam: string | null): FaqItemId | null {
  if (faqParam === null) return FAQ_DEFAULT_ACTIVE_ID;
  if (faqParam === 'none') return null;
  const match = FAQ_ITEMS.find((item) => item.id === faqParam);
  return match ? match.id : FAQ_DEFAULT_ACTIVE_ID;
}

export function computeHandHorizontalScale(
  handFacing: 'left' | 'right',
  emergenceSide: FaqEmergenceSide
): 1 | -1 {
  return handFacing === emergenceSide ? 1 : -1;
}

export function computeFaqSectionScale(viewportWidth: number): {
  scale: number;
  layout: 'desktop' | 'tablet' | 'mobile';
} {
  if (viewportWidth >= 1100) {
    return {
      scale: Math.min(1, viewportWidth / FAQ_REF_WIDTH),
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
