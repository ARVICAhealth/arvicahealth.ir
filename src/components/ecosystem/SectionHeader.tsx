import React from 'react';
import { ECOSYSTEM_HEADER_CONTENT } from '../../config/ecosystemConfig';
import type { ThemeMode } from '../../config/heroConfig';

interface SectionHeaderProps {
  theme: ThemeMode;
  isVisible: boolean;
  isStatic: boolean;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  theme,
  isVisible,
  isStatic,
}) => {
  const isDark = theme === 'dark';

  return (
    <div
      dir="rtl"
      className={`relative z-20 flex flex-col items-center text-center ${
        isStatic ? '' : 'transition-all duration-700 ease-out'
      } ${
        isVisible || isStatic
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-4'
      }`}
    >
      {/* Main Section Heading */}
      <h2
        className={`text-[length:var(--home-section-heading-size)] font-black leading-[1.22] tracking-tight ${
          isDark ? 'text-white' : 'text-[#110D3C]'
        }`}
      >
        <span>{ECOSYSTEM_HEADER_CONTENT.headingStart}</span>
        <span
          className="bg-clip-text text-transparent"
          style={{
            backgroundImage: isDark
              ? 'linear-gradient(90deg, #9E7BFF 0%, #C4B5FD 100%)'
              : 'linear-gradient(90deg, #6328DF 0%, #8B5CF6 100%)',
          }}
        >
          {ECOSYSTEM_HEADER_CONTENT.headingHighlight}
        </span>
      </h2>

      {/* Subtitle Description */}
      <p
        className={`mt-1.5 max-w-[680px] text-[13px] sm:text-[14px] font-medium leading-[1.6] ${
          isDark ? 'text-indigo-200/85' : 'text-[#3F3A64]'
        }`}
      >
        {ECOSYSTEM_HEADER_CONTENT.description}
      </p>
    </div>
  );
};
