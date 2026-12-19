import React from 'react';
import type { ThemeMode } from '../../config/heroConfig';

interface SolutionsBackgroundProps {
  theme: ThemeMode;
  isStatic: boolean;
  isInView: boolean;
}

export const SolutionsBackground: React.FC<SolutionsBackgroundProps> = ({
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
      {/* Seamless Lavender-White / Obsidian-Indigo Gradient Mesh */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: isDark
            ? `radial-gradient(50% 54% at 10% 14%, rgba(76, 53, 198, 0.34) 0%, transparent 72%),
               radial-gradient(48% 52% at 92% 18%, rgba(109, 40, 217, 0.32) 0%, transparent 70%),
               radial-gradient(62% 52% at 50% 56%, rgba(49, 40, 128, 0.34) 0%, transparent 74%),
               linear-gradient(180deg, #0B091E 0%, #100D2B 52%, #090818 100%)`
            : `radial-gradient(48% 54% at 8% 12%, #CFC8FD 0%, rgba(207, 200, 253, 0) 70%),
               radial-gradient(48% 54% at 94% 16%, #C4C1FE 0%, rgba(196, 193, 254, 0) 68%),
               radial-gradient(64% 62% at 50% 52%, #F5F4FF 0%, rgba(245, 244, 255, 0) 76%),
               linear-gradient(180deg, #E8E4FE 0%, #F2F0FF 48%, #E7E3FE 100%)`,
        }}
      />

      {/* Molecular Network (Left), DNA Helix (Right), Arches & Ambient Particles */}
      <svg
        viewBox="0 0 1672 861"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="sol-orb-grad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={isDark ? '#DDD6FE' : '#EFEAFF'} />
            <stop offset="60%" stopColor={isDark ? '#8B5CF6' : '#B7AAFA'} />
            <stop offset="100%" stopColor={isDark ? '#4C1D95' : '#9688F2'} />
          </radialGradient>
          <linearGradient id="sol-wave-glow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isDark ? '#7C3AED' : '#FFFFFF'} stopOpacity="0" />
            <stop
              offset="50%"
              stopColor={isDark ? '#8B5CF6' : '#FFFFFF'}
              stopOpacity={isDark ? 0.2 : 0.72}
            />
            <stop offset="100%" stopColor={isDark ? '#4F46E5' : '#FFFFFF'} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Sweeping Translucent Scientific Arches & Bottom Waves */}
        <path
          d="M -60 220 C 260 65, 520 58, 836 165 C 1150 270, 1430 92, 1730 140"
          fill="none"
          stroke="url(#sol-wave-glow)"
          strokeWidth="2.5"
        />
        <path
          d="M -50 760 C 310 695, 590 830, 895 795 C 1220 755, 1460 725, 1735 785"
          fill="none"
          stroke={isDark ? 'rgba(139, 92, 246, 0.22)' : 'rgba(255, 255, 255, 0.76)'}
          strokeWidth="2.2"
        />
        <path
          d="M -40 818 C 340 778, 660 854, 1020 822 C 1340 792, 1520 824, 1710 806"
          fill="none"
          stroke={isDark ? 'rgba(99, 102, 241, 0.16)' : 'rgba(255, 255, 255, 0.56)'}
          strokeWidth="1.6"
        />

        {/* Top-Left Hexagonal Molecular Network */}
        <g
          className={animate ? 'anim-molecule' : ''}
          stroke={isDark ? '#8B7CF6' : '#A99CF4'}
          strokeWidth="1.5"
          fill={isDark ? '#A78BFA' : '#B9AEF8'}
          opacity={isDark ? 0.34 : 0.48}
        >
          <polygon points="74,48 114,24 154,48 154,94 114,118 74,94" fill="none" />
          <line x1="74" y1="48" x2="30" y2="26" />
          <line x1="74" y1="94" x2="34" y2="120" />
          <line x1="154" y1="48" x2="196" y2="28" />
          <line x1="196" y1="28" x2="230" y2="58" />
          <line x1="154" y1="94" x2="194" y2="118" />
          <line x1="194" y1="118" x2="230" y2="96" />
          <line x1="230" y1="96" x2="230" y2="58" />
          <line x1="114" y1="118" x2="114" y2="160" />
          {[
            [74, 48, 4.8],
            [114, 24, 4],
            [154, 48, 5],
            [154, 94, 4.4],
            [114, 118, 5.4],
            [74, 94, 4.2],
            [30, 26, 4],
            [34, 120, 4.4],
            [196, 28, 4.5],
            [230, 58, 5],
            [194, 118, 4.6],
            [230, 96, 4.2],
            [114, 160, 4],
          ].map(([cx, cy, r], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={r} />
          ))}
        </g>

        {/* Top-Right Vertical DNA Double Helix */}
        <g transform="translate(1590, 12) rotate(8)" opacity={isDark ? 0.28 : 0.62}>
          {Array.from({ length: 13 }).map((_, i) => {
            const y = i * 26;
            const phase = i * 0.56;
            const x1 = Math.sin(phase) * 42;
            const x2 = Math.sin(phase + Math.PI) * 42;
            return (
              <line
                key={i}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={isDark ? '#8B5CF6' : '#FFFFFF'}
                strokeWidth="3.4"
                strokeLinecap="round"
                opacity={0.5 + 0.35 * Math.abs(Math.cos(phase))}
              />
            );
          })}
          <path
            d="M 0 0 C 52 46, -52 114, 0 172 C 52 232, -52 296, 0 356"
            fill="none"
            stroke={isDark ? '#A78BFA' : '#FFFFFF'}
            strokeWidth="5.8"
            strokeLinecap="round"
          />
          <path
            d="M 0 0 C -52 46, 52 114, 0 172 C -52 232, 52 296, 0 356"
            fill="none"
            stroke={isDark ? '#6D28D9' : '#DAD4FD'}
            strokeWidth="5.4"
            strokeLinecap="round"
          />
        </g>

        {/* Ambient Floating Scientific Particles */}
        <g
          className={animate ? 'anim-float' : ''}
          style={{ ['--float-amp' as string]: '-5px', ['--float-dur' as string]: '6.8s' }}
        >
          <circle cx="348" cy="72" r="5" fill="url(#sol-orb-grad)" opacity="0.52" />
          <circle cx="1364" cy="68" r="5.5" fill="url(#sol-orb-grad)" opacity="0.52" />
          <circle cx="96" cy="742" r="7" fill="url(#sol-orb-grad)" opacity="0.46" />
          <circle cx="1588" cy="744" r="6.5" fill="url(#sol-orb-grad)" opacity="0.48" />
        </g>
      </svg>
    </div>
  );
};
