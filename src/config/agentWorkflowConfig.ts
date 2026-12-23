import { cycleArtworkIndex, resolveArtworkSwipe } from './artworkCarousel';

/** Illustrative, configurable workflows, not claims of currently enabled capabilities. */
export const AGENT_WORKFLOW_ROLES = [
  {
    id: 'blue',
    short: 'مراجع',
    label: 'دستیار مراجع',
    tasks: [
      { title: 'راهنمایی خدمات', detail: 'اطلاعات و آمادگی' },
      { title: 'پیگیری درخواست', detail: 'گام بعدی و وضعیت' },
      { title: 'بررسی انسانی', detail: 'ارجاع موارد حساس' },
    ],
  },
  {
    id: 'green',
    short: 'پذیرش',
    label: 'دستیار پذیرش',
    tasks: [
      { title: 'راهنمایی پذیرش', detail: 'اطلاعات اولیه' },
      { title: 'پیگیری فرآیند', detail: 'کارهای تکراری منتخب' },
      { title: 'بررسی کارکنان', detail: 'موارد نیازمند تأیید' },
    ],
  },
  {
    id: 'purple',
    short: 'مدیر',
    label: 'دستیار مدیر',
    tasks: [
      { title: 'مرور گردش‌کار', detail: 'نمای کلی فعالیت‌ها' },
      { title: 'گزارش‌های منتخب', detail: 'متناسب با دسترسی' },
      { title: 'تصمیم انسانی', detail: 'پیشنهاد برای بررسی' },
    ],
  },
  {
    id: 'red',
    short: 'کارشناس',
    label: 'دستیار کارشناس',
    tasks: [
      { title: 'مرور فهرست کار', detail: 'وظایف تعریف‌شده' },
      { title: 'چک‌لیست منتخب', detail: 'راهنمای گام‌ها' },
      { title: 'تأیید کارشناس', detail: 'موارد حساس' },
    ],
  },
] as const;

export type AgentWorkflowRole = typeof AGENT_WORKFLOW_ROLES[number]['id'];

export function cycleAgentRoleIndex(index: number, step: number): number {
  return cycleArtworkIndex(index, step, AGENT_WORKFLOW_ROLES.length);
}

export const resolveAgentSwipe = resolveArtworkSwipe;
