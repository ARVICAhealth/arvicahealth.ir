import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, ChevronDown, X } from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import { ThemedSelect } from './ThemedSelect';
import { InquirySuccessPanel } from './InquirySuccessPanel';
import {
  createEmptyDemoRequest,
  DEMO_ORGANIZATION_TYPES,
  DEMO_TOPIC_OPTIONS,
  DEMO_DESCRIPTION_LIMIT,
  INQUIRY_FIELD_LIMITS,
  validateDemoRequest,
  type DemoRequestField,
  type DemoRequestValues,
} from '../config/demoRequest';
import { getVisibleContactErrors, type ContactTouchedFields } from '../config/contactFieldValidation';
import { useInquirySubmission } from '../hooks/useInquirySubmission';
import './FormControls.css';

const PREFERRED_CONTACT_OPTIONS = [
  { value: 'email', label: 'ایمیل (پیش‌فرض)' },
  { value: 'phone', label: 'تماس تلفنی' },
];
const ORGANIZATION_TYPE_OPTIONS = DEMO_ORGANIZATION_TYPES.map(({ id, label }) => ({ value: id, label }));

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeMode;
}

interface FieldProps {
  id: string;
  label: string;
  isDark: boolean;
  required?: boolean;
  optional?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ id, label, isDark, required, optional, error, hint, children }: FieldProps) {
  const descriptionId = [hint ? `${id}-hint` : undefined, error ? `${id}-error` : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center gap-2">
        <label id={`${id}-label`} htmlFor={id} className="text-sm font-semibold">
          {label}
          {required && <span className="form-required-mark ms-1 text-violet-600" aria-hidden="true">*</span>}
        </label>
        {optional && (
          <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            اختیاری
          </span>
        )}
      </div>
      {React.isValidElement(children)
        ? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
            'aria-invalid': Boolean(error),
            'aria-describedby': descriptionId,
          'aria-labelledby': `${id}-label`,
          })
        : children}
      {hint && (
        <p id={`${id}-hint`} className={`mt-1.5 text-xs leading-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{hint}</p>
      )}
      {error && (
        <p id={`${id}-error`} className="form-field-error mt-1.5 flex items-start gap-1.5 text-xs font-semibold leading-5" role="alert">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>{error}</span>
        </p>
      )}
    </div>
  );
}

export const DemoModal: React.FC<DemoModalProps> = ({ isOpen, onClose, theme }) => {
  const isDark = theme === 'dark';
  const [form, setForm] = useState<DemoRequestValues>(createEmptyDemoRequest);
  const [touched, setTouched] = useState<ContactTouchedFields>({});
  const [submissionAttempted, setSubmissionAttempted] = useState(false);
  const errors = getVisibleContactErrors(form, touched, submissionAttempted);
  const delivery = useInquirySubmission('demo');
  const dialogRef = useRef<HTMLElement | null>(null);
  const [dialogPortalRoot, setDialogPortalRoot] = useState<HTMLElement | null>(null);
  const closeRef = useRef<() => void>(() => undefined);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const setDialogNode = useCallback((node: HTMLElement | null) => {
    dialogRef.current = node;
    setDialogPortalRoot(node);
  }, []);

  const closeDialog = useCallback(() => {
    if (delivery.status === 'sending') return;
    setForm(createEmptyDemoRequest());
    setTouched({});
    setSubmissionAttempted(false);
    delivery.reset();
    onCloseRef.current();
  }, [delivery.reset, delivery.status]);
  closeRef.current = closeDialog;

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // The heading exists when the modal's effect runs. Focus immediately rather
    // than waiting on a frame; a slow display or busy tab must not leave focus on
    // the background contact form. Focusing the heading avoids the mobile keyboard.
    dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'button, input:not([type=hidden]), select, textarea, summary, a[href], [tabindex]'
      )).filter((element) => element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[inert], [aria-hidden="true"]') && element.getClientRects().length > 0);

      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const initialHeading = dialogRef.current.querySelector('[data-autofocus]');
      if (event.shiftKey && (document.activeElement === initialHeading || document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused?.isConnected && previouslyFocused.getClientRects().length && !previouslyFocused.closest('[inert]')) {
        previouslyFocused.focus({ preventScroll: true });
      } else {
        // Opening from a mobile menu can remove its trigger. Return to the visible navbar control.
        const headerControls = document.querySelectorAll<HTMLElement>('header [data-signature-button=primary], header button[aria-controls=mobile-navigation-overlay]');
        Array.from(headerControls).find((node) => node.getClientRects().length)?.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && delivery.status === 'sent') dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }, [isOpen, delivery.status]);

  if (!isOpen || typeof document === 'undefined') return null;

  const controlClass = `h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus-visible:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/25 ${
    isDark
      ? 'border-white/15 bg-white/[0.045] text-white placeholder:text-slate-500'
      : 'border-indigo-200 bg-white/80 text-slate-900 placeholder:text-slate-400'
  }`;
  const secondaryControlClass = `h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus-visible:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/20 ${
    isDark
      ? 'border-white/10 bg-white/[0.025] text-white placeholder:text-slate-500'
      : 'border-indigo-100 bg-indigo-50/30 text-slate-900 placeholder:text-slate-400'
  }`;
  const errorBorder = (field: DemoRequestField) => errors[field]
    ? 'border-rose-500 focus-visible:border-rose-500 focus-visible:ring-rose-500/20'
    : '';

  const updateField = <K extends DemoRequestField>(field: K, value: DemoRequestValues[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (field === 'preferredContact' && value === 'email') {
      setTouched((current) => ({ ...current, phone: undefined }));
    }
    delivery.clearStatus();
  };

  const markTouched = (field: DemoRequestField) => setTouched((current) => current[field] ? current : { ...current, [field]: true });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateDemoRequest(form);
    setSubmissionAttempted(true);
    delivery.clearStatus();

    if (Object.keys(nextErrors).length) {
      const formElement = event.currentTarget;
      if (nextErrors.organizationType || nextErrors.city || nextErrors.description) {
        formElement.querySelector('details')?.setAttribute('open', '');
      }
      window.requestAnimationFrame(() => {
        formElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    void delivery.send(form);
  };

  return createPortal(
    <div
      dir="rtl"
      className="fixed inset-0 z-[100] flex items-center justify-center overscroll-contain bg-slate-950/65 p-2 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeDialog();
      }}
    >
      <section
        ref={setDialogNode}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-modal-title"
        aria-describedby="demo-modal-description"
        tabIndex={-1}
        className={`w-full ${delivery.status === 'sent' ? 'max-w-md' : 'max-w-[760px]'} overflow-y-auto overscroll-contain rounded-3xl border p-4 shadow-2xl sm:p-7 ${
          isDark
            ? 'max-h-[calc(100dvh-1rem)] border-violet-300/20 bg-[#151238] text-white shadow-black/40 sm:max-h-[calc(100dvh-2.5rem)]'
            : 'max-h-[calc(100dvh-1rem)] border-indigo-100 bg-[#FCFBFF] text-[#110D3C] shadow-indigo-950/20 sm:max-h-[calc(100dvh-2.5rem)]'
        }`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {delivery.status === 'sent' ? (
          <InquirySuccessPanel kind="demo" theme={theme} titleId="demo-modal-title" descriptionId="demo-modal-description" onClose={closeDialog} />
        ) : (<>
        <div className="mb-5 flex items-start justify-between gap-4 sm:mb-6">
          <div className="min-w-0">
            <h2 id="demo-modal-title" data-autofocus tabIndex={-1} className="text-lg font-bold sm:text-2xl">
              درخواست دمو آرویکا
            </h2>
            <p id="demo-modal-description" className={`mt-1.5 text-sm leading-6 ${isDark ? 'text-indigo-100/75' : 'text-slate-600'}`}>
              درباره نیازهای مجموعه، کارهای تکراری و فرصت‌های استفاده از هوش مصنوعی بگویید تا مسیر گفت‌وگو روشن‌تر شود.
            </p>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            aria-label="بستن فرم درخواست دمو"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 ${
              isDark ? 'text-indigo-100 hover:bg-white/10' : 'text-slate-600 hover:bg-indigo-100/70'
            }`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form method="post" autoComplete="off" onSubmit={handleSubmit} noValidate className="form-control-scope space-y-4" data-form-theme={theme}
          onBlur={(event) => {
            const target = event.target;
            if (!(target instanceof HTMLElement) || !target.id.startsWith('demo-') || target.getAttribute('aria-expanded') === 'true') return;
            const field = target.id.slice('demo-'.length) as DemoRequestField;
            if (Object.hasOwn(form, field)) markTouched(field);
          }}>
          <div aria-hidden="true" className="sr-only"><input tabIndex={-1} autoComplete="off" name="website" value={delivery.honeypot} onChange={e=>delivery.setHoneypot(e.target.value)} /></div>
          <fieldset disabled={delivery.status === 'sending'} className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
            <Field id="demo-fullName" label="نام و نام خانوادگی" isDark={isDark} required error={errors.fullName}>
              <input
                id="demo-fullName"
                type="text"
                name="name"
                maxLength={INQUIRY_FIELD_LIMITS.fullName}
                autoComplete="off"
                required
                value={form.fullName}
                onChange={(event) => updateField('fullName', event.target.value)}
                className={`${controlClass} ${errorBorder('fullName')}`}
                placeholder="نام و نام خانوادگی"
              />
            </Field>

            <Field id="demo-roleTitle" label="نقش یا سمت" isDark={isDark} required error={errors.roleTitle}>
              <input
                id="demo-roleTitle"
                type="text"
                name="roleTitle"
                maxLength={INQUIRY_FIELD_LIMITS.roleTitle}
                autoComplete="off"
                required
                value={form.roleTitle}
                onChange={(event) => updateField('roleTitle', event.target.value)}
                className={`${controlClass} ${errorBorder('roleTitle')}`}
                placeholder="مثال: مدیر آزمایشگاه"
              />
            </Field>

            <Field id="demo-workEmail" label="ایمیل کاری" isDark={isDark} required error={errors.workEmail}>
              <input
                id="demo-workEmail"
                type="email"
                name="email"
                maxLength={INQUIRY_FIELD_LIMITS.workEmail}
                autoComplete="off"
                dir="ltr"
                required
                value={form.workEmail}
                onChange={(event) => updateField('workEmail', event.target.value)}
                className={`${controlClass} text-left ${errorBorder('workEmail')}`}
                placeholder="name@organization.com"
              />
            </Field>

            <Field id="demo-preferredContact" label="روش ترجیحی تماس" isDark={isDark} optional>
              <ThemedSelect
                id="demo-preferredContact"
                name="preferredContact"
                value={form.preferredContact}
                options={PREFERRED_CONTACT_OPTIONS}
                placeholder="انتخاب روش تماس"
                isDark={isDark}
                portalRoot={dialogPortalRoot}
                onChange={(value) => updateField('preferredContact', value as DemoRequestValues['preferredContact'])}
              />
            </Field>

            <div className="sm:col-span-2">
              <Field id="demo-organizationName" label="نام آزمایشگاه یا سازمان" isDark={isDark} required error={errors.organizationName}>
                <input
                  id="demo-organizationName"
                  type="text"
                  name="organization"
                  maxLength={INQUIRY_FIELD_LIMITS.organizationName}
                  autoComplete="off"
                  required
                  value={form.organizationName}
                  onChange={(event) => updateField('organizationName', event.target.value)}
                  className={`${controlClass} ${errorBorder('organizationName')}`}
                  placeholder="نام مجموعه"
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field id="demo-topic" label="موضوع مورد علاقه" isDark={isDark} required error={errors.topic}>
                <ThemedSelect
                  id="demo-topic"
                  name="topic"
                  required
                  value={form.topic}
                  options={DEMO_TOPIC_OPTIONS}
                  placeholder="انتخاب موضوع"
                  isDark={isDark}
                  portalRoot={dialogPortalRoot}
                  onChange={(value) => { updateField('topic', value); markTouched('topic'); }}
                />
              </Field>
            </div>

            {form.preferredContact === 'phone' && (
              <div className="sm:col-span-2">
                <Field id="demo-phone" label="شماره تماس" isDark={isDark} required error={errors.phone} hint="این شماره فقط زمانی لازم است که تماس تلفنی را انتخاب کنید.">
                  <input
                    id="demo-phone"
                    type="tel"
                    name="tel"
                    maxLength={INQUIRY_FIELD_LIMITS.phone}
                    autoComplete="off"
                    inputMode="tel"
                    dir="ltr"
                    required
                    value={form.phone}
                    onChange={(event) => updateField('phone', event.target.value)}
                    className={`${controlClass} text-left ${errorBorder('phone')}`}
                    placeholder="09123456789"
                  />
                </Field>
              </div>
            )}
          </fieldset>

          <details className={`group overflow-hidden rounded-xl border transition-colors ${
            isDark ? 'border-white/15 bg-white/[0.045]' : 'border-indigo-200 bg-white/80'
          }`}>
            <summary className={`flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3.5 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500 ${
              isDark ? 'text-white hover:bg-white/[0.04] group-open:bg-white/[0.04]' : 'text-slate-900 hover:bg-indigo-50/60 group-open:bg-indigo-50/60'
            }`}>
              <span>
                اطلاعات تکمیلی <span className={`ms-1 text-xs font-normal ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>(اختیاری)</span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-violet-600 transition-transform group-open:rotate-180">
                <ChevronDown className="h-4 w-4" />
              </span>
            </summary>
            <fieldset disabled={delivery.status === 'sending'} className={`grid grid-cols-1 gap-x-4 gap-y-4 border-t px-3.5 pb-3.5 pt-4 sm:grid-cols-2 ${
              isDark ? 'border-white/10' : 'border-indigo-100'
            }`}>
              <Field id="demo-organizationType" label="نوع مجموعه" isDark={isDark} optional error={errors.organizationType}>
                <ThemedSelect
                  id="demo-organizationType"
                  name="organizationType"
                  value={form.organizationType}
                  options={ORGANIZATION_TYPE_OPTIONS}
                  placeholder="انتخاب کنید"
                  isDark={isDark}
                  portalRoot={dialogPortalRoot}
                  onChange={(value) => { updateField('organizationType', value); markTouched('organizationType'); }}
                />
              </Field>

              <Field id="demo-city" label="شهر" isDark={isDark} optional error={errors.city}>
                <input
                  id="demo-city"
                  type="text"
                  name="city"
                  maxLength={INQUIRY_FIELD_LIMITS.city}
                  autoComplete="off"
                  value={form.city}
                  onChange={(event) => updateField('city', event.target.value)}
                  className={`${secondaryControlClass} ${errorBorder('city')}`}
                  placeholder="نام شهر"
                />
              </Field>

              <div className="sm:col-span-2">
                <Field id="demo-description" label="توضیحات کوتاه" isDark={isDark} optional error={errors.description} hint="لطفاً اطلاعات بیماران یا پرونده‌های پزشکی را وارد نکنید.">
                  <textarea
                    id="demo-description"
                    name="description"
                    rows={3}
                    maxLength={DEMO_DESCRIPTION_LIMIT}
                    value={form.description}
                    onChange={(event) => updateField('description', event.target.value)}
                    className={`${secondaryControlClass} h-auto min-h-24 resize-y py-3 ${errorBorder('description')}`}
                    placeholder="اگر نکته‌ای برای هماهنگی دمو دارید، کوتاه بنویسید."
                  />
                </Field>
              </div>
            </fieldset>
          </details>

          <p className={`flex items-start gap-2 text-xs leading-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            فقط اطلاعات کاری لازم برای هماهنگی دمو را وارد کنید. از ثبت اطلاعات بیماران، پرونده پزشکی یا شناسه‌های حساس خودداری کنید.
          </p>

          {delivery.status === 'error' && (
            <p role="status" aria-live="polite" className={`flex items-start gap-2 rounded-2xl border p-3.5 text-sm leading-6 ${isDark ? 'border-amber-300/20 bg-amber-300/[0.06] text-amber-100' : 'border-amber-300/50 bg-amber-50 text-amber-950'}`}>
              <AlertCircle aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" />{delivery.message}
            </p>
          )}

          <button
            type="submit"
            disabled={delivery.status === 'sending'}
            data-signature-button="primary"
            className="h-12 w-full cursor-pointer rounded-2xl px-5 text-sm font-bold text-white shadow-lg shadow-violet-950/15 outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white active:scale-[0.99] dark:focus-visible:ring-offset-[#151238] sm:h-13"
            style={{
              background: isDark
                ? 'linear-gradient(100deg, #4B32C8 0%, #7C5CFF 100%)'
                : 'linear-gradient(100deg, #211975 0%, #613AD8 100%)',
            }}
          >
            {delivery.status === 'sending' ? 'در حال ارسال…' : 'ارسال درخواست دمو'}
          </button>
          <a href="/privacy/" target="_blank" rel="noopener noreferrer" className={`block text-center text-xs font-medium underline-offset-4 hover:underline focus-visible:outline-violet-500 ${isDark ? 'text-violet-300' : 'text-violet-700'}`}>سیاست حریم خصوصی</a>
        </form>
        </>)}
      </section>
    </div>,
    document.body
  );
};
