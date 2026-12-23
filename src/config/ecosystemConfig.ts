export type EcosystemProductId = 'arvica-lab' | 'ai-agents';

export interface ProductFeatureItem {
  id: string;
  text: string;
}

export interface ProductCardContent {
  id: EcosystemProductId;
  routeHash: string;
  title: string;
  subtitle: string;
  description: string;
  features: ProductFeatureItem[];
  ctaLabel: string;
  accentColor: 'blue' | 'purple';
  highlights: { label: string; value: string }[];
}

export interface DashboardKpiItem {
  id: string;
  label: string;
  value: string;
  altValue: string;
  unit?: string;
}

export const ECOSYSTEM_REF_WIDTH = 1774;
export const ECOSYSTEM_REF_HEIGHT = 510;
export const AGENT_ARTWORK_WIDTH = 400;
export const AGENT_ARTWORK_HEIGHT = 420;

export function computeAgentArtworkScale(containerWidth: number): number {
  return Math.max(0, Math.min(1, containerWidth / AGENT_ARTWORK_WIDTH));
}

export const ECOSYSTEM_ANIMATION_CONFIG = {
  entranceDurationMs: 650,
  cardStaggerMs: 140,
  connectorDelayMs: 260,
  maxTiltDeg: 2.0,
  kpiToggleIntervalMs: 4200,
  connectorOrbitDurationSec: 18,
  particleTravelDurationSec: 2.8,
} as const;

export const ECOSYSTEM_HEADER_CONTENT = {
  headingStart: 'پایه دیجیتال برای ',
  headingHighlight: 'آزمایشگاه فردا',
  description:
    'از حضور دیجیتال تا گردش‌کارهای منتخب و دستیارهای هوشمند؛ پایه‌ای متناسب با اندازه، اولویت‌ها و مسیر کاری هر مجموعه طراحی می‌شود.',
};

export const LAB_PLATFORM_CONTENT: ProductCardContent = {
  id: 'arvica-lab',
  routeHash: '#products/arvica-lab',
  title: 'پلتفرم دیجیتال آزمایشگاه',
  subtitle: 'پایه‌ای منعطف برای ورود به آینده دیجیتال',
  description:
    'پلتفرمی قابل پیکربندی برای حضور دیجیتال آزمایشگاه و سامان‌دهی گردش‌کارهای منتخب. ماژول‌ها و محدوده هر بخش، پس از شناخت نیازهای مجموعه مشخص می‌شود.',
  features: [
    { id: 'intake', text: 'درگاه دیجیتال متناسب با نیاز مجموعه' },
    { id: 'reporting', text: 'گردش‌کارهای منتخب و قابل توسعه' },
    { id: 'portal', text: 'آماده برای همراهی دستیارهای هوشمند' },
  ],
  ctaLabel: 'بیشتر بدانید',
  accentColor: 'blue',
  highlights: [
    { label: 'اندازه مجموعه', value: 'قابل تنظیم' },
    { label: 'گردش‌کارها', value: 'انتخابی' },
    { label: 'مسیر توسعه', value: 'متناسب با نیاز' },
  ],
};

export const AI_AGENTS_CONTENT: ProductCardContent = {
  id: 'ai-agents',
  routeHash: '#products/ai-agents',
  title: 'دستیارهای هوشمند',
  subtitle: 'هوش مصنوعی در خدمت کارهای روزمره',
  description:
    'دستیارهای وظیفه‌محور می‌توانند در پاسخ‌گویی به پرسش‌های عمومی و پشتیبانی از کارهای تکراری کمک کنند. نقش‌ها، دسترسی‌ها و اقدام‌های خودکار، با گردش‌کار هر مجموعه تعریف می‌شوند.',
  features: [
    { id: 'support', text: 'راهنمایی درباره خدمات و گام بعدی' },
    { id: 'automation', text: 'کمک به خودکارسازی وظایف منتخب' },
    { id: 'workload', text: 'ارجاع موارد حساس برای بررسی انسانی' },
  ],
  ctaLabel: 'بیشتر بدانید',
  accentColor: 'purple',
  highlights: [
    { label: 'دامنه فعالیت', value: 'وظیفه‌محور' },
    { label: 'دسترسی‌ها', value: 'تعریف‌شده' },
    { label: 'نظارت انسانی', value: 'بر اساس نیاز' },
  ],
};

export const DASHBOARD_KPIS: DashboardKpiItem[] = [
  { id: 'workflow', label: 'نمونه نمایشی', value: 'جریان کار', altValue: 'گزارش‌گیری' },
  { id: 'automation', label: 'نمونه نمایشی', value: 'کارهای منتخب', altValue: 'پیگیری کارها' },
  { id: 'quality', label: 'نمونه نمایشی', value: 'بازبینی انسانی', altValue: 'دسترسی تعریف‌شده' },
];

export function clampTiltAngle(angleDeg: number, maxDeg = ECOSYSTEM_ANIMATION_CONFIG.maxTiltDeg): number {
  return Math.max(-maxDeg, Math.min(maxDeg, angleDeg));
}

export function resolveProductByHash(hash: string): EcosystemProductId | null {
  if (hash === LAB_PLATFORM_CONTENT.routeHash) return 'arvica-lab';
  if (hash === AI_AGENTS_CONTENT.routeHash) return 'ai-agents';
  return null;
}
