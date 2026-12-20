import React from 'react';
import { ArrowRight, Headset } from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';

interface HeroContentProps {
  theme: ThemeMode;
  onOpenDemo: () => void;
  onOpenConsultation: () => void;
  compact?: boolean;
}

export const HeroContent: React.FC<HeroContentProps> = ({
  theme,
  onOpenDemo,
  onOpenConsultation,
  compact = false,
}) => {
  const isDark = theme === 'dark';

  return (
    <div
      dir="rtl"
      className={`relative z-30 flex flex-col ${compact ? 'items-center text-center' : 'items-start text-right'}`}
    >
      {/* Main Persian Headline with a delayed brush underline */}
      <h1
        className={`font-black tracking-tight ${compact ? 'text-center' : ''} ${
          compact
            ? 'text-[34px] sm:text-[44px] leading-[1.32]'
            : 'text-[61px] leading-[1.24]'
        } ${isDark ? 'text-[#F3F4FF]' : 'text-[#110D3C]'}`}
      >
        <span className="block whitespace-nowrap">آزمایشگاه فردا،</span>
        <span className="block whitespace-nowrap">
          با{' '}
          <span className="relative inline-block pb-[3px]">
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: isDark
                  ? 'linear-gradient(90deg, #A78BFA 0%, #C4B5FD 100%)'
                  : 'linear-gradient(90deg, #6328DF 0%, #7C3AED 100%)',
              }}
            >
              هوش مصنوعی
            </span>
            {/* Decorative Curved Brush Underline 1 */}
            <svg
              aria-hidden="true"
              viewBox="0 0 184 18"
              className="pointer-events-none absolute -bottom-[1px] right-0 w-full h-[14px] overflow-visible"
              preserveAspectRatio="none"
            >
              <path
                d="M 2 13 C 54 6, 118 2, 182 5"
                pathLength="1"
                fill="none"
                stroke={isDark ? '#A78BFA' : '#6A2EE2'}
                strokeWidth="5"
                strokeLinecap="round"
                className="hero-underline-draw"
              />
            </svg>
          </span>
        </span>
        <span className="block whitespace-nowrap">از امروز ساخته می‌شود</span>
      </h1>

      {/* Supporting Persian Paragraph */}
      <p
        className={`${compact ? 'text-center' : ''} ${
          compact ? 'mt-5 text-[15px] sm:text-[16.5px]' : 'mt-[26px] text-[18.5px]'
        } font-medium leading-[1.78] ${
          isDark ? 'text-indigo-200/90' : 'text-[#2F2A56]'
        }`}
      >
        <span className="block">آرویکا زیرساخت دیجیتال و آماده برای هوش مصنوعی می‌سازد؛</span>
        <span className="block">تا زمینه برای سرعت، دقت و کیفیت بیشتر فراهم شود.</span>
      </p>

      {/* Action Buttons Row */}
      <div
        className="character-team__actions"
        style={{
          marginBlockStart: compact ? '1.75rem' : '2.375rem',
          '--team-accent': isDark ? '#9c66ff' : '#6827e9',
          '--team-text': isDark ? '#f6f6ff' : '#0b143a',
          '--team-primary': isDark
            ? 'linear-gradient(105deg, #6d30df, #7032e6)'
            : 'linear-gradient(105deg, #4322bb, #4124af)',
          '--team-primary-shadow': isDark ? '#7c37ff63' : '#5427d965',
          '--team-secondary': isDark ? '#1c2144de' : '#f5f2ffbc',
          '--team-secondary-border': isDark ? '#8179da' : '#faf8ff99',
          '--team-secondary-shadow': isDark ? '#040616a6' : '#514ce153',
          '--team-lab-glow': isDark ? '#962fff' : '#8f74f6',
          '--team-neon': isDark ? '#508dff' : '#7cbaff',
          '--team-lab-rim': isDark ? '#edc5ff' : '#fffaff',
        } as React.CSSProperties}
      >
        {/* Primary CTA Button */}
        <button
          type="button"
            onClick={onOpenDemo}
          className="character-team__demo"
        >
          <ArrowRight aria-hidden="true" />
          <span>درخواست دمو</span>
        </button>

        {/* Consultation Button */}
        <button
          type="button"
          onClick={onOpenConsultation}
          className="character-team__consultation"
        >
          <Headset size={18} aria-hidden="true" className="shrink-0" />
          گفت‌وگوی اولیه
        </button>
      </div>
    </div>
  );
};

interface ScrollIndicatorProps {
  theme: ThemeMode;
  onClick: () => void;
  isStatic: boolean;
}

export const ScrollIndicator: React.FC<ScrollIndicatorProps> = ({
  theme,
  onClick,
  isStatic,
}) => {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="اسکرول به بخش بعدی"
      className="group flex flex-col items-center cursor-pointer border-0 bg-transparent p-1 rounded-full transition-transform duration-300 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
    >
      <span
        className={`flex h-[36px] w-[36px] items-center justify-center rounded-full border transition-[transform,background-color,border-color] duration-300 group-hover:scale-110 ${
          isDark
            ? 'border-indigo-300/50 text-indigo-200 group-hover:border-violet-400 group-hover:bg-violet-500/20'
            : 'border-[#5D5988] text-[#1E1A4E] group-hover:border-[#6328DF] group-hover:bg-white/70'
        }`}
      >
        <svg
          width="14"
          height="16"
          viewBox="0 0 11 13"
          fill="none"
          aria-hidden="true"
          className={isStatic ? '' : 'anim-scroll-bob'}
        >
          <path
            d="M5.5 1.5V11.2M5.5 11.2L1.5 7.4M5.5 11.2L9.5 7.4"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        aria-hidden="true"
        className={`mt-2.5 h-[44px] w-[1px] ${
          isDark ? 'bg-indigo-300/35' : 'bg-[#6F6B99]/55'
        }`}
      />
    </button>
  );
};
