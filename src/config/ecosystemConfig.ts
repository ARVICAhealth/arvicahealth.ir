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

export interface ChatDemoMessage {
  id: string;
  sender: 'patient' | 'agent';
  text: string;
}

export interface ChatDemoAction {
  id: string;
  label: string;
}

export interface ChatDemoConversation {
  id: string;
  messages: ChatDemoMessage[];
  actions: ChatDemoAction[];
  requiresAgenticWorkflow: boolean;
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

export const ECOSYSTEM_ANIMATION_CONFIG = {
  entranceDurationMs: 650,
  cardStaggerMs: 140,
  connectorDelayMs: 260,
  maxTiltDeg: 2.0,
  mascotFloatDurationSec: 5.6,
  floatingIconDurationSec: 6.2,
  chatCycleIntervalMs: 3600,
  kpiToggleIntervalMs: 4200,
  connectorOrbitDurationSec: 18,
  particleTravelDurationSec: 2.8,
} as const;

export const ECOSYSTEM_HEADER_CONTENT = {
  headingStart: 'دو محصول، یک ',
  headingHighlight: 'اکوسیستم هوشمند',
  description:
    'دو راهکار مکمل برای مدیریت عملیات آزمایشگاه، افزایش بهره‌وری و تجربه بهتر بیماران.',
};

export const LAB_PLATFORM_CONTENT: ProductCardContent = {
  id: 'arvica-lab',
  routeHash: '#products/arvica-lab',
  title: 'ARVICA Lab',
  subtitle: 'سامانه جامع مدیریت آزمایشگاه هوشمند',
  description:
    'سامانه جامع مدیریت آزمایشگاه برای پذیرش، انجام آزمایش‌ها، گزارش‌دهی و تحلیل نتایج.',
  features: [
    { id: 'intake', text: 'مدیریت کامل پذیرش و نمونه‌ها' },
    { id: 'reporting', text: 'گزارش‌دهی و تحلیل هوشمند نتایج' },
    { id: 'portal', text: 'پنل اختصاصی بیماران و همکاران' },
  ],
  ctaLabel: 'بیشتر بدانید',
  accentColor: 'blue',
  highlights: [
    { label: 'پذیرش روزانه', value: '۱,۲۴۰' },
    { label: 'نمونه‌های فعال', value: '۳۲۵' },
    { label: 'دقت پایش کیفیت', value: '۹۸٪' },
  ],
};

export const AI_AGENTS_CONTENT: ProductCardContent = {
  id: 'ai-agents',
  routeHash: '#products/ai-agents',
  title: 'AI Agents',
  subtitle: 'دستیاران هوشمند ارتباط و اتوماسیون آزمایشگاه',
  description:
    'دستیاران هوشمند برای پاسخ به سوالات، راهنمایی بیماران، اتوماسیون و پیگیری نتایج.',
  features: [
    { id: 'support', text: 'پاسخ‌گویی هوشمند بیماران' },
    { id: 'automation', text: 'اتوماسیون فرآیندهای آزمایشگاه' },
    { id: 'workload', text: 'کاهش بار کاری تیم آزمایشگاه' },
  ],
  ctaLabel: 'بیشتر بدانید',
  accentColor: 'purple',
  highlights: [
    { label: 'پاسخ‌گویی ۲۴/۷', value: 'خودکار' },
    { label: 'زمان پاسخ میانگین', value: '۳ ثانیه' },
    { label: 'رضایت بیماران', value: '۹۶٪' },
  ],
};

export const DASHBOARD_KPIS: DashboardKpiItem[] = [
  { id: 'patients', label: 'پذیرش امروز', value: '۱,۲۴۰', altValue: '۱,۲۶۸' },
  { id: 'samples', label: 'نمونه فعال', value: '۳۲۵', altValue: '۳۳۹' },
  { id: 'accuracy', label: 'پایش کیفیت', value: '۹۸٪', altValue: '۹۹٪' },
];

export const CHAT_DEMO_CONVERSATIONS: ChatDemoConversation[] = [
  {
    id: 'lab-preparation',
    messages: [
      { id: 'm1', sender: 'patient', text: 'برای آزمایش خون از کجا شروع کنم؟ 🙂' },
      { id: 'm2', sender: 'agent', text: 'حتماً 🌷 نوع آزمایش رو بفرمایید تا راهنمای مناسب رو پیدا کنم.' },
    ],
    actions: [
      { id: 'classify-prep', label: 'موضوع درخواست بررسی شد' },
      { id: 'find-prep-guide', label: 'راهنمای مرتبط پیدا شد' },
      { id: 'prepare-prep-answer', label: 'پاسخ برای شما آماده شد' },
    ],
    requiresAgenticWorkflow: true,
  },
  {
    id: 'reschedule-visit',
    messages: [
      { id: 'm3', sender: 'patient', text: 'می‌خوام زمان مراجعه‌ام رو عوض کنم 😊' },
      { id: 'm4', sender: 'agent', text: 'با کمال میل 🌿 گزینه‌ها رو بررسی می‌کنم تا خودتون انتخاب کنید.' },
    ],
    actions: [
      { id: 'classify-reschedule', label: 'درخواست دسته‌بندی شد' },
      { id: 'check-options', label: 'گزینه‌های مناسب بررسی شد' },
      { id: 'confirm-selection', label: 'انتخاب نهایی با شماست' },
    ],
    requiresAgenticWorkflow: true,
  },
  {
    id: 'result-follow-up',
    messages: [
      { id: 'm5', sender: 'patient', text: 'جواب آزمایشم رو چطور پیگیری کنم؟ 🙋' },
      { id: 'm6', sender: 'agent', text: 'حتماً 😊 راهنمای پیگیری رو پیدا می‌کنم و مرحله بعد رو می‌فرستم.' },
    ],
    actions: [
      { id: 'identify-follow-up', label: 'درخواست شناسایی شد' },
      { id: 'find-follow-up', label: 'راهنمای پیگیری پیدا شد' },
      { id: 'prepare-follow-up', label: 'مراحل بعدی آماده شد' },
    ],
    requiresAgenticWorkflow: true,
  },
  {
    id: 'multiple-visits',
    messages: [
      { id: 'm7', sender: 'patient', text: 'برای خودم و مادرم دو وقت می‌خوام 🙏' },
      { id: 'm8', sender: 'agent', text: 'حتماً 🌸 درخواست‌ها رو جدا می‌کنم و پیشنهادها رو یک‌جا می‌فرستم.' },
    ],
    actions: [
      { id: 'separate-requests', label: 'درخواست‌ها تفکیک شدند' },
      { id: 'prepare-visits', label: 'گزینه‌های مناسب بررسی شد' },
      { id: 'share-choices', label: 'پیشنهادها برای انتخاب آماده شد' },
    ],
    requiresAgenticWorkflow: true,
  },
];

export function clampTiltAngle(angleDeg: number, maxDeg = ECOSYSTEM_ANIMATION_CONFIG.maxTiltDeg): number {
  return Math.max(-maxDeg, Math.min(maxDeg, angleDeg));
}

export function resolveProductByHash(hash: string): EcosystemProductId | null {
  if (hash === LAB_PLATFORM_CONTENT.routeHash) return 'arvica-lab';
  if (hash === AI_AGENTS_CONTENT.routeHash) return 'ai-agents';
  return null;
}
