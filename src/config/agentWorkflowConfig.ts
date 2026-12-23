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
  const count = AGENT_WORKFLOW_ROLES.length;
  return ((index + step) % count + count) % count;
}

/** Ignore vertical scrolling and short touches; a left swipe advances the carousel. */
export function resolveAgentSwipe(deltaX: number, deltaY: number): -1 | 0 | 1 {
  if (Math.abs(deltaX) <= 45 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.5) return 0;
  return deltaX < 0 ? 1 : -1;
}
