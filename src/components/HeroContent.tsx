import React from 'react';
import { Headset } from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';

interface HeroContentProps {
  theme: ThemeMode;
  onOpenDemo: () => void;
  compact?: boolean;
}

export const HeroContent: React.FC<HeroContentProps> = ({
  theme,
  onOpenDemo,
  compact = false,
}) => {
  const isDark = theme === 'dark';

  return (
    <div dir="rtl" className="relative z-30 flex flex-col items-start text-right">
      {/* Main Persian Headline with a delayed brush underline */}
      <h1
        className={`font-black tracking-tight ${
          compact
            ? 'text-[34px] sm:text-[44px] leading-[1.32]'
            : 'text-[61px] leading-[1.24]'
        } ${isDark ? 'text-[#F3F4FF]' : 'text-[#110D3C]'}`}
      >
        <span className="block whitespace-nowrap">پذیرش منسجم‌تر،</span>
        <span className="block whitespace-nowrap">
          تجربه‌ای{' '}
          <span className="relative inline-block pb-[3px]">
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: isDark
                  ? 'linear-gradient(90deg, #A78BFA 0%, #C4B5FD 100%)'
                  : 'linear-gradient(90deg, #6328DF 0%, #7C3AED 100%)',
              }}
            >
              ساده‌تر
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
        <span className="block whitespace-nowrap">برای مراجعان</span>
      </h1>

      {/* Supporting Persian Paragraph */}
      <p
        className={`${
          compact ? 'mt-5 text-[15px] sm:text-[16.5px]' : 'mt-[26px] text-[18.5px]'
        } font-medium leading-[1.78] ${
          isDark ? 'text-indigo-200/90' : 'text-[#2F2A56]'
        }`}
      >
        <span className="block">
          با پلتفرم یکپارچه و دستیاران هوشمند{' '}
          <span className="font-latin font-semibold tracking-wide">ARVICA</span>،
        </span>
        <span className="block">مدیریت آزمایشگاه و ارتباط با بیماران را ساده‌تر کنید.</span>
      </p>

      {/* Action Buttons Row */}
      <div
        className={`flex flex-wrap items-center gap-3.5 sm:gap-[30px] ${
          compact ? 'mt-7' : 'mt-[38px]'
        }`}
      >
        {/* Primary CTA Button */}
        <button
          type="button"
          onClick={onOpenDemo}
          className={`inline-flex cursor-pointer items-center justify-center gap-3 rounded-full font-semibold text-white whitespace-nowrap transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 ${
            compact
              ? 'h-[50px] px-7 text-[15.5px]'
              : 'h-[60px] w-[224px] text-[17.5px]'
          }`}
          style={{
            background: isDark
              ? 'linear-gradient(90deg, #4B32C8 0%, #7C5CFF 100%)'
              : 'linear-gradient(90deg, #211975 0%, #613AD8 100%)',
            boxShadow: isDark
              ? '0 16px 32px -8px rgba(109, 40, 217, 0.58)'
              : '0 16px 30px -10px rgba(72, 40, 178, 0.48)',
          }}
        >
          <svg
            width="18"
            height="14"
            viewBox="0 0 18 14"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M1.5 7H16.5M16.5 7L10.8 1.5M16.5 7L10.8 12.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>درخواست دمو</span>
        </button>

        {/* Consultation Button */}
        <button
          type="button"
          onClick={onOpenDemo}
          className={`inline-flex cursor-pointer items-center justify-center gap-3 rounded-full border-[1.5px] font-semibold whitespace-nowrap transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 ${
            compact
              ? 'h-[50px] px-6 text-[15px]'
              : 'h-[60px] w-[214px] text-[17px]'
          } ${
            isDark
              ? 'border-indigo-300/40 bg-white/5 text-indigo-100 hover:bg-white/10'
              : 'border-[#67638C] bg-white/45 text-[#141042] hover:bg-white/80'
          }`}
          style={{
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
        >
          <span>مشاوره رایگان</span>
          <Headset size={18} aria-hidden="true" className="shrink-0" />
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
