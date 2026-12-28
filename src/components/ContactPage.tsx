import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AlertCircle, Check, Mail } from 'lucide-react';
import { ThemedSelect } from './ThemedSelect';
import { InquirySuccessPanel } from './InquirySuccessPanel';
import type { ThemeMode } from '../config/heroConfig';
import {
  createEmptyDemoRequest,
  DEMO_ORGANIZATION_TYPES,
  DEMO_TOPIC_OPTIONS,
  INQUIRY_FIELD_LIMITS,
  validateDemoRequest,
  type DemoRequestField,
  type DemoRequestValues,
} from '../config/demoRequest';
import { getVisibleContactErrors, type ContactTouchedFields } from '../config/contactFieldValidation';
import { useInquirySubmission } from '../hooks/useInquirySubmission';
import './ContactPage.css';
import './FormControls.css';

interface ContactPageProps {
  theme: ThemeMode;
  initialSubject?: string;
}

const CONTACT_METHODS = [
  { value: 'email', label: 'ایمیل' },
  { value: 'phone', label: 'تلفن' },
] as const;

const ORGANIZATION_TYPE_OPTIONS = DEMO_ORGANIZATION_TYPES.map(({ id, label }) => ({ value: id, label }));

function Field({
  id,
  label,
  required = false,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="contact-field space-y-1.5">
      <label id={`${id}-label`} htmlFor={id} className="flex items-center gap-1 text-sm font-bold text-inherit">
        {label}
        {required && <span aria-hidden="true" className="form-required-mark text-violet-600">*</span>}
      </label>
      {children}
      {hint && <p id={`${id}-hint`} className="text-xs leading-5 text-slate-500 dark:text-indigo-200/65">{hint}</p>}
      {error && <p id={`${id}-error`} className="contact-field__error flex items-start gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300" role="alert"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>{error}</span></p>}
    </div>
  );
}

