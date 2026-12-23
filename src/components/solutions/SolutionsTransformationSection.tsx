import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useArtboardContentHeight } from '../../hooks/useArtboardContentHeight';
import {
  computeSectionScale,
  INDUSTRY_SOLUTIONS,
  INDUSTRY_TABS,
  SOLUTIONS_DEFAULT_SPLIT_PCT,
  SOLUTIONS_REF_HEIGHT,
  SOLUTIONS_REF_WIDTH,
  type IndustryId,
} from '../../config/solutionsConfig';
import type { ThemeMode } from '../../config/heroConfig';
import { IndustrySelector } from './IndustrySelector';
import { SolutionsHeader } from './SolutionsHeader';
import { TransformationComparison } from './TransformationComparison';

interface SolutionsTransformationSectionProps {
  theme: ThemeMode;
  isStatic: boolean;
  initialSplitPct?: number;
}

export const SolutionsTransformationSection: React.FC<
  SolutionsTransformationSectionProps
> = ({ theme, isStatic, initialSplitPct = SOLUTIONS_DEFAULT_SPLIT_PCT }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedIndustry, setSelectedIndustry] =
    useState<IndustryId>('diagnostic-labs');
  const [isInView, setIsInView] = useState(isStatic);
  const [hasEntered, setHasEntered] = useState(isStatic);
  const [viewportW, setViewportW] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : SOLUTIONS_REF_WIDTH
  );

  useEffect(() => {
    const onResize = () => setViewportW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Warm the comparison images only once the section is near the viewport, so the
  // first screen of the home page does not download all eight scenes up front.
  useEffect(() => {
    if (typeof window === 'undefined' || !hasEntered) return;
    const primary = INDUSTRY_SOLUTIONS['diagnostic-labs'];
    [primary.beforeImage, primary.afterImage].forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const timer = window.setTimeout(() => {
      INDUSTRY_TABS.forEach((t) => {
        if (t.id === 'diagnostic-labs') return;
        const cfg = INDUSTRY_SOLUTIONS[t.id];
        [cfg.beforeImage, cfg.afterImage].forEach((src) => {
          const img = new Image();
          img.src = src;
        });
      });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [hasEntered]);

  // IntersectionObserver pauses offscreen loops & triggers entrance + discovery sweep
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

  const { scale, layout } = useMemo(
    () => computeSectionScale(viewportW),
    [viewportW]
  );

  const activeSolution = INDUSTRY_SOLUTIONS[selectedIndustry];
  const artboardRef = useRef<HTMLDivElement | null>(null);
  const artboardHeight = useArtboardContentHeight(artboardRef, SOLUTIONS_REF_HEIGHT, layout === 'desktop');

  return (
    <section
      ref={sectionRef}
      id="solutions"
      aria-label="مسیرهای قابل بررسی برای تحول دیجیتال آزمایشگاه و مراکز درمانی"
      className="relative w-full overflow-hidden"
      style={{
        '--solution-layout-scale': layout === 'desktop' ? scale : 1,
        ...(layout === 'desktop' ? { height: `${Math.round(artboardHeight * scale)}px` } : {}),
      } as React.CSSProperties}
    >
      {layout === 'desktop' ? (
        /* DESKTOP: Exact 1672x861 Proportional Artboard */
        <div className="relative z-10 flex h-full w-full items-start justify-center">
          <div
            ref={artboardRef}
            className="relative shrink-0"
            style={{
              width: `${SOLUTIONS_REF_WIDTH}px`,
              height: `${artboardHeight}px`,
              transform: scale === 1 ? undefined : `scale(${scale})`,
              transformOrigin: 'top center',
            }}
          >
            {/* Header (Y: 8..195) */}
            <div className="absolute inset-x-0 top-[8px]">
              <SolutionsHeader
                theme={theme}
                isVisible={hasEntered}
                isStatic={isStatic}
              />
            </div>

            {/* 4 Industry Pill Tabs */}
            <div className="absolute inset-x-0 top-[177px] mx-auto w-[1260px]">
              <IndustrySelector
                selectedIndustry={selectedIndustry}
                onSelectIndustry={setSelectedIndustry}
                theme={theme}
                isStatic={isStatic}
                isVisible={hasEntered}
              />
            </div>

            {/* Comparison Stage + Overlapping Panels */}
            <div className="absolute inset-x-0 top-[268px]">
              <TransformationComparison
                solution={activeSolution}
                theme={theme}
                isStatic={isStatic}
                isInView={isInView}
                isVisible={hasEntered}
                initialSplitPct={initialSplitPct}
                layoutMode="desktop"
              />
            </div>

          </div>
        </div>
      ) : (
        /* TABLET & MOBILE RESPONSIVE FLOW */
        <div className="relative z-10 mx-auto flex w-full max-w-[980px] flex-col items-center px-4 py-10 sm:px-6 sm:py-12">
          <SolutionsHeader
            theme={theme}
            isVisible={hasEntered}
            isStatic={isStatic}
          />

          <div className="mt-6 w-full max-w-[780px]">
            <IndustrySelector
              selectedIndustry={selectedIndustry}
              onSelectIndustry={setSelectedIndustry}
              theme={theme}
              isStatic={isStatic}
              isVisible={hasEntered}
            />
          </div>

          <div className="mt-6 w-full">
            <TransformationComparison
              solution={activeSolution}
              theme={theme}
              isStatic={isStatic}
              isInView={isInView}
              isVisible={hasEntered}
              initialSplitPct={initialSplitPct}
              layoutMode={layout}
            />
          </div>

        </div>
      )}
    </section>
  );
};
