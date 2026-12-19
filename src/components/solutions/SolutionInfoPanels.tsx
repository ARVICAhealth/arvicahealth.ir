import React from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { SOLUTIONS_ANIMATION_CONFIG } from '../../config/solutionsConfig';
import type { ThemeMode } from '../../config/heroConfig';

interface InfoPanelProps {
  variant: 'before' | 'after';
  title: string;
  items: string[];
  industryKey: string;
  theme: ThemeMode;
  isStatic: boolean;
  isVisible: boolean;
  compact?: boolean;
}

export const SolutionInfoPanel: React.FC<InfoPanelProps> = ({
  variant,
  title,
  items,
  industryKey,
  theme,
  isStatic,
  isVisible,
  compact = false,
}) => {
  const isDark = theme === 'dark';
  const isBefore = variant === 'before';

  return (
    <aside
      dir="rtl"
      data-info-panel={variant}
      aria-label={title}
      className={`pointer-events-auto flex flex-col justify-between rounded-[26px] border ${
        compact ? 'p-5 sm:p-6' : 'px-6 py-7 min-h-[378px]'
      } ${isStatic ? '' : 'transition-all duration-500 ease-out'} ${
        isVisible || isStatic ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      } ${
        isDark
          ? isBefore
            ? 'border-indigo-200/35 text-indigo-50'
            : 'border-violet-200/45 text-white'
          : isBefore
            ? 'border-indigo-200/75 text-[#141042]'
            : 'border-violet-200/80 text-[#141042]'
      }`}
      style={{
        backgroundColor: isDark
          ? isBefore
            ? 'rgba(21, 18, 56, 0.96)'
            : 'rgba(26, 21, 68, 0.96)'
          : isBefore
            ? '#FBFCFF'
            : '#FFFFFF',
        backgroundImage: isDark
          ? 'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.01) 48%, rgba(167,139,250,0.06))'
          : isBefore
            ? 'linear-gradient(145deg, #FFFFFF 0%, #F4F6FC 100%)'
            : 'linear-gradient(145deg, #FFFFFF 0%, #F5F1FF 100%)',
        boxShadow: isDark
          ? 'inset 0 1px 0 rgba(255,255,255,0.3), 0 18px 42px -12px rgba(37,20,92,0.56)'
          : 'inset 0 1px 0 rgba(255,255,255,0.82), 0 20px 44px -14px rgba(104,92,210,0.32)',
        transitionDelay: isStatic ? '0ms' : `${SOLUTIONS_ANIMATION_CONFIG.panelDelayMs}ms`,
      }}
    >
      {/* Top Pill Header Chip */}
      <div className="flex items-center justify-center">
        <div
          className={`inline-flex h-[40px] items-center gap-1.5 rounded-full border px-5 text-[14.5px] font-extrabold shadow-xs ${
            isBefore
              ? isDark
                ? 'border-indigo-300/20 bg-[#201C4D] text-indigo-100'
                : 'border-indigo-100/90 bg-[#F2F2FA] text-[#141042]'
              : isDark
              ? 'border-violet-400/35 bg-[#2A2066] text-violet-100'
              : 'border-violet-200/80 bg-[#EFEAFF] text-[#5B24DB]'
          }`}
        >
          {isBefore ? (
            <span>{title}</span>
          ) : (
            <>
              <span>با </span>
              <span className="font-latin tracking-tight">ARVICA</span>
              <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
            </>
          )}
        </div>
      </div>

      {/* 5 Feature / Comparison Bullet Points */}
      <ul
        key={`${variant}-${industryKey}`}
        className={`mt-5 flex flex-1 flex-col justify-center ${
          compact ? 'gap-3' : 'gap-[17px]'
        }`}
      >
        {items.map((text, idx) => (
          <li
            key={text}
            className="flex items-center gap-2.5 text-right"
            style={
              isStatic
                ? undefined
                : {
                    animation: `fade-slide-up 340ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 45}ms both`,
                  }
            }
          >
            <span
              aria-hidden="true"
              className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full ${
                isBefore
                  ? isDark
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-[#FDE8EC] text-[#E11D48]'
                  : isDark
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-[#DCFCE7] text-[#10B981]'
              }`}
            >
              {isBefore ? (
                <X className="h-3.5 w-3.5" strokeWidth={2.7} />
              ) : (
                <Check className="h-3.5 w-3.5" strokeWidth={2.7} />
              )}
            </span>
            <span
              className={`text-[12.5px] sm:text-[13.5px] font-bold leading-[1.45] ${
                isDark ? 'text-indigo-100/95' : 'text-[#1E1A4B]'
              }`}
            >
              {text}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
};
