import React from 'react';
import type { ThemeMode } from '../../config/heroConfig';

interface EcosystemBackgroundProps {
  theme: ThemeMode;
  isStatic: boolean;
  isInView: boolean;
}

export const EcosystemBackground: React.FC<EcosystemBackgroundProps> = ({
  theme,
  isStatic,
  isInView,
}) => {
  const isDark = theme === 'dark';
  const animate = !isStatic && isInView;

  if (!isDark) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Base Lavender-White / Deep Obsidian-Indigo Atmospheric Gradient */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: isDark
            ? `radial-gradient(48% 55% at 6% 12%, rgba(76, 53, 198, 0.36) 0%, transparent 70%),
               radial-gradient(50% 58% at 96% 24%, rgba(109, 40, 217, 0.34) 0%, transparent 68%),
               radial-gradient(54% 48% at 50% 55%, rgba(44, 34, 118, 0.35) 0%, transparent 72%),
               linear-gradient(180deg, #090818 0%, #100D2B 52%, #0B091E 100%)`
            : `radial-gradient(46% 52% at 6% 12%, #CFC8FD 0%, rgba(207, 200, 253, 0) 70%),
               radial-gradient(46% 54% at 96% 18%, #C4C1FE 0%, rgba(196, 193, 254, 0) 68%),
               radial-gradient(58% 60% at 50% 48%, #F6F5FF 0%, rgba(246, 245, 255, 0) 76%),
               linear-gradient(180deg, #ECEAFE 0%, #F4F2FF 55%, #E8E4FE 100%)`,
        }}
      />

      {/* Molecular Network (Top-Left), Sweeping Arches, DNA Helices, Ambient Particles & Waves */}
      <svg
        viewBox="0 0 1774 450"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="eco-orb-grad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={isDark ? '#DDD6FE' : '#E7E2FF'} />
            <stop offset="60%" stopColor={isDark ? '#8B5CF6' : '#B7AAFA'} />
            <stop offset="100%" stopColor={isDark ? '#4C1D95' : '#9688F2'} />
          </radialGradient>
          <linearGradient id="eco-arch-glow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isDark ? '#7C3AED' : '#FFFFFF'} stopOpacity="0" />
            <stop offset="50%" stopColor={isDark ? '#8B5CF6' : '#FFFFFF'} stopOpacity={isDark ? 0.2 : 0.72} />
            <stop offset="100%" stopColor={isDark ? '#4F46E5' : '#FFFFFF'} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Sweeping translucent background arch curves */}
        <path
          d="M -40 96 C 210 22, 430 14, 650 112"
          fill="none"
          stroke="url(#eco-arch-glow)"
          strokeWidth="2.4"
        />
        <path
          d="M 1140 105 C 1380 18, 1590 26, 1810 118"
          fill="none"
          stroke="url(#eco-arch-glow)"
          strokeWidth="2.4"
        />
        <path
          d="M -40 390 C 260 328, 520 432, 887 408 C 1240 384, 1520 334, 1814 398"
          fill="none"
          stroke={isDark ? 'rgba(139, 92, 246, 0.22)' : 'rgba(255, 255, 255, 0.72)'}
          strokeWidth="2"
        />

        {/* Top-Left Molecular Network */}
        <g
          className={animate ? 'anim-molecule' : ''}
          stroke={isDark ? '#8B7CF6' : '#A99CF4'}
          strokeWidth="1.5"
          fill={isDark ? '#A78BFA' : '#B9AEF8'}
          opacity={isDark ? 0.34 : 0.44}
        >
          <polygon points="88,42 128,18 168,42 168,88 128,112 88,88" fill="none" />
          <line x1="88" y1="42" x2="46" y2="20" />
          <line x1="88" y1="88" x2="46" y2="112" />
          <line x1="168" y1="42" x2="212" y2="24" />
          <line x1="212" y1="24" x2="248" y2="52" />
          <line x1="168" y1="88" x2="208" y2="112" />
          <line x1="208" y1="112" x2="248" y2="94" />
          <line x1="248" y1="94" x2="248" y2="52" />
          <line x1="128" y1="112" x2="128" y2="152" />
          {[
            [88, 42, 4.8],
            [128, 18, 4],
            [168, 42, 5],
            [168, 88, 4.5],
            [128, 112, 5.5],
            [88, 88, 4.2],
            [46, 20, 4],
            [46, 112, 4.5],
            [212, 24, 4.5],
            [248, 52, 5],
            [208, 112, 4.8],
            [248, 94, 4.2],
            [128, 152, 4],
          ].map(([cx, cy, r], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={r} />
          ))}
        </g>

        {/* Bottom-Left Faint Tilted DNA Fragment */}
        <g
          transform="translate(18, 286) rotate(32)"
          opacity={isDark ? 0.22 : 0.45}
        >
          {Array.from({ length: 8 }).map((_, i) => {
            const y = i * 22;
            const x1 = Math.sin(i * 0.65) * 24;
            const x2 = Math.sin(i * 0.65 + Math.PI) * 24;
            return (
              <line
                key={i}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={isDark ? '#8B5CF6' : '#C4BCFA'}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            );
          })}
          <path
            d="M 0 0 C 30 30, -30 85, 0 132 C 20 160, -10 185, 0 205"
            fill="none"
            stroke={isDark ? '#A78BFA' : '#FFFFFF'}
            strokeWidth="4.2"
          />
          <path
            d="M 0 0 C -30 30, 30 85, 0 132 C -20 160, 10 185, 0 205"
            fill="none"
            stroke={isDark ? '#6D28D9' : '#D5CEFC'}
            strokeWidth="4"
          />
        </g>

        {/* Far-Right Large Vertical DNA Double Helix */}
        <g
          transform="translate(1676, 8) rotate(8)"
          opacity={isDark ? 0.28 : 0.56}
        >
          {Array.from({ length: 14 }).map((_, i) => {
            const y = i * 28;
            const phase = i * 0.55;
            const x1 = Math.sin(phase) * 44;
            const x2 = Math.sin(phase + Math.PI) * 44;
            return (
              <line
                key={i}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={isDark ? '#8B5CF6' : '#FFFFFF'}
                strokeWidth="3.6"
                strokeLinecap="round"
                opacity={0.5 + 0.35 * Math.abs(Math.cos(phase))}
              />
            );
          })}
          <path
            d="M 0 0 C 56 48, -56 120, 0 184 C 56 248, -56 320, 0 385"
            fill="none"
            stroke={isDark ? '#A78BFA' : '#FFFFFF'}
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          <path
            d="M 0 0 C -56 48, 56 120, 0 184 C -56 248, 56 320, 0 385"
            fill="none"
            stroke={isDark ? '#6D28D9' : '#DAD4FD'}
            strokeWidth="5.8"
            strokeLinecap="round"
          />
        </g>

        {/* Ambient Floating Particles */}
        <g className={animate ? 'anim-float' : ''} style={{ ['--float-amp' as string]: '-5px', ['--float-dur' as string]: '6.4s' }}>
          <circle cx="386" cy="54" r="5" fill="url(#eco-orb-grad)" opacity="0.55" />
          <circle cx="1410" cy="48" r="6" fill="url(#eco-orb-grad)" opacity="0.52" />
          <circle cx="1645" cy="402" r="7.5" fill="url(#eco-orb-grad)" opacity="0.48" />
          <circle cx="110" cy="396" r="6.5" fill="url(#eco-orb-grad)" opacity="0.45" />
        </g>
      </svg>
    </div>
  );
};
