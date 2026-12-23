/**
 * Public-facing, fictional UI illustrations informed by the NanoLabWeb source code.
 * These are not live KPIs, real admissions, patient records or universal plan entitlements.
 */
export const PLATFORM_PANEL_ROLES = [
  {
    id: 'admin',
    short: 'مدیریت',
    label: 'پنل مدیریت آزمایشگاه',
    caption: 'نمای کلی پذیرش و وضعیت گردش‌کار',
    title: 'مرکز کنترل',
    action: '۷ روز اخیر',
    kpis: [
      { label: 'پذیرش جدید', value: '۱۲۸' },
      { label: 'در انتظار بررسی', value: '۱۲' },
      { label: 'تکمیل‌شده', value: '۸۶' },
    ],
    detail: 'روند پذیرش',
    strip: { label: 'نیازمند رسیدگی', value: '۱۲ مورد' },
  },
  {
    id: 'lab',
    short: 'همکار',
    label: 'پنل آزمایشگاه همکار',
    caption: 'ثبت و پیگیری محموله‌های آزمایشگاهی',
    title: 'محموله‌های همکار',
    action: 'ثبت پذیرش +',
    kpis: [
      { label: 'محموله فعال', value: '۸' },
      { label: 'نیازمند اقدام', value: '۳' },
      { label: 'تکمیل‌شده', value: '۱۴' },
    ],
    detail: 'محموله‌های اخیر',
    rows: [
      { code: 'نمونه ۰۱', count: '۴ پذیرش', status: 'در حال بررسی', tone: 'blue' },
      { code: 'نمونه ۰۲', count: '۲ پذیرش', status: 'نیازمند اقدام', tone: 'warn' },
      { code: 'نمونه ۰۳', count: '۶ پذیرش', status: 'تکمیل‌شده', tone: 'ok' },
    ],
  },
  {
    id: 'doctor',
    short: 'پزشک',
    label: 'پنل پزشک و کلینیک',
    caption: 'ثبت درخواست، پیگیری پذیرش و دسترسی به نتایج',
    title: 'داشبورد پزشک',
    action: 'ثبت پذیرش +',
    kpis: [
      { label: 'کل پذیرش‌ها', value: '۲۴' },
      { label: 'پذیرش فعال', value: '۶' },
      { label: 'تکمیل‌شده', value: '۱۸' },
    ],
    detail: 'وضعیت پذیرش‌ها',
    strip: { label: 'نیازمند بازبینی', value: '۲ مورد' },
  },
  {
    id: 'patient',
    short: 'مراجع',
    label: 'درگاه مراجعان',
    caption: 'پذیرش دیجیتال، پیگیری درخواست و دریافت جواب',
  },
] as const;

export type PlatformPanel = typeof PLATFORM_PANEL_ROLES[number];
export type PlatformPanelId = PlatformPanel['id'];
export const PLATFORM_PANEL_SAMPLE_LABEL = 'داده‌های نمونه';
