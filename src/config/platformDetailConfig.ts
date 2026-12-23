/**
 * Public product preview, not connected to an operational workspace.
 * Every number and identifier is synthetic, and configured modules may differ.
 */
export const PLATFORM_DETAIL_TABS = [
  { id: 'manager', label: 'مدیریت', title: 'نمای کلی پذیرش‌ها', subtitle: 'وضعیت فرایندهای منتخب در یک نگاه' },
  { id: 'admission', label: 'پذیرش', title: 'پیگیری پذیرش‌ها', subtitle: 'نمونه‌ای از مدیریت وضعیت درخواست‌ها' },
  { id: 'partner', label: 'آزمایشگاه همکار', title: 'محموله‌های آزمایشگاه همکار', subtitle: 'ثبت و پیگیری پذیرش‌های مرتبط با محموله‌ها' },
  { id: 'patient', label: 'مراجعان', title: 'درگاه مراجعان', subtitle: 'مسیرهای پذیرش، پیگیری درخواست و دسترسی به نتایج' },
] as const;

export type PlatformDetailTab = typeof PLATFORM_DETAIL_TABS[number]['id'];
export const PLATFORM_DETAIL_DISCLAIMER = 'نمای نمونه؛ ماژول‌ها و امکانات بر اساس طرح فعال قابل پیکربندی هستند.';

type Status = 'done' | 'active' | 'waiting';
export const PLATFORM_DETAIL_STATUSES = {
  done: { label: 'تکمیل‌شده', color: '#936cec' },
  active: { label: 'در حال انجام', color: '#62c4b0' },
  waiting: { label: 'در انتظار بررسی', color: '#e7bb86' },
} satisfies Record<Status, { label: string; color: string }>;

interface SampleRow {
  code: string;
  route: string;
  status: Status;
}
export const PLATFORM_DETAIL_ADMISSIONS: readonly SampleRow[] = [
  { code: 'AR-0128', route: 'آزمایشگاه همکار', status: 'done' },
  { code: 'AR-0127', route: 'مراجعه مستقیم', status: 'active' },
  { code: 'AR-0126', route: 'ارجاع پزشک', status: 'waiting' },
];
export const PLATFORM_DETAIL_SHIPMENTS: readonly SampleRow[] = [
  { code: 'SH-0021', route: '۴ پذیرش نمونه', status: 'done' },
  { code: 'SH-0020', route: '۲ پذیرش نمونه', status: 'active' },
  { code: 'SH-0019', route: '۶ پذیرش نمونه', status: 'waiting' },
];
export const PLATFORM_DETAIL_COUNTS = {
  manager: { total: 128, done: 68, active: 36, waiting: 24 },
  admission: { total: 32, done: 12, active: 14, waiting: 6 },
  partner: { total: 21, done: 12, active: 6, waiting: 3 },
} as const;

/** Horizontal tab navigation follows visual order in an RTL tablist. */
export function resolvePlatformDetailTab(index: number, key: string): number | null {
  const last = PLATFORM_DETAIL_TABS.length - 1;
  switch (key) {
    case 'ArrowLeft': return index === last ? 0 : index + 1;
    case 'ArrowRight': return index === 0 ? last : index - 1;
    case 'Home': return 0;
    case 'End': return last;
    default: return null;
  }
}
