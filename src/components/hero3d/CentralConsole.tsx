import React from 'react';
import { CONSOLE_RECT, type ThemeMode } from '../../config/heroConfig';
import { rectToPercent } from '../../config/heroLayout';
import assetDigitalHealthPlatform from '../../assets/hero/digital-health-platform.webp';
import console360 from '../../assets/hero/digital-health-platform-360w.webp';

interface CentralConsoleProps {
  theme: ThemeMode;
  parallax: { nx: number; ny: number };
  isStatic: boolean;
  renderScale?: number;
}

export const CentralConsole: React.FC<CentralConsoleProps> = ({
  theme,
  parallax,
  isStatic,
  renderScale = 1,
}) => {
  const isDark = theme === 'dark';
  const pos = rectToPercent(CONSOLE_RECT);

  return (
    <div
      className="pointer-events-none absolute select-none"
      style={{
        ...pos,
        zIndex: 24,
        transform: isStatic
          ? undefined
          : `translate3d(${(parallax.nx * 10).toFixed(2)}px, ${(parallax.ny * 7).toFixed(2)}px, 0)`,
        transition: isStatic ? undefined : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Contact shadow onto platform */}
      <div
        aria-hidden="true"
        className="absolute left-[18%] top-[93%] h-[9%] w-[78%] rounded-full blur-[7px]"
        style={{
          background: isDark ? 'rgba(15, 10, 46, 0.65)' : 'rgba(72, 74, 155, 0.28)',
        }}
      />

      {/* 3D Console Body */}
      <img
        src={assetDigitalHealthPlatform}
        srcSet={`${console360} 360w, ${assetDigitalHealthPlatform} 600w`}
        sizes={`${Math.ceil(CONSOLE_RECT.width * renderScale)}px`}
        decoding="async"
        alt="پلتفرم دیجیتال سلامت"
        draggable={false}
        className="relative h-full w-full object-contain"
        style={{
          filter: isDark ? 'brightness(0.88) contrast(1.06)' : undefined,
        }}
      />

      {/* Independent Glowing Laboratory Flask Aura Overlay (aligned to recessed screen) */}
      <div
        aria-hidden="true"
        className={`absolute left-[38%] top-[53%] h-[34%] w-[36%] rounded-xl ${
          isStatic ? '' : 'anim-pulse-soft'
        }`}
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(168,85,247,0.34) 0%, rgba(139,92,246,0) 70%)'
            : 'radial-gradient(circle, rgba(168,85,247,0.18) 0%, rgba(255,255,255,0) 72%)',
          mixBlendMode: isDark ? 'screen' : 'normal',
        }}
      />
    </div>
  );
};
