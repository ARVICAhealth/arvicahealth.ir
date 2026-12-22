import { RESPONSIVE_LAYOUT_BREAKPOINTS } from './layout';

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
  headingBefore: 'آینده آزمایشگاه، ',
  headingHighlight: 'در چند پرسش',
  headingAfter: '',
  descBefore: 'درباره زیرساخت دیجیتال و ',
  descHighlight: 'دستیارهای هوشمند',
  descAfter: ' بیشتر بدانید.',
};

export const FAQ_ITEMS: FaqItemConfig[] = [
  {
    id: 'what-is-arvica',
    question: 'زیرساخت دیجیتال آرویکا چه کاری انجام می‌دهد؟',
    answer:
      'آرویکا پایه‌ای دیجیتال برای سامان‌دهی حضور و گردش‌کارهای منتخب آزمایشگاه فراهم می‌کند. دستیارهای هوشمند می‌توانند به این پایه افزوده شوند تا از وظایف مشخص پشتیبانی کنند. دامنه امکانات بر اساس نیاز، ماژول‌های انتخابی و دسترسی‌های تعریف‌شده تعیین می‌شود.',
    icon: 'layers',
    handAsset: new URL('../assets/faq/hands/blue-robotic-hand.webp', import.meta.url).href,
    handFacing: 'left',
    characterColor: 'blue',
    emergenceSide: 'left',
    heldObjectAsset: new URL('../assets/faq/objects/arvica-symbol.webp', import.meta.url).href,
    heldObjectAlt: 'نماد سه‌گانه اکوسیستم آرویکا',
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
    question: 'هوش مصنوعی در گردش‌کار آزمایشگاه چه نقشی دارد؟',
    answer:
      'دستیارهای وظیفه‌محور می‌توانند در پاسخ به پرسش‌های عمومی و کارهای تکراریِ ازپیش‌تعریف‌شده کمک کنند. هر اقدام به اطلاعات در دسترس، مجوزها و پیکربندی وابسته است؛ تصمیم‌ها و گام‌های حساس باید زیر نظر نیروی انسانی بمانند.',
    icon: 'cpu',
    handAsset: new URL('../assets/faq/hands/purple-robotic-hand.webp', import.meta.url).href,
    handFacing: 'right',
    characterColor: 'purple',
    emergenceSide: 'right',
    heldObjectAsset: new URL('../assets/faq/objects/ai-processor.webp', import.meta.url).href,
    heldObjectAlt: 'پردازنده هوش مصنوعی آرویکا',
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
    question: 'هزینه استفاده از راهکارهای آرویکا چقدر است؟',
    answer:
      'هزینه به اندازه مجموعه، ماژول‌های انتخابی و دامنه پیکربندی بستگی دارد و در این وب‌سایت عددی اعلام نمی‌شود. برای شناخت مسیر مناسب، ابتدا نیازها و گردش‌کارهای مجموعه بررسی می‌شوند.',
    icon: 'coins',
    handAsset: new URL('../assets/faq/hands/purple-robotic-hand.webp', import.meta.url).href,
    handFacing: 'right',
    characterColor: 'purple',
    emergenceSide: 'left',
    heldObjectAsset: new URL('../assets/faq/objects/calculator.webp', import.meta.url).href,
    heldObjectAlt: 'ماشین‌حساب برآورد امکانات آرویکا',
    secondaryObjectAsset: new URL('../assets/faq/objects/confirmation-check.webp', import.meta.url).href,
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
    question: 'برای گفت‌وگو درباره نیاز مجموعه از کجا شروع کنیم؟',
    answer:
      'می‌توانید فرم نمایشی درخواست دمو را باز کنید تا با پرسش‌های اولیه آشنا شوید. این نسخه اطلاعات را ارسال یا ذخیره نمی‌کند و ثبت آنلاین درخواست فعال نیست.',
    icon: 'calendar',
    handAsset: new URL('../assets/faq/hands/green-robotic-hand.webp', import.meta.url).href,
    handFacing: 'right',
    characterColor: 'green',
    emergenceSide: 'right',
    heldObjectAsset: new URL('../assets/faq/objects/calendar.webp', import.meta.url).href,
    heldObjectAlt: 'کارت زمان‌بندی جلسه دمو آرویکا',
    secondaryObjectAsset: new URL('../assets/faq/objects/confirmation-check.webp', import.meta.url).href,
    gestureType: 'present-demo-invite',
    hasMotionLines: true,
    actionLabel: 'مشاهده فرم دمو',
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
    question: 'آیا یک پلتفرم برای همه آزمایشگاه‌ها به یک شکل است؟',
    answer:
      'خیر. پایه دیجیتال می‌تواند از یک آزمایشگاه مستقل تا مجموعه‌های بزرگ‌تر، متناسب با اندازه، اولویت‌ها و گردش‌کارهای همان مجموعه طراحی شود. امکانات هر بخش پس از نیازسنجی مشخص می‌شوند.',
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
    question: 'دستیارهای هوشمند چه چیزهایی را خودکار می‌کنند؟',
    answer:
      'هر دستیار برای یک وظیفه مشخص تعریف می‌شود. نمونه‌های قابل بررسی می‌توانند پاسخ‌گویی به پرسش‌های عمومی، راهنمایی درباره گام بعدی یا پشتیبانی از کارهای تکراری باشند. سطح اقدام و نیاز به تأیید انسانی در هر پیکربندی روشن می‌شود.',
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
    question: 'آیا این مسیر برای کلینیک‌ها و دیگر مراکز درمانی هم مناسب است؟',
    answer:
      'نیازهای کلینیک‌ها و دیگر مراکز درمانی نیز قابل گفت‌وگو و بررسی است. شکل همکاری و امکانات مناسب هر مجموعه باید پس از شناخت فرایندها و نیازهای آن مشخص شود؛ این صفحه وعده یک بسته آماده و یکسان برای همه مراکز نمی‌دهد.',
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
  if (viewportWidth >= RESPONSIVE_LAYOUT_BREAKPOINTS.desktop) {
    return {
      scale: Math.min(1, viewportWidth / FAQ_REF_WIDTH),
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
