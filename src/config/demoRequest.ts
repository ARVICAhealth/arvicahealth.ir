import { INDUSTRY_TABS } from './solutionsConfig';

export const DEMO_TOPIC_OPTIONS = [
  { value: 'consultation', label: 'مشاوره رایگان' },
  { value: 'other', label: 'سایر موضوعات' },
  { value: 'arvica-lab', label: 'پلتفرم دیجیتال آزمایشگاه' },
  { value: 'ai-agents', label: 'دستیاران هوشمند آزمایشگاه' },
  ...INDUSTRY_TABS.map(({ id, label }) => ({ value: id, label })),
] as const;

export const DEMO_ORGANIZATION_TYPES = INDUSTRY_TABS.map(({ id, label }) => ({ id, label }));

export type PreferredContact = 'email' | 'phone';

export interface DemoRequestValues {
  fullName: string;
  workEmail: string;
  organizationName: string;
  roleTitle: string;
  topic: string;
  organizationType: string;
  city: string;
  description: string;
  preferredContact: PreferredContact;
  phone: string;
}

export type DemoRequestField = keyof DemoRequestValues;
export type DemoRequestErrors = Partial<Record<DemoRequestField, string>>;

// Keep these limits aligned with the inquiry worker's validation.
export const INQUIRY_FIELD_LIMITS = {
  fullName: 100,
  workEmail: 254,
  organizationName: 180,
  roleTitle: 120,
  city: 100,
  description: 500,
  phone: 32,
} as const;

export const DEMO_DESCRIPTION_LIMIT = 300;

export function createEmptyDemoRequest(): DemoRequestValues {
  return {
    fullName: '',
    workEmail: '',
    organizationName: '',
    roleTitle: '',
    topic: '',
    organizationType: '',
    city: '',
    description: '',
    preferredContact: 'email',
    phone: '',
  };
}

// Match the worker's deliberately restricted ASCII mailbox syntax.
const EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
const PHONE_PATTERN = /^(?:\+?98|0)?9\d{9}$|^\d{8,14}$/;
const validTopics = new Set<string>(DEMO_TOPIC_OPTIONS.map(({ value }) => value));
const validOrganizationTypes = new Set<string>(DEMO_ORGANIZATION_TYPES.map(({ id }) => id));

export function validateDemoRequest(values: DemoRequestValues, kind: 'demo' | 'contact' = 'demo'): DemoRequestErrors {
  const errors: DemoRequestErrors = {};
  const fullName = values.fullName.trim();
  const organizationName = values.organizationName.trim();
  const roleTitle = values.roleTitle.trim();
  const workEmail = values.workEmail.trim();

  if (fullName.length < 2) errors.fullName = 'نام و نام خانوادگی را وارد کنید.';
  if (!EMAIL_PATTERN.test(workEmail) || workEmail.includes('..')) errors.workEmail = 'یک ایمیل کاری معتبر وارد کنید.';
  if (organizationName.length < 2) errors.organizationName = 'نام آزمایشگاه یا سازمان را وارد کنید.';
  if (roleTitle.length < 2) errors.roleTitle = 'نقش یا سمت خود را وارد کنید.';
  if (!validTopics.has(values.topic)) errors.topic = 'یک موضوع معتبر انتخاب کنید.';

  for (const field of Object.keys(INQUIRY_FIELD_LIMITS) as (keyof typeof INQUIRY_FIELD_LIMITS)[]) {
    if (field === 'phone' && values.preferredContact !== 'phone') continue;
    const limit = field === 'description' && kind === 'demo' ? DEMO_DESCRIPTION_LIMIT : INQUIRY_FIELD_LIMITS[field];
    if (values[field].length > limit) errors[field] = 'تعداد نویسه‌های این فیلد بیش از حد مجاز است.';
  }

  if (values.organizationType && !validOrganizationTypes.has(values.organizationType)) {
    errors.organizationType = 'یک نوع مجموعه معتبر انتخاب کنید.';
  }

  if (values.preferredContact === 'phone') {
    const cleanedPhone = values.phone.replace(/[۰-۹٠-٩]/g, (digit) =>
      String(digit.charCodeAt(0) - (digit >= '۰' ? 0x06f0 : 0x0660))).replace(/[\s\-().]/g, '');
    if (!PHONE_PATTERN.test(cleanedPhone)) {
      errors.phone = 'برای تماس تلفنی، شماره معتبر وارد کنید. مثال: 09123456789';
    }
  }

  return errors;
}

