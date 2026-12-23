import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  clampSliderPercent,
  SOLUTIONS_ANIMATION_CONFIG,
  SOLUTIONS_DEFAULT_SPLIT_PCT,
  SOLUTIONS_DISCOVERY_TARGET_PCT,
  stepSliderByKey,
  type IndustrySolutionConfig,
} from '../../config/solutionsConfig';
import type { ThemeMode } from '../../config/heroConfig';
import { AfterSceneLayer, BeforeSceneLayer } from './ComparisonSceneLayers';
import { SolutionInfoPanel } from './SolutionInfoPanels';

interface TransformationComparisonProps {
  solution: IndustrySolutionConfig;
  theme: ThemeMode;
  isStatic: boolean;
  isInView: boolean;
  isVisible: boolean;
  initialSplitPct?: number;
  layoutMode: 'desktop' | 'tablet' | 'mobile';
}

export const TransformationComparison: React.FC<TransformationComparisonProps> = ({
  solution,
  theme,
  isStatic,
  isInView,
  isVisible,
  initialSplitPct = SOLUTIONS_DEFAULT_SPLIT_PCT,
  layoutMode,
}) => {
  const isDark = theme === 'dark';
  const stageRef = useRef<HTMLDivElement | null>(null);
  const splitRef = useRef<number>(clampSliderPercent(initialSplitPct));
  const userInteractedRef = useRef<boolean>(false);
  const discoveryFrameRef = useRef<number | null>(null);
  const discoveryTimeoutRef = useRef<number | null>(null);

  const pointerRef = useRef<{ id: number; left: number; width: number; grabOffset: number } | null>(null);
  const pendingSplitRef = useRef<number | null>(null);
  const dragFrameRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHandleHighlighted, setIsHandleHighlighted] = useState(false);
  const [ariaValue, setAriaValue] = useState<number>(clampSliderPercent(initialSplitPct));
  const [isCrossfading, setIsCrossfading] = useState(false);

  const applySplitPercent = useCallback((pct: number, commitAria = false) => {
    const clamped = clampSliderPercent(pct);
    splitRef.current = clamped;
    if (stageRef.current) {
      stageRef.current.style.setProperty('--split-pct', `${clamped}%`);
    }
    if (commitAria) {
      setAriaValue(clamped);
    }
  }, []);

  const cancelDiscovery = useCallback(() => {
    userInteractedRef.current = true;
    if (discoveryTimeoutRef.current !== null) {
      window.clearTimeout(discoveryTimeoutRef.current);
      discoveryTimeoutRef.current = null;
    }
    if (discoveryFrameRef.current !== null) {
      window.cancelAnimationFrame(discoveryFrameRef.current);
      discoveryFrameRef.current = null;
    }
    setIsHandleHighlighted(false);
  }, []);

  // Ensure initial CSS variable matches prop
  useEffect(() => {
    applySplitPercent(initialSplitPct, true);
  }, [initialSplitPct, applySplitPercent]);

  // Brief crossfade cue when switching industries
  useEffect(() => {
    if (isStatic) return;
    setIsCrossfading(true);
    const t = window.setTimeout(
      () => setIsCrossfading(false),
      SOLUTIONS_ANIMATION_CONFIG.sceneCrossfadeMs
    );
    return () => window.clearTimeout(t);
  }, [solution.id, isStatic]);

  // One-time Signature Discovery Sweep (42% -> 65% -> 42%) when entering viewport
  useEffect(() => {
    if (isStatic || !isInView || userInteractedRef.current) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const prefersStart = splitRef.current;
    const targetPct = SOLUTIONS_DISCOVERY_TARGET_PCT;

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const animatePhase = (from: number, to: number, durationMs: number, onDone?: () => void) => {
      const startTime = performance.now();
      const tick = (now: number) => {
        if (userInteractedRef.current || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          cancelDiscovery();
          applySplitPercent(prefersStart, true);
          return;
        }
        const elapsed = Math.min(1, (now - startTime) / durationMs);
        const eased = easeInOutCubic(elapsed);
        applySplitPercent(from + (to - from) * eased, elapsed >= 1);
        if (elapsed < 1) {
          discoveryFrameRef.current = window.requestAnimationFrame(tick);
        } else {
          onDone?.();
        }
      };
      discoveryFrameRef.current = window.requestAnimationFrame(tick);
    };

    discoveryTimeoutRef.current = window.setTimeout(() => {
      if (userInteractedRef.current) return;
      setIsHandleHighlighted(true);
      animatePhase(
        prefersStart,
        targetPct,
        SOLUTIONS_ANIMATION_CONFIG.discoverySweepOutMs,
        () => {
          animatePhase(
            targetPct,
            prefersStart,
            SOLUTIONS_ANIMATION_CONFIG.discoveryReturnMs,
            () => {
              userInteractedRef.current = true;
              setIsHandleHighlighted(false);
            }
          );
        }
      );
    }, SOLUTIONS_ANIMATION_CONFIG.discoveryInitialDelayMs);

    return () => {
      if (discoveryTimeoutRef.current !== null) {
        window.clearTimeout(discoveryTimeoutRef.current);
      }
      if (discoveryFrameRef.current !== null) {
        window.cancelAnimationFrame(discoveryFrameRef.current);
      }
    };
  }, [isInView, isStatic, applySplitPercent, cancelDiscovery]);

  // Cache the stage bounds when the gesture starts, then coalesce pointer
  // events into one visual update per refresh frame. Vertical touch scrolling
  // is native and a pointer cancellation never snaps the divider elsewhere.
  const percentAt = (clientX: number) => {
    const rect = pointerRef.current;
    return rect && rect.width > 0
      ? clampSliderPercent(((clientX - rect.left - rect.grabOffset) / rect.width) * 100)
      : splitRef.current;
  };

  const startDrag = (e: React.PointerEvent<HTMLDivElement>, moveImmediately: boolean, fromHandle = false) => {
    if (!e.isPrimary || (e.button !== 0 && e.pointerType === 'mouse') || pointerRef.current) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    pointerRef.current = {
      id: e.pointerId, left: rect.left, width: rect.width,
      grabOffset: fromHandle ? e.clientX - rect.left - rect.width * splitRef.current / 100 : 0,
    };
    cancelDiscovery();
    setIsDragging(true);
    try { stage.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    if (moveImmediately) applySplitPercent(percentAt(e.clientX));
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-info-panel]')) return;
    startDrag(e, e.pointerType !== 'touch');
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerRef.current?.id !== e.pointerId) return;
    pendingSplitRef.current = percentAt(e.clientX);
    if (dragFrameRef.current !== null) return;
    dragFrameRef.current = requestAnimationFrame(() => {
      dragFrameRef.current = null;
      if (pendingSplitRef.current !== null) applySplitPercent(pendingSplitRef.current);
      pendingSplitRef.current = null;
    });
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    if (pointerRef.current?.id !== e.pointerId) return;
    const final = cancelled ? splitRef.current : percentAt(e.clientX);
    pointerRef.current = null;
    pendingSplitRef.current = null;
    if (dragFrameRef.current !== null) cancelAnimationFrame(dragFrameRef.current);
    dragFrameRef.current = null;
    setIsDragging(false);
    try { stageRef.current?.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    applySplitPercent(final, true);
  };

  useEffect(() => () => {
    if (dragFrameRef.current !== null) cancelAnimationFrame(dragFrameRef.current);
  }, []);

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const next = stepSliderByKey(splitRef.current, e.key);
    if (next === null) return;
    e.preventDefault();
    cancelDiscovery();
    applySplitPercent(next, true);
  };

  const isDesktop = layoutMode === 'desktop';
  const isTablet = layoutMode === 'tablet';
  const isMobile = layoutMode === 'mobile';

  return (
    <div
      id="solutions-comparison-panel"
      role="tabpanel"
      aria-labelledby={`industry-tab-${solution.id}`}
      className={`relative z-20 w-full ${
        isStatic ? '' : 'transition-[opacity,transform] duration-[380ms] ease-out'
      } ${isVisible || isStatic ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
    >
      {/* Wrapper holding the Comparison Stage + Overlapping Desktop/Tablet Info Panels */}
      <div className="relative mx-auto w-full">
        {/* Interactive Before/After Comparison Stage */}
        <div
          ref={stageRef}
          dir="ltr"
          data-testid="solutions-comparison-stage"
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={(e) => finishDrag(e)}
          onPointerCancel={(e) => finishDrag(e, true)}
          onLostPointerCapture={(e) => finishDrag(e, true)}
          className={`relative mx-auto overflow-hidden border select-none cursor-ew-resize ${
            isDesktop
              ? 'h-[424px] w-[1342px] rounded-[28px]'
              : isTablet
              ? 'h-[360px] w-[calc(100%-120px)] rounded-[24px]'
              : 'aspect-[16/10] min-h-[220px] w-full rounded-[20px]'
          } ${
            isDark
              ? 'border-indigo-300/26 shadow-[0_26px_60px_-14px_rgba(4,2,20,0.9)]'
              : 'border-white shadow-[0_24px_54px_-16px_rgba(104,92,210,0.34)]'
          }`}
          style={
            {
              ['--split-pct' as string]: `${clampSliderPercent(initialSplitPct)}%`,
              touchAction: 'pan-y',
            } as React.CSSProperties
          }
        >
          {/* Base Full-Width Layer: AFTER ARVICA (Right Side) */}
          <div
            className={`absolute inset-0 ${
              isStatic ? '' : 'transition-opacity duration-300'
            } ${isCrossfading ? 'opacity-90' : 'opacity-100'}`}
          >
            <AfterSceneLayer solution={solution} isStatic={isStatic} isInView={isInView} />
          </div>

          {/* Top Full-Width Clipped Layer: BEFORE ARVICA (Left Side) */}
          <div
            data-testid="solutions-before-layer"
            className={`absolute inset-0 ${isDragging ? 'will-change-[clip-path]' : ''} ${
              isStatic ? '' : 'transition-opacity duration-300'
            } ${isCrossfading ? 'opacity-90' : 'opacity-100'}`}
            style={{
              clipPath: 'inset(0 calc(100% - var(--split-pct, 42%)) 0 0)',
            }}
          >
            <BeforeSceneLayer solution={solution} isStatic={isStatic} isInView={isInView} />
          </div>

          {/* Subtle Inner Edge Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/35"
          />

          {/* Bright Glowing Vertical Divider Line */}
          <div
            aria-hidden="true"
            data-testid="solutions-divider-line"
            className="pointer-events-none absolute inset-y-0 -translate-x-1/2"
            style={{ left: 'var(--split-pct, 42%)', zIndex: 25 }}
          >
            <div
              className={`h-full transition-all duration-150 ${
                isDragging || isHandleHighlighted ? 'w-[3.5px]' : 'w-[3px]'
              }`}
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.65) 0%, #FFFFFF 22%, #FFFFFF 78%, rgba(255,255,255,0.65) 100%)',
                boxShadow:
                  isDragging || isHandleHighlighted
                    ? '0 0 22px rgba(255,255,255,0.98), 0 0 34px rgba(139,92,246,0.9)'
                    : '0 0 14px rgba(255,255,255,0.9), 0 0 22px rgba(139,92,246,0.55)',
              }}
            />
          </div>

          {/* Interactive Draggable Circular Glass Slider Handle */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="مقایسه چالش‌های رایج و مسیر قابل بررسی"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(ariaValue)}
            aria-valuetext={`${Math.round(ariaValue)} درصد نمای چالش‌های رایج`}
            data-testid="solutions-slider-handle"
            onKeyDown={handleSliderKeyDown}
            onPointerDown={(e) => {
              e.stopPropagation();
              startDrag(e, false, true);
            }}
            style={{
              // Keep the full thumb and focus target in-frame at 0% and 100%.
              '--comparison-handle-size': isMobile ? '44px' : 'max(52px, calc(44px / var(--solution-layout-scale, 1)))',
              left: 'clamp(calc(var(--comparison-handle-size) / 2), var(--split-pct, 42%), calc(100% - var(--comparison-handle-size) / 2))',
              top: '50%',
              zIndex: 30,
              touchAction: 'pan-y',
            } as React.CSSProperties}
            className="group/handle absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 focus-visible:ring-4 focus-visible:ring-violet-500/75"
          >
            {/* Outer Luminous Halo Ring */}
            <div
              className={`flex items-center justify-center rounded-full border-2 transition-transform duration-150 ${
                isDragging || isHandleHighlighted
                  ? 'scale-110 ring-4 ring-violet-400/50'
                  : 'group-hover/handle:scale-105 group-focus-visible/handle:ring-4 group-focus-visible/handle:ring-violet-500/75'
              } ${
                isDark
                  ? 'border-violet-200/85 bg-[#ECEAFF]/95 shadow-[0_0_26px_rgba(139,92,246,0.8)]'
                  : 'border-white bg-white/95 shadow-[0_8px_28px_rgba(99,40,223,0.42)]'
              }`}
              style={{
                width: 'var(--comparison-handle-size)',
                height: 'var(--comparison-handle-size)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
            >
              <div className="flex items-center justify-center gap-0.5 text-[#5B24DB]">
                <ChevronLeft className={isMobile ? 'h-[14px] w-[14px]' : 'h-[18px] w-[18px]'} strokeWidth={2.6} />
                <ChevronRight className={isMobile ? 'h-[14px] w-[14px]' : 'h-[18px] w-[18px]'} strokeWidth={2.6} />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Comparison details below the image at every screen size */}
      <div dir="rtl" className="mx-auto mt-5 grid w-full grid-cols-1 gap-4 md:grid-cols-2">
          <SolutionInfoPanel
            variant="after"
            title={solution.afterTitle}
            items={solution.afterItems}
            industryKey={solution.id}
            theme={theme}
            isStatic={isStatic}
            isVisible={isVisible}
            compact
          />
          <SolutionInfoPanel
            variant="before"
            title={solution.beforeTitle}
            items={solution.beforeItems}
            industryKey={solution.id}
            theme={theme}
            isStatic={isStatic}
            isVisible={isVisible}
            compact
          />
      </div>
    </div>
  );
};
