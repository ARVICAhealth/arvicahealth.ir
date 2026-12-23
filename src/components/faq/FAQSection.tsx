import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useArtboardContentHeight } from '../../hooks/useArtboardContentHeight';
import type { ThemeMode } from '../../config/heroConfig';
import {
  computeFaqSectionScale,
  FAQ_DEFAULT_ACTIVE_ID,
  FAQ_REF_HEIGHT,
  FAQ_REF_WIDTH,
  toggleFaqItem,
  type FaqItemId,
} from '../../config/faqConfig';
import { FAQAccordion } from './FAQAccordion';
import { FAQHeader } from './FAQHeader';

interface FAQSectionProps {
  theme: ThemeMode;
  isStatic: boolean;
  initialFaqId?: FaqItemId | null;
  onRequestDemo?: () => void;
  onFreeAdvice?: () => void;
}

export const FAQSection: React.FC<FAQSectionProps> = ({
  theme,
  isStatic,
  initialFaqId = FAQ_DEFAULT_ACTIVE_ID,
  onRequestDemo,
  onFreeAdvice,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeFaqId, setActiveFaqId] = useState<FaqItemId | null>(initialFaqId);
  const [isInView, setIsInView] = useState(isStatic);
  const [hasEntered, setHasEntered] = useState(isStatic);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [viewportW, setViewportW] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : FAQ_REF_WIDTH
  );

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Track viewport width for proportional artboard scaling & responsive layout
  useEffect(() => {
    const onResize = () => setViewportW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // IntersectionObserver gates entrance & pauses idle animations offscreen
  useEffect(() => {
    if (isStatic) {
      setIsInView(true);
      setHasEntered(true);
      return;
    }
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      setHasEntered(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasEntered(true);
        }
      },
      { threshold: 0.14 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [isStatic]);

  const handleToggleFaq = useCallback((id: FaqItemId) => {
    setActiveFaqId((prev) => toggleFaqItem(prev, id));
  }, []);

  const { scale, layout } = useMemo(
    () => computeFaqSectionScale(viewportW),
    [viewportW]
  );

  const effectiveStatic = isStatic || prefersReducedMotion;
  const extraDesktopHeight =
    activeFaqId === 'demo-request'
      ? 68
      : activeFaqId === 'pricing'
      ? 52
      : activeFaqId === 'what-is-arvica'
      ? 36
      : 0;
  const artboardRef = useRef<HTMLDivElement | null>(null);
  const desktopArtboardHeight = useArtboardContentHeight(
    artboardRef,
    FAQ_REF_HEIGHT + extraDesktopHeight,
    layout === 'desktop',
  );

  return (
    <section
      ref={sectionRef}
      id="faq"
      aria-label="پرسش‌های متداول درباره زیرساخت دیجیتال آرویکا"
      data-active-faq={activeFaqId ?? 'none'}
      className="relative w-full overflow-hidden"
      style={{
        '--faq-layout-scale': layout === 'desktop' ? scale : 1,
        ...(layout === 'desktop'
          ? {
              height: `${Math.round(desktopArtboardHeight * scale)}px`,
              transition: effectiveStatic ? undefined : 'height 300ms ease-out',
            }
          : {}),
      } as React.CSSProperties}
    >
      {layout === 'desktop' ? (
        /* DESKTOP: Exact 1774x440 Proportional Artboard (expands cleanly when Q1/Q3/Q4 open) */
        <div className="relative z-10 flex h-full w-full items-start justify-center">
          <div
            ref={artboardRef}
            className="relative shrink-0"
            style={{
              width: `${FAQ_REF_WIDTH}px`,
              height: `${desktopArtboardHeight}px`,
              transform: scale === 1 ? undefined : `scale(${scale})`,
              transformOrigin: 'top center',
            }}
          >
            {/* Centered Header (Y: 8..130) */}
            <div className="absolute inset-x-0 top-[8px]">
              <FAQHeader
                theme={theme}
                isStatic={effectiveStatic}
                isVisible={hasEntered}
              />
            </div>

            {/* Single-Column Accordion Container (X: 448..1300, W: 852, Y: 144) */}
            <div
              className="absolute"
              style={{ left: '448px', top: '144px', width: '852px', zIndex: 25 }}
            >
              <FAQAccordion
                activeFaqId={activeFaqId}
                onToggleFaq={handleToggleFaq}
                theme={theme}
                isStatic={effectiveStatic}
                isInView={isInView}
                isVisible={hasEntered}
                layoutMode="desktop"
                onRequestDemo={onRequestDemo}
                onFreeAdvice={onFreeAdvice}
              />
            </div>
          </div>
        </div>
      ) : (
        /* TABLET & MOBILE RESPONSIVE FLOW */
        <div
          className={`relative z-10 mx-auto flex w-full flex-col items-center py-10 sm:py-12 ${
            layout === 'tablet' ? 'max-w-[900px] px-4 min-[900px]:px-8' : 'max-w-[640px] px-4 pb-16'
          }`}
        >
          <FAQHeader
            theme={theme}
            isStatic={effectiveStatic}
            isVisible={hasEntered}
          />

          <div className="mt-7 w-full">
            <FAQAccordion
              activeFaqId={activeFaqId}
              onToggleFaq={handleToggleFaq}
              theme={theme}
              isStatic={effectiveStatic}
              isInView={isInView}
              isVisible={hasEntered}
              layoutMode={layout}
              onRequestDemo={onRequestDemo}
                onFreeAdvice={onFreeAdvice}
            />
          </div>
        </div>
      )}
    </section>
  );
};
