import React, { useRef } from 'react';
import { Building2, FlaskConical, Share2, Stethoscope } from 'lucide-react';
import {
  INDUSTRY_TABS,
  SOLUTIONS_ANIMATION_CONFIG,
  type IndustryId,
} from '../../config/solutionsConfig';
import type { ThemeMode } from '../../config/heroConfig';

interface IndustrySelectorProps {
  selectedIndustry: IndustryId;
  onSelectIndustry: (id: IndustryId) => void;
  onIntent?: (id: IndustryId) => void;
  pendingIndustry?: IndustryId | null;
  theme: ThemeMode;
  isStatic: boolean;
  isVisible: boolean;
}

const TAB_ICONS: Record<IndustryId, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  'diagnostic-labs': FlaskConical,
  hospitals: Building2,
  clinics: Stethoscope,
  'lab-networks': Share2,
};

export const IndustrySelector: React.FC<IndustrySelectorProps> = ({
  selectedIndustry,
  onSelectIndustry,
  onIntent,
  pendingIndustry,
  theme,
  isStatic,
  isVisible,
}) => {
  const isDark = theme === 'dark';
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    // RTL tablist: ArrowLeft moves forward (next tab visually left), ArrowRight moves backward
    if (e.key === 'ArrowLeft') {
      nextIndex = (index + 1) % INDUSTRY_TABS.length;
    } else if (e.key === 'ArrowRight') {
      nextIndex = (index - 1 + INDUSTRY_TABS.length) % INDUSTRY_TABS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = INDUSTRY_TABS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const targetTab = INDUSTRY_TABS[nextIndex];
      onSelectIndustry(targetTab.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      dir="rtl"
      role="tablist"
      aria-label="انتخاب نوع مرکز درمانی و آزمایشگاهی"
      className="relative z-20 grid w-full grid-cols-2 gap-2.5 sm:gap-3.5 min-[1280px]:flex min-[1280px]:items-center min-[1280px]:justify-center min-[1280px]:gap-4"
    >
      {INDUSTRY_TABS.map((tab, idx) => {
        const Icon = TAB_ICONS[tab.id];
        const isSelected = selectedIndustry === tab.id;

        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            id={`industry-tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={isSelected}
            aria-controls="solutions-comparison-panel"
            tabIndex={isSelected ? 0 : -1}
            data-testid={`industry-tab-${tab.id}`}
            aria-busy={pendingIndustry === tab.id || undefined}
            onPointerEnter={() => onIntent?.(tab.id)}
            onPointerDown={() => onIntent?.(tab.id)}
            onFocus={() => onIntent?.(tab.id)}
            onClick={() => onSelectIndustry(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`group relative flex [--industry-tab-min:46px] min-w-0 items-center justify-center gap-1.5 rounded-full border px-2 py-2 text-center text-[11px] font-bold leading-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 sm:[--industry-tab-min:54px] sm:gap-2.5 sm:px-3 sm:text-[14.5px] min-[1280px]:h-[56px] min-[1280px]:[--industry-tab-min:56px] min-[1280px]:min-w-[274px] min-[1280px]:shrink-0 min-[1280px]:whitespace-nowrap min-[1280px]:px-6 min-[1280px]:py-0 min-[1280px]:text-[16px] ${
              isStatic ? '' : 'transition-all duration-300 ease-out'
            } ${
              isVisible || isStatic ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-1'
            } ${
              isSelected
                ? isDark
                  ? 'border-violet-300/45 text-white shadow-[0_12px_30px_-6px_rgba(124,58,237,0.68)]'
                  : 'border-violet-400/40 text-white shadow-[0_12px_28px_-6px_rgba(99,40,223,0.48)]'
                : isDark
                ? 'border-indigo-300/22 bg-[#16133E]/80 text-indigo-100 hover:border-violet-400/45 hover:bg-[#1D194E]/90'
                : 'border-white/95 bg-white/75 text-[#141042] shadow-[0_10px_24px_-8px_rgba(116,104,214,0.22)] hover:bg-white/95 hover:border-[#C4B5FD]'
            }`}
            style={{
              minHeight: 'max(var(--industry-tab-min, 46px), calc(44px / var(--solution-layout-scale, 1)))',
              background: isSelected
                ? isDark
                  ? 'linear-gradient(90deg, #5B21B6 0%, #8B5CF6 100%)'
                  : 'linear-gradient(90deg, #4C1D95 0%, #7C3AED 100%)'
                : undefined,
              backdropFilter: isSelected ? undefined : 'blur(var(--arvica-glass-blur, 14px))',
              WebkitBackdropFilter: isSelected ? undefined : 'blur(var(--arvica-glass-blur, 14px))',
              transitionDelay: isStatic ? '0ms' : `${idx * SOLUTIONS_ANIMATION_CONFIG.tabStaggerMs}ms`,
            }}
          >
            <Icon
              className={`h-[15px] w-[15px] sm:h-[20px] sm:w-[20px] shrink-0 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:-rotate-3 group-focus-visible:-translate-y-0.5 group-focus-visible:scale-110 motion-reduce:transform-none motion-reduce:transition-none ${
                isSelected
                  ? 'text-white'
                  : isDark
                  ? 'text-violet-300'
                  : 'text-[#6528E0]'
              }`}
              strokeWidth={2.1}
            />
            <span className="min-w-0">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
