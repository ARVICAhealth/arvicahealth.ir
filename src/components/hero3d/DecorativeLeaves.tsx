import React from 'react';
import { rectToPercent } from '../../config/heroLayout';
import type { ThemeMode } from '../../config/heroConfig';

interface DecorativeLeavesProps {
  theme: ThemeMode;
  parallax: { nx: number; ny: number };
  isStatic: boolean;
}

export const DecorativeLeaves: React.FC<DecorativeLeavesProps> = ({
  theme,
  parallax,
  isStatic,
}) => {
  const pos = rectToPercent({ x: 108, y: 428, width: 152, height: 214 });
  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute select-none"
      style={{
        ...pos,
        zIndex: 22,
        transform: isStatic
          ? undefined
          : `translate3d(${(parallax.nx * 10).toFixed(2)}px, ${(parallax.ny * 8).toFixed(2)}px, 0)`,
        transition: isStatic ? undefined : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <svg
        viewBox="0 0 152 214"
        className={`h-full w-full overflow-visible ${isStatic ? '' : 'anim-leaf'}`}
        style={{ transformOrigin: '92% 94%' }}
      >
        <defs>
          <linearGradient id="leaf-tall-grad" x1="15%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#6EE7B7' : '#A6EFE0'} />
            <stop offset="55%" stopColor={isDark ? '#34D399' : '#6FD4C3'} />
            <stop offset="100%" stopColor={isDark ? '#059669' : '#2C9D8B'} />
          </linearGradient>
          <linearGradient id="leaf-wide-grad" x1="0%" y1="20%" x2="100%" y2="90%">
            <stop offset="0%" stopColor={isDark ? '#A7F3D0' : '#B7F2E7'} />
            <stop offset="60%" stopColor={isDark ? '#34D399' : '#6ED1C2'} />
            <stop offset="100%" stopColor={isDark ? '#047857' : '#2B9382'} />
          </linearGradient>
        </defs>

        {/* Tall upper-right leaf behind green mascot */}
        <path
          d="M 140 202 C 118 145, 72 68, 72 8 C 115 24, 148 88, 146 168 C 145 186, 142 198, 140 202 Z"
          fill="url(#leaf-tall-grad)"
          opacity="0.92"
        />

        {/* Lower left broad leaf */}
        <path
          d="M 136 206 C 90 182, 22 140, 6 88 C 52 84, 108 118, 134 176 C 138 188, 138 198, 136 206 Z"
          fill="url(#leaf-wide-grad)"
          opacity="0.9"
        />

        {/* Crisp stem */}
        <path
          d="M 134 175 L 144 210"
          stroke={isDark ? '#10B981' : '#1E8371'}
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
