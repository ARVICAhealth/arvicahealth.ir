import React from 'react';
import type { ThemeMode } from '../../config/heroConfig';
import { FAQ_HEADER_CONTENT } from '../../config/faqConfig';

interface FAQHeaderProps {
  theme: ThemeMode;
  isStatic: boolean;
  isVisible: boolean;
}

export const FAQHeader: React.FC<FAQHeaderProps> = ({
  theme,
  isStatic,
  isVisible,
}) => {
  const isDark = theme === 'dark';

  return (
    <div
      dir="rtl"
      className={`relative z-20 flex flex-col items-center text-center ${
        isStatic ? '' : 'transition-[opacity,transform] duration-[380ms] ease-out'
      } ${isVisible || isStatic ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-1'}`}
    >
      {/* Heading: پاسخ به سوالات شما */}
      <h2
        className={`text-[length:var(--home-section-heading-size)] font-black leading-[1.22] tracking-tight ${
          isDark ? 'text-white' : 'text-[#110D3C]'
        }`}
      >
        <span>{FAQ_HEADER_CONTENT.headingBefore}</span>
        <span
          className="bg-clip-text text-transparent font-black"
          style={{
            backgroundImage: isDark
              ? 'linear-gradient(90deg, #986BFF 0%, #C4B5FD 100%)'
              : 'linear-gradient(90deg, #6528E0 0%, #8B5CF6 100%)',
          }}
        >
          {FAQ_HEADER_CONTENT.headingHighlight}
        </span>
        <span>{FAQ_HEADER_CONTENT.headingAfter}</span>
      </h2>

      {/* Description: آنچه درباره آرویکا بیشتر می‌خواهید بدانید. */}
      <p
        className={`mt-1.5 text-[13.5px] sm:text-[15.5px] lg:text-[16px] font-medium leading-[1.55] ${
          isDark ? 'text-indigo-100/85' : 'text-[#3F3A64]'
        }`}
      >
        <span>{FAQ_HEADER_CONTENT.descBefore}</span>
        <span
          className={`font-extrabold ${
            isDark ? 'text-[#9F7AEA]' : 'text-[#6528E0]'
          }`}
        >
          {FAQ_HEADER_CONTENT.descHighlight}
        </span>
        <span>{FAQ_HEADER_CONTENT.descAfter}</span>
      </p>
    </div>
  );
};
