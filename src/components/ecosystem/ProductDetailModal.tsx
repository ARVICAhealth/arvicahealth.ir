import React, { useLayoutEffect, useRef } from 'react';
import { ArrowRight, CheckCircle2, FlaskConical, MessageSquare, X } from 'lucide-react';
import {
  AI_AGENTS_CONTENT,
  LAB_PLATFORM_CONTENT,
  type EcosystemProductId,
} from '../../config/ecosystemConfig';
import type { ThemeMode } from '../../config/heroConfig';

interface ProductDetailModalProps {
  productId: EcosystemProductId | null;
  theme: ThemeMode;
  onClose: () => void;
  onRequestDemo: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  productId,
  theme,
  onClose,
  onRequestDemo,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useLayoutEffect(() => {
    if (!productId) return undefined;

    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Focus is part of opening the dialog, not an animation. It should also
    // work when painting is delayed or motion is disabled.
    dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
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
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [productId]);

  if (!productId) return null;

  const isDark = theme === 'dark';
  const product = productId === 'arvica-lab' ? LAB_PLATFORM_CONTENT : AI_AGENTS_CONTENT;
  const isLab = productId === 'arvica-lab';

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-slate-950/55 p-3 backdrop-blur-sm sm:p-4"
      onClick={() => closeRef.current()}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-[560px] overflow-y-auto overscroll-contain rounded-3xl border p-4 shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:p-8 ${
          isDark
            ? 'border-indigo-400/25 bg-[#151238] text-white'
            : 'border-indigo-100 bg-white text-[#110D3C]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          data-autofocus
          onClick={() => closeRef.current()}
          aria-label="بستن صفحه محصول"
          className={`absolute left-3 top-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 sm:left-5 sm:top-5 ${
            isDark ? 'hover:bg-white/10 text-indigo-200' : 'hover:bg-indigo-50 text-slate-600'
          }`}
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 items-center gap-3.5 pe-10">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              background: isLab
                ? isDark
                  ? 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)'
                  : '#DFE8FF'
                : 'linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)',
            }}
          >
            {isLab ? (
              <FlaskConical className={`h-6 w-6 ${isDark ? 'text-white' : 'text-[#2563EB]'}`} />
            ) : (
              <MessageSquare className="h-6 w-6 text-white" />
            )}
          </div>
          <div className="min-w-0">
            <h2 id="product-detail-title" className="break-words font-latin text-xl font-extrabold sm:text-2xl">
              {product.title}
            </h2>
            <p className={`text-xs font-medium ${isDark ? 'text-indigo-200/80' : 'text-slate-500'}`}>
              {product.subtitle}
            </p>
          </div>
        </div>

        <p className={`mt-4 text-sm leading-7 ${isDark ? 'text-indigo-100/90' : 'text-slate-600'}`}>
          {product.description}
        </p>

        {/* Key Operational Highlights */}
        <div className="mt-5 grid grid-cols-1 gap-2 min-[380px]:grid-cols-3 sm:gap-3">
          {product.highlights.map((item) => (
            <div
              key={item.label}
              className={`rounded-2xl border p-3 text-center ${
                isDark
                  ? 'border-indigo-400/20 bg-white/5'
                  : 'border-indigo-100 bg-indigo-50/50'
              }`}
            >
              <div className="text-base font-extrabold tabular-nums">{item.value}</div>
              <div className={`mt-1 text-[11px] ${isDark ? 'text-indigo-200/75' : 'text-slate-500'}`}>
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* Verified Capabilities */}
        <ul className="mt-5 space-y-2.5">
          {product.features.map((feat) => (
            <li key={feat.id} className="flex items-center gap-2.5 text-sm font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-violet-500" />
              <span>{feat.text}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-signature-button="primary"
            onClick={() => {
              onClose();
              onRequestDemo();
            }}
            className="h-11 min-w-0 flex-1 cursor-pointer rounded-full px-3 text-sm font-semibold text-white shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 sm:px-6"
            style={{
              background: isDark
                ? 'linear-gradient(90deg, #4B32C8 0%, #7354EF 100%)'
                : 'linear-gradient(90deg, #211975 0%, #613AD8 100%)',
            }}
          >
            درخواست دمو {product.title}
          </button>
          <button
            type="button"
            onClick={() => closeRef.current()}
            data-signature-button="secondary"
            className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 sm:px-5 ${
              isDark
                ? 'border-indigo-400/30 text-indigo-100 hover:bg-white/5'
                : 'border-indigo-200 text-slate-700 hover:bg-indigo-50'
            }`}
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت</span>
          </button>
        </div>
      </div>
    </div>
  );
};