export function ContactPage({ theme, initialSubject = '' }: ContactPageProps) {
  const isDark = theme === 'dark';
  const selectPortalRoot = typeof document === 'undefined' ? null : document.body;
  const [form, setForm] = useState<DemoRequestValues>(() => ({
    ...createEmptyDemoRequest(),
    topic: DEMO_TOPIC_OPTIONS.some((option) => option.value === initialSubject) ? initialSubject : '',
  }));
  const [touched, setTouched] = useState<ContactTouchedFields>({});
  const [submissionAttempted, setSubmissionAttempted] = useState(false);
  const errors = getVisibleContactErrors(form, touched, submissionAttempted, 'contact');
  const delivery = useInquirySubmission('contact');
  const successDialog = useRef<HTMLDialogElement>(null);
  const successStatus = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (delivery.status !== 'sent') return;
    const dialog = successDialog.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }, [delivery.status]);

  useEffect(() => {
    const topic = DEMO_TOPIC_OPTIONS.some((option) => option.value === initialSubject) ? initialSubject : '';
    setForm((current) => ({ ...current, topic }));
    setTouched({});
    setSubmissionAttempted(false);
    delivery.clearStatus();
  }, [initialSubject]);

  const controlClass = `min-h-12 w-full rounded-xl border px-4 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${
    isDark
      ? 'border-white/15 bg-white/[0.045] text-white placeholder:text-indigo-200/45 focus:border-violet-300 focus-visible:ring-offset-[#151334]'
      : 'border-indigo-200 bg-white/85 text-[#17133f] placeholder:text-slate-400 focus:border-violet-400 focus-visible:ring-offset-white'
  }`;

  const updateField = <K extends DemoRequestField>(field: K, value: DemoRequestValues[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (field === 'preferredContact' && value === 'email') {
      setTouched((current) => ({ ...current, phone: undefined }));
    }
    delivery.clearStatus();
  };

  const markTouched = (field: DemoRequestField) => setTouched((current) => current[field] ? current : { ...current, [field]: true });

  const errorProps = (field: DemoRequestField, inputId: string, hintId?: string) => ({
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': [hintId, errors[field] ? `${inputId}-error` : undefined].filter(Boolean).join(' ') || undefined,
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateDemoRequest(form, 'contact');
    setSubmissionAttempted(true);
    if (Object.keys(nextErrors).length > 0) {
      const formElement = event.currentTarget;
      window.requestAnimationFrame(() => {
        formElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
    }
    if (Object.keys(nextErrors).length === 0) void delivery.send(form);
  };

  return (
    <main dir="rtl" className="mx-auto w-full max-w-[1240px] px-4 pb-12 pt-8 sm:px-7 sm:pb-16 sm:pt-12 lg:px-8 lg:pb-20 lg:pt-16">
      <header className="mb-8 border-b border-violet-300/30 pb-7 sm:mb-11 sm:pb-9 lg:mb-14 lg:pb-11">
        <div className="flex items-center gap-2 text-sm font-bold text-violet-700 dark:text-violet-300">
          <Mail aria-hidden="true" className="h-4 w-4" />
          <span>ارتباط با آرویکا</span>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)] lg:items-end lg:gap-12">
          <h1 id="contact-page-title" className="signature-heading signature-heading--inline max-w-[760px] text-3xl font-extrabold leading-[1.45] sm:text-4xl lg:text-[2.8rem]">
            <span className="signature-phrase">تماس</span>{' '}
            <span className="signature-accent-line signature-phrase">
              <span className="signature-underline"><span className="signature-aurora" data-aurora-text>با ما</span></span>
            </span>
          </h1>
          <p className={`max-w-[560px] text-sm leading-7 sm:text-base sm:leading-8 ${isDark ? 'text-indigo-100/75' : 'text-[#49456c]'}`}>
            برای طرح پرسش، پیشنهاد، گفت‌وگو درباره همکاری یا هر موضوع دیگری، اطلاعات‌تان را در فرم زیر بنویسید.
          </p>
        </div>
      </header>

      <div>
        <section
          aria-labelledby="contact-form-title"
          className={`min-w-0 rounded-[22px] border p-5 sm:rounded-[28px] sm:p-8 lg:p-10 ${
            isDark
              ? 'border-white/10 bg-[#14122e]/75 text-indigo-50 shadow-[0_24px_70px_-48px_rgba(128,93,255,0.45)]'
              : 'border-white/90 bg-white/80 text-[#17133f] shadow-[0_24px_70px_-48px_rgba(79,56,160,0.34)]'
          }`}
          style={{ backdropFilter: 'blur(var(--arvica-glass-blur, 14px))', WebkitBackdropFilter: 'blur(var(--arvica-glass-blur, 14px))' }}
        >
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-current/10 pb-4 sm:mb-8 sm:pb-5">
            <div>
              <p className="text-xs font-bold tracking-wide text-violet-700 dark:text-violet-300">با آرویکا در ارتباط باشید</p>
              <h2 id="contact-form-title" className="mt-1 text-xl font-extrabold sm:text-2xl">فرم تماس</h2>
            </div>
            <span className="shrink-0 text-xs text-slate-500 dark:text-indigo-200/60"><span className="form-required-mark text-violet-600">*</span> موارد ضروری</span>
          </div>
        <form method="post" autoComplete="off" onSubmit={handleSubmit} noValidate className="contact-form form-control-scope space-y-5" data-contact-theme={theme} data-form-theme={theme}
          onBlur={(event) => {
            const target = event.target;
            if (!(target instanceof HTMLElement) || !target.id.startsWith('contact-')) return;
            // When choosing from a portalled dropdown, do not validate during its open-menu blur.
            if (target.getAttribute('aria-expanded') === 'true') return;
            const field = target.id.slice('contact-'.length) as DemoRequestField;
            if (Object.hasOwn(form, field)) markTouched(field);
          }}>
          <div aria-hidden="true" className="sr-only"><input tabIndex={-1} autoComplete="off" name="website" value={delivery.honeypot} onChange={e=>delivery.setHoneypot(e.target.value)} /></div>
          <fieldset disabled={delivery.status === 'sending' || delivery.status === 'sent'} className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
            <Field id="contact-fullName" label="نام و نام خانوادگی" required error={errors.fullName}>
              <input id="contact-fullName" autoComplete="off" required value={form.fullName} onChange={(event) => updateField('fullName', event.target.value)} className={controlClass} placeholder="نام و نام خانوادگی" {...errorProps('fullName', 'contact-fullName')} />
            </Field>
            <Field id="contact-roleTitle" label="نقش یا سمت" required error={errors.roleTitle}>
              <input id="contact-roleTitle" autoComplete="off" required value={form.roleTitle} onChange={(event) => updateField('roleTitle', event.target.value)} className={controlClass} placeholder="مثال: مدیر آزمایشگاه" {...errorProps('roleTitle', 'contact-roleTitle')} />
            </Field>
            <Field id="contact-workEmail" label="ایمیل کاری" required error={errors.workEmail}>
              <input id="contact-workEmail" type="email" autoComplete="off" dir="ltr" required value={form.workEmail} onChange={(event) => updateField('workEmail', event.target.value)} className={`${controlClass} text-left`} placeholder="name@organization.com" {...errorProps('workEmail', 'contact-workEmail')} />
            </Field>
            <Field id="contact-preferredContact" label="روش ترجیحی تماس">
              <ThemedSelect
                id="contact-preferredContact"
                name="preferredContact"
                value={form.preferredContact}
                options={CONTACT_METHODS}
                placeholder="انتخاب روش تماس"
                isDark={isDark}
                portalRoot={selectPortalRoot}
                onChange={(value) => updateField('preferredContact', value as DemoRequestValues['preferredContact'])}
                aria-labelledby="contact-preferredContact-label"
              />
            </Field>
            <Field id="contact-organizationName" label="نام آزمایشگاه یا سازمان" required error={errors.organizationName}>
              <input id="contact-organizationName" autoComplete="off" required value={form.organizationName} onChange={(event) => updateField('organizationName', event.target.value)} className={controlClass} placeholder="نام مجموعه" {...errorProps('organizationName', 'contact-organizationName')} />
            </Field>
            <Field id="contact-topic" label="موضوع گفت‌وگو" required error={errors.topic}>
              <ThemedSelect
                id="contact-topic"
                name="topic"
                required
                value={form.topic}
                options={DEMO_TOPIC_OPTIONS}
                placeholder="انتخاب موضوع"
                isDark={isDark}
                portalRoot={selectPortalRoot}
                onChange={(value) => { updateField('topic', value); markTouched('topic'); }}
                aria-labelledby="contact-topic-label"
                {...errorProps('topic', 'contact-topic')}
              />
            </Field>
            {form.preferredContact === 'phone' && (
              <Field id="contact-phone" label="شماره تماس" required hint="برای هماهنگی تلفنی، شماره تماس معتبر وارد کنید." error={errors.phone}>
                <input id="contact-phone" type="tel" autoComplete="off" inputMode="tel" dir="ltr" required value={form.phone} onChange={(event) => updateField('phone', event.target.value)} className={`${controlClass} text-left`} placeholder="09123456789" {...errorProps('phone', 'contact-phone', 'contact-phone-hint')} />
              </Field>
            )}
            <Field id="contact-organizationType" label="نوع مجموعه" error={errors.organizationType}>
              <ThemedSelect
                id="contact-organizationType"
                name="organizationType"
                value={form.organizationType}
                options={ORGANIZATION_TYPE_OPTIONS}
                placeholder="انتخاب نوع مجموعه (اختیاری)"
                isDark={isDark}
                portalRoot={selectPortalRoot}
                onChange={(value) => { updateField('organizationType', value); markTouched('organizationType'); }}
                aria-labelledby="contact-organizationType-label"
                {...errorProps('organizationType', 'contact-organizationType')}
              />
            </Field>
            <Field id="contact-city" label="شهر" error={errors.city}>
              <input id="contact-city" autoComplete="off" maxLength={INQUIRY_FIELD_LIMITS.city} value={form.city} onChange={(event) => updateField('city', event.target.value)} className={controlClass} placeholder="نام شهر (اختیاری)" {...errorProps('city', 'contact-city')} />
            </Field>
            <div className="sm:col-span-2">
              <Field id="contact-description" label="پیام شما" hint="اطلاعات بیماران یا پرونده‌های پزشکی را ننویسید." error={errors.description}>
                <textarea id="contact-description" {...errorProps('description', 'contact-description', 'contact-description-hint')} rows={4} maxLength={INQUIRY_FIELD_LIMITS.description} value={form.description} onChange={(event) => updateField('description', event.target.value)} className={`${controlClass} min-h-28 resize-y py-3`} placeholder="موضوع یا پیام‌تان را بنویسید." />
              </Field>
            </div>
          </fieldset>

          <div className="border-t border-current/10 pt-5">
            <button type="submit" disabled={delivery.status === 'sending' || delivery.status === 'sent'} className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#6D39E8] to-[#35219B] px-6 py-3 text-sm font-bold text-white shadow-[0_12px_28px_-12px_rgba(72,40,178,0.65)] transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">
              <span>{delivery.status === 'sending' ? 'در حال ارسال…' : delivery.status === 'sent' ? 'درخواست دریافت شد' : 'ارسال پیام'}</span><Check aria-hidden="true" className="h-4 w-4" />
            </button>
            <a href="/privacy/" target="_blank" rel="noopener noreferrer" className="mt-3 block text-center text-xs font-medium text-violet-700 underline-offset-4 hover:underline focus-visible:outline-violet-500 dark:text-violet-300">سیاست حریم خصوصی</a>
          </div>
          {(delivery.status === 'sent' || delivery.status === 'error') && (
            <p ref={successStatus} tabIndex={-1} className={`contact-form__result flex items-start gap-2 rounded-xl border px-4 py-3 text-sm font-semibold leading-6 ${delivery.status === 'error' ? (isDark ? 'border-rose-300/20 bg-rose-300/[0.07] text-rose-100' : 'border-rose-300 bg-rose-50 text-rose-950') : isDark ? 'border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-100' : 'border-emerald-300/60 bg-emerald-50 text-emerald-950'}`} role="status">
              {delivery.status === 'error' ? <AlertCircle aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" /> : <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" />}
              <span>{delivery.message}</span>
            </p>
          )}
        </form>
        {delivery.status === 'sent' && (
          <dialog ref={successDialog} aria-labelledby="contact-success-title" aria-describedby="contact-success-description" onClose={() => successStatus.current?.focus({ preventScroll: true })} className={`fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-11/12 max-w-md overflow-y-auto rounded-[1.75rem] border p-5 shadow-2xl backdrop:bg-slate-950/65 backdrop:backdrop-blur-sm sm:p-7 ${isDark ? 'border-violet-300/20 bg-[#151238] text-white' : 'border-indigo-100 bg-[#FCFBFF] text-[#110D3C]'}`}>
            <InquirySuccessPanel kind="contact" theme={theme} titleId="contact-success-title" descriptionId="contact-success-description" onClose={() => successDialog.current?.close()} />
          </dialog>
        )}
        </section>

      </div>
    </main>
  );
}
