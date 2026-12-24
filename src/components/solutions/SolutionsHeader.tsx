import React from 'react';
import { useState } from 'react';
import { SOLUTIONS_HEADER_CONTENT } from '../../config/solutionsConfig';
import type { ThemeMode } from '../../config/heroConfig';
import './SolutionsHeader.css';

interface SolutionsHeaderProps {
  theme: ThemeMode;
  isVisible: boolean;
  isStatic: boolean;
}

export const SolutionsHeader: React.FC<SolutionsHeaderProps> = ({
  theme,
  isVisible,
  isStatic,
}) => {
  const isDark = theme === 'dark';
  const [isBrandHovered, setIsBrandHovered] = useState(false);
  const handleBrandPointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (
      isStatic ||
      event.pointerType === 'touch' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const pointerX = ((event.clientX - bounds.left) / bounds.width) * 100;
    const pointerY = ((event.clientY - bounds.top) / bounds.height) * 100;
    event.currentTarget.style.setProperty('--cursor-x', `${pointerX}%`);
    event.currentTarget.style.setProperty('--cursor-y', `${pointerY}%`);
  };
  const handleBrandPointerEnter = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (isStatic || event.pointerType === 'touch') return;
    setIsBrandHovered(true);
    handleBrandPointerMove(event);
  };

  return (
    <div
      dir="rtl"
      className={`relative z-20 flex flex-col items-center text-center ${
        isStatic ? '' : 'transition-[opacity,transform] duration-[380ms] ease-out'
      } ${isVisible || isStatic ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-1'}`}
    >
      {/* Main Heading: تفاوت را با آرویکا تجربه کنید */}
      <h2
        className={`text-[length:var(--home-section-heading-size)] font-black leading-[1.22] tracking-tight ${
          isDark ? 'text-white' : 'text-[#110D3C]'
        }`}
      >
        <span>{SOLUTIONS_HEADER_CONTENT.headingStart}</span>
        <span className="relative inline-block px-1">
          <span
            className="solutions-header__brand bg-clip-text text-transparent font-extrabold tracking-tight"
            data-theme={theme}
            data-hovered={isBrandHovered}
            onPointerEnter={handleBrandPointerEnter}
            onPointerLeave={() => setIsBrandHovered(false)}
            onPointerMove={handleBrandPointerMove}
          >
            {SOLUTIONS_HEADER_CONTENT.headingBrand}
          </span>
        </span>
        <span>{SOLUTIONS_HEADER_CONTENT.headingEnd}</span>
      </h2>

      {/* Supporting Description */}
      <p
        className={`mt-4 max-w-[820px] text-[14px] sm:text-[17px] lg:text-[19px] font-medium leading-[1.65] ${
          isDark ? 'text-indigo-200/85' : 'text-[#3F3A64]'
        }`}
      >
        {SOLUTIONS_HEADER_CONTENT.description}
      </p>
    </div>
  );
};
