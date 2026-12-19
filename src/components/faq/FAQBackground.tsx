import React from 'react';
import type { ThemeMode } from '../../config/heroConfig';

interface FAQBackgroundProps {
  theme: ThemeMode;
  isStatic: boolean;
  isInView: boolean;
}

/**
 * Layered scientific backdrop matching the ARVICA FAQ reference:
 * atmospheric gradients, hexagonal molecular network (left),
 * vertical DNA double helix (right), sweeping hills/waves, and dark-mode luminous curves.
 */
export const FAQBackground: React.FC<FAQBackgroundProps> = ({
  theme,
  isStatic,
  isInView,
}) => {
  const isDark = theme === 'dark';

  if (!isDark) return null;
  const animate = !isStatic && isInView;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* 1. Ambient Atmospheric Gradient Mesh */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: isDark
            ? `radial-gradient(50% 62% at 12% 24%, rgba(76, 53, 198, 0.34) 0%, transparent 72%),
               radial-gradient(48% 60% at 88% 22%, rgba(109, 40, 217, 0.32) 0%, transparent 70%),
               radial-gradient(54% 66% at 50% 48%, rgba(45, 34, 118, 0.42) 0%, transparent 76%),
               linear-gradient(180deg, #09081D 0%, #100E2E 52%, #0A081E 100%)`
            : `radial-gradient(46% 58% at 6% 14%, #CFC9FC 0%, rgba(207, 201, 252, 0) 70%),
               radial-gradient(46% 56% at 95% 16%, #C5C1FD 0%, rgba(197, 193, 253, 0) 68%),
               radial-gradient(60% 68% at 52% 48%, #F6F5FF 0%, rgba(246, 245, 255, 0) 76%),
               linear-gradient(180deg, #ECEAFE 0%, #F2F0FF 52%, #E5E0FE 100%)`,
        }}
      />

      {/* 2. Large Sweeping Background Waves & Dark-Mode Illuminated Ridge Curves */}
      <svg
        viewBox="0 0 1774 440"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="faq-wave-l" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#2B216E' : '#FFFFFF'} stopOpacity={isDark ? '0.36' : '0.45'} />
            <stop offset="100%" stopColor={isDark ? '#100E2E' : '#DDD6FE'} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="faq-wave-r" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#32257A' : '#FFFFFF'} stopOpacity={isDark ? '0.32' : '0.42'} />
            <stop offset="100%" stopColor={isDark ? '#100E2E' : '#DDD6FE'} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="faq-ridge-glow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0" />
            <stop offset="38%" stopColor="#9D6BFF" stopOpacity="0.82" />
            <stop offset="68%" stopColor="#7C3AED" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
          </linearGradient>
          <filter id="faq-neon-blur">
            <feGaussianBlur stdDeviation="2.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Left Upper Organic Hill */}
        <path
          d="M -40 245 C 160 115, 360 72, 620 120 C 860 164, 1020 265, 1340 240 C 1540 224, 1660 155, 1814 140 L 1814 440 L -40 440 Z"
          fill="url(#faq-wave-l)"
        />
        {/* Right Sweeping Arch */}
        <path
          d="M 960 220 C 1180 78, 1380 42, 1640 126 C 1710 150, 1770 185, 1814 210 L 1814 440 L 960 440 Z"
          fill="url(#faq-wave-r)"
        />
        {/* Bottom-Left Soft Foreground Wave */}
        <path
          d="M -40 365 C 110 295, 250 305, 410 385 C 550 450, 740 432, 920 440 L -40 440 Z"
          fill={isDark ? 'rgba(42, 32, 112, 0.28)' : 'rgba(255, 255, 255, 0.42)'}
        />

        {/* Crisp Luminous Curves in Dark Mode matching reference */}
        {isDark && (
          <>
            <path
              d="M -20 236 C 175 112, 365 76, 560 120"
              fill="none"
              stroke="url(#faq-ridge-glow)"
              strokeWidth="1.6"
              filter="url(#faq-neon-blur)"
            />
            <path
              d="M 1080 154 C 1280 56, 1490 54, 1720 156"
              fill="none"
              stroke="url(#faq-ridge-glow)"
              strokeWidth="1.5"
              filter="url(#faq-neon-blur)"
            />
            <path
              d="M -20 382 C 145 316, 265 322, 415 398"
              fill="none"
              stroke="url(#faq-ridge-glow)"
              strokeWidth="1.4"
              filter="url(#faq-neon-blur)"
            />
            <path
              d="M 1430 438 C 1560 365, 1685 352, 1794 374"
              fill="none"
              stroke="url(#faq-ridge-glow)"
              strokeWidth="1.4"
              filter="url(#faq-neon-blur)"
            />
          </>
        )}
      </svg>

      {/* 3. Top-Left Molecular Hexagonal Network */}
      <svg
        viewBox="0 0 260 220"
        className={`absolute left-[-12px] top-[18px] h-[200px] w-[240px] ${
          animate ? 'anim-molecule' : ''
        }`}
        style={{ opacity: isDark ? 0.56 : 0.46 }}
      >
        <g
          stroke={isDark ? '#8B5CF6' : '#8B7AE8'}
          strokeWidth="1.35"
          fill="none"
          opacity="0.7"
        >
          <polygon points="75,45 105,28 135,45 135,79 105,96 75,79" />
          <polygon points="135,45 165,28 195,45 195,79 165,96 135,79" />
          <polygon points="45,96 75,79 105,96 105,130 75,147 45,130" />
          <line x1="15" y1="96" x2="45" y2="96" />
          <line x1="105" y1="130" x2="122" y2="156" />
          <line x1="165" y1="96" x2="195" y2="112" />
          <line x1="75" y1="147" x2="62" y2="178" />
        </g>
        {[
          [75, 45, 4.2],
          [105, 28, 3.6],
          [135, 45, 4.5],
          [165, 28, 3.2],
          [195, 45, 3.8],
          [135, 79, 5],
          [105, 96, 4.4],
          [75, 79, 4.8],
          [45, 96, 4],
          [75, 147, 4.2],
          [105, 130, 3.6],
          [165, 96, 3.4],
        ].map(([cx, cy, r], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={r}
            fill={isDark ? '#A78BFA' : '#9687EF'}
            opacity="0.88"
          />
        ))}
      </svg>

      {/* 4. Right-Side Vertical DNA Double Helix */}
      <svg
        viewBox="0 0 160 360"
        className={`absolute right-[10px] top-[-6px] h-[340px] w-[150px] ${
          animate ? 'anim-dna' : ''
        }`}
        style={{ opacity: isDark ? 0.52 : 0.7 }}
      >
        <defs>
          <linearGradient id="faq-dna-strand" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#8B5CF6' : '#FFFFFF'} stopOpacity="0.95" />
            <stop offset="50%" stopColor={isDark ? '#6D28D9' : '#DDD6FE'} stopOpacity="0.85" />
            <stop offset="100%" stopColor={isDark ? '#4C1D95' : '#FFFFFF'} stopOpacity="0.15" />
          </linearGradient>
        </defs>
        {/* Helix Base Rungs */}
        {[30, 56, 82, 108, 134, 160, 186, 212, 238, 264, 290].map((y, idx) => {
          const offset = Math.sin(idx * 0.68) * 38;
          return (
            <line
              key={y}
              x1={80 - offset}
              y1={y}
              x2={80 + offset}
              y2={y}
              stroke={isDark ? '#7C3AED' : '#FFFFFF'}
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity={0.48 - idx * 0.02}
            />
          );
        })}
        {/* Strand A */}
        <path
          d="M 118 0 C 122 58, 38 92, 42 152 C 46 212, 122 246, 118 310 C 116 334, 96 350, 82 360"
          fill="none"
          stroke="url(#faq-dna-strand)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        {/* Strand B */}
        <path
          d="M 42 0 C 38 58, 122 92, 118 152 C 114 212, 38 246, 42 310 C 44 334, 64 350, 78 360"
          fill="none"
          stroke="url(#faq-dna-strand)"
          strokeWidth="6.5"
          strokeLinecap="round"
          opacity="0.82"
        />
      </svg>
    </div>
  );
};
