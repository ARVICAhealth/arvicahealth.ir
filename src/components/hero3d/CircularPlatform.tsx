import React from 'react';
import { PLATFORM_RECT, type ThemeMode } from '../../config/heroConfig';
import { rectToPercent } from '../../config/heroLayout';
import assetHeroPlatform from '../../assets/hero/hero-platform.webp';
import heroPlatform600 from '../../assets/hero/hero-platform-600w.webp';
import heroPlatform900 from '../../assets/hero/hero-platform-900w.webp';
import { HERO_PLATFORM_IMAGE_SIZES } from '../../config/heroPlatformImage';

interface CircularPlatformProps {
  theme: ThemeMode;
  parallax: { nx: number; ny: number };
  isStatic: boolean;
}

export const CircularPlatform: React.FC<CircularPlatformProps> = ({
  theme,
  parallax,
  isStatic,
}) => {
  const isDark = theme === 'dark';
  const platPos = rectToPercent(PLATFORM_RECT);
  // Orbital rings extend slightly wider/lower than platform disc
  const ringPos = rectToPercent({ x: 146, y: 582, width: 716, height: 152 });

  return (
    <>
      {/* Glowing Orbital Rings & Ambient Floor Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute select-none"
        style={{
          ...ringPos,
          zIndex: 18,
          transform: isStatic
            ? undefined
            : `translate3d(${(parallax.nx * 7).toFixed(2)}px, ${(parallax.ny * 5).toFixed(2)}px, 0)`,
          transition: isStatic ? undefined : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <svg viewBox="0 0 716 152" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id="platform-under-glow" cx="50%" cy="55%" r="50%">
              <stop offset="0%" stopColor={isDark ? '#6366F1' : '#818CF8'} stopOpacity={isDark ? 0.45 : 0.38} />
              <stop offset="55%" stopColor={isDark ? '#4F46E5' : '#A5B4FC'} stopOpacity={isDark ? 0.22 : 0.2} />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="orbital-ring-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#818CF8" stopOpacity="0.25" />
              <stop offset="25%" stopColor="#A5B4FC" stopOpacity="0.88" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <stop offset="75%" stopColor="#93C5FD" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#818CF8" stopOpacity="0.25" />
            </linearGradient>
            <radialGradient id="orbit-sphere-blue" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="45%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#4F46E5" />
            </radialGradient>
            <filter id="ring-glow" x="-15%" y="-40%" width="130%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Soft floor contact glow under the disc */}
          <ellipse cx="358" cy="95" rx="310" ry="44" fill="url(#platform-under-glow)" />

          {/* Outer luminous orbital ring */}
          <ellipse
            cx="358"
            cy="78"
            rx="344"
            ry="50"
            fill="none"
            stroke="url(#orbital-ring-stroke)"
            strokeWidth="2.8"
            filter="url(#ring-glow)"
          />

          {/* Inner secondary subtle orbital arc */}
          <ellipse
            cx="358"
            cy="75"
            rx="314"
            ry="44"
            fill="none"
            stroke={isDark ? 'rgba(125,211,252,0.3)' : 'rgba(199,210,254,0.65)'}
            strokeWidth="1.4"
          />

          {/* 3 Orbiting 3D glowing spheres matching reference positions */}
          <g className={isStatic ? '' : 'anim-pulse-soft'} style={{ transformOrigin: '358px 78px' }}>
            {/* Left front-arc sphere */}
            <circle cx="80" cy="106" r="8.5" fill="url(#orbit-sphere-blue)" filter="url(#ring-glow)" />
            {/* Center front-arc sphere */}
            <circle cx="242" cy="124" r="10.5" fill="url(#orbit-sphere-blue)" filter="url(#ring-glow)" />
            {/* Right front-arc sphere */}
            <circle cx="584" cy="116" r="8.5" fill="url(#orbit-sphere-blue)" filter="url(#ring-glow)" />
          </g>
        </svg>
      </div>

      {/* 3D Circular Platform Disc */}
      <div
        className="pointer-events-none absolute select-none"
        style={{
          ...platPos,
          zIndex: 20,
          transform: isStatic
            ? undefined
            : `translate3d(${(parallax.nx * 7).toFixed(2)}px, ${(parallax.ny * 5).toFixed(2)}px, 0)`,
          transition: isStatic ? undefined : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <img
          src={assetHeroPlatform}
          srcSet={`${heroPlatform600} 600w, ${heroPlatform900} 900w, ${assetHeroPlatform} 1500w`}
          sizes={HERO_PLATFORM_IMAGE_SIZES}
          fetchPriority="high"
          alt=""
          draggable={false}
          className="h-full w-full object-contain"
          style={{
            filter: isDark
              ? 'brightness(0.84) contrast(1.08) drop-shadow(0 16px 26px rgba(79, 70, 229, 0.45))'
              : 'drop-shadow(0 14px 22px rgba(99, 102, 241, 0.22))',
          }}
        />
      </div>
    </>
  );
};
