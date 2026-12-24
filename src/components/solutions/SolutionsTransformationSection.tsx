import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useArtboardContentHeight } from '../../hooks/useArtboardContentHeight';
import { useViewportWidth } from '../../hooks/useViewportSize';
import {
  computeSectionScale,
  INDUSTRY_SOLUTIONS,
  COMPARISON_IMAGE_SIZES,
  comparisonImageSrcSet,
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
  const viewportW = useViewportWidth();

  const [pendingIndustry, setPendingIndustry] = useState<IndustryId | null>(null);
  const [sceneError, setSceneError] = useState(false);
  const selectionVersion = useRef(0);
  const prefetchCache = useRef(new Map<string, Promise<HTMLImageElement[]>>());

  /** Prefetch only an intended pair, using precisely the same responsive
   * candidate-selection attributes as the mounted scene. No all-six timer. */
  const loadIndustry = useCallback((id: IndustryId) => {
    const key = `${id}:${window.innerWidth}:${window.innerHeight}:${window.devicePixelRatio}`;
    const existing = prefetchCache.current.get(key);
    if (existing) return existing;
    const config = INDUSTRY_SOLUTIONS[id];
    const loading = Promise.all([config.beforeImage, config.afterImage].map((source) => {
      const image = new Image();
      image.decoding = 'async';
      image.sizes = COMPARISON_IMAGE_SIZES;
      image.srcset = comparisonImageSrcSet(source);
      image.src = source;
      return image.decode().then(() => image);
    }));
    // Retain decoded image objects for the current viewport, rather than
    // accumulating decoded surfaces through every responsive resize.
    if (prefetchCache.current.size >= 8) prefetchCache.current.clear();
    prefetchCache.current.set(key, loading);
    // A failed or interrupted load remains retryable.
    void loading.catch(() => prefetchCache.current.delete(key));
    return loading;
  }, []);

  const warmOnIntent = useCallback((id: IndustryId) => {
    if (id === selectedIndustry) return;
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (connection?.saveData || connection?.effectiveType?.includes('2g')) return;
    void loadIndustry(id).catch(() => undefined);
  }, [loadIndustry, selectedIndustry]);

  const selectIndustry = useCallback(async (id: IndustryId) => {
    const version = ++selectionVersion.current;
    setSceneError(false);
    if (id === selectedIndustry) {
      setPendingIndustry(null);
      return;
    }
    // Keep the existing comparison, its handle and information visible
    // while the selected images download and decode.
    setPendingIndustry(id);
    try {
      await loadIndustry(id);
      if (selectionVersion.current === version) setSelectedIndustry(id);
    } catch {
      if (selectionVersion.current === version) setSceneError(true);
    } finally {
      if (selectionVersion.current === version) setPendingIndustry(null);
    }
  }, [loadIndustry, selectedIndustry]);

  useEffect(() => () => { selectionVersion.current += 1; }, []);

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
      { threshold: 0, rootMargin: "0px 0px 80px 0px" }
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
      <span className="sr-only" role="status">
        {sceneError ? 'تصویر راهکار بارگیری نشد؛ دوباره تلاش کنید.' : pendingIndustry ? 'در حال آماده‌سازی تصویر راهکار انتخابی' : ''}
      </span>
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
                onSelectIndustry={selectIndustry}
                onIntent={warmOnIntent}
                pendingIndustry={pendingIndustry}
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
              onSelectIndustry={selectIndustry}
                onIntent={warmOnIntent}
                pendingIndustry={pendingIndustry}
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
