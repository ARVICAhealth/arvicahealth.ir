import React from 'react';
import type { ThemeMode } from '../config/heroConfig';

interface ScientificBackgroundProps {
  theme: ThemeMode;
  parallax: { nx: number; ny: number };
  isStatic: boolean;
}

export const ScientificBackground: React.FC<ScientificBackgroundProps> = ({
  theme,
  parallax,
  isStatic,
}) => {
  const isDark = theme === 'dark';

  if (!isDark) return null;

  const shiftSlow = isStatic
    ? undefined
    : {
        transform: `translate3d(${(parallax.nx * -8).toFixed(2)}px, ${(parallax.ny * -6).toFixed(2)}px, 0)`,
        transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      };

  const shiftMid = isStatic
    ? undefined
    : {
        transform: `translate3d(${(parallax.nx * -14).toFixed(2)}px, ${(parallax.ny * -10).toFixed(2)}px, 0)`,
        transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Hero-scoped decorative motifs sit above the shared page background. */}
      {/* Layer 1: Diagonal Volumetric Light Shafts & Central Halo */}
      <svg
        viewBox="0 0 1672 941"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="light-shaft-1" x1="100%" y1="0%" x2="20%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#8B5CF6' : '#FFFFFF'} stopOpacity={isDark ? 0.1 : 0.55} />
            <stop offset="50%" stopColor={isDark ? '#6366F1' : '#FFFFFF'} stopOpacity={isDark ? 0.04 : 0.25} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="cluster-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isDark ? '#6D28D9' : '#FFFFFF'} stopOpacity={isDark ? 0.3 : 0.85} />
            <stop offset="62%" stopColor={isDark ? '#4338CA' : '#EEF0FF'} stopOpacity={isDark ? 0.12 : 0.45} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sphere-lav" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={isDark ? '#DDD6FE' : '#E2DCFF'} />
            <stop offset="55%" stopColor={isDark ? '#8B5CF6' : '#B5A8FA'} />
            <stop offset="100%" stopColor={isDark ? '#4C1D95' : '#9687F2'} />
          </radialGradient>
          <filter id="soft-blur-sm" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
          <filter id="soft-blur-md" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>

        {/* Diagonal volumetric rays */}
        <polygon points="1050,0 1420,0 740,941 340,941" fill="url(#light-shaft-1)" />
        <polygon points="1350,0 1620,0 1120,941 860,941" fill="url(#light-shaft-1)" opacity="0.65" />

        {/* Soft luminous dome behind 3D lab cluster */}
        <circle cx="485" cy="495" r="325" fill="url(#cluster-aura)" />

        {/* Subtle arched glass halo behind cluster */}
        <path
          d="M 180 620 C 180 340, 420 210, 620 265"
          fill="none"
          stroke={isDark ? 'rgba(167,139,250,0.12)' : 'rgba(255,255,255,0.65)'}
          strokeWidth="2.5"
        />
      </svg>

      {/* Layer 2: Molecular Network Patterns (Top-Left, Top-Center, Right) */}
      <svg
        viewBox="0 0 1672 941"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        style={shiftSlow}
      >
        {/* Top-left molecular hexagon & chains */}
        <g
          className={isStatic ? '' : 'anim-molecule'}
          stroke={isDark ? '#8B7CF6' : '#A99CF4'}
          strokeWidth="1.6"
          fill={isDark ? '#A78BFA' : '#B6ABF8'}
          opacity={isDark ? 0.34 : 0.42}
        >
          {/* Hexagon 1 */}
          <polygon points="62,92 104,68 146,92 146,140 104,164 62,140" fill="none" />
          {/* Connected bonds */}
          <line x1="146" y1="92" x2="194" y2="70" />
          <line x1="194" y1="70" x2="236" y2="98" />
          <line x1="146" y1="140" x2="188" y2="165" />
          <line x1="188" y1="165" x2="232" y2="146" />
          <line x1="232" y1="146" x2="236" y2="98" />
          <line x1="236" y1="98" x2="284" y2="76" />
          <line x1="284" y1="76" x2="322" y2="108" />
          <line x1="284" y1="76" x2="288" y2="32" />
          <line x1="104" y1="164" x2="104" y2="215" />
          <line x1="104" y1="215" x2="62" y2="246" />
          <line x1="62" y1="140" x2="18" y2="164" />
          <line x1="62" y1="92" x2="22" y2="62" />
          <line x1="188" y1="165" x2="196" y2="218" />
          {/* Nodes */}
          {[
            [62, 92, 5.5],
            [104, 68, 4.5],
            [146, 92, 5.5],
            [146, 140, 4.5],
            [104, 164, 6.5],
            [62, 140, 4.5],
            [194, 70, 5],
            [236, 98, 6],
            [188, 165, 5.5],
            [232, 146, 4.5],
            [284, 76, 5.5],
            [322, 108, 4.5],
            [288, 32, 4],
            [104, 215, 5],
            [62, 246, 4.5],
            [18, 164, 4.5],
            [22, 62, 4],
            [196, 218, 4],
          ].map(([cx, cy, r], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={r} />
          ))}
        </g>

        {/* Top-center subtle molecule chain above blue mascot */}
        <g
          stroke={isDark ? '#8B7CF6' : '#B6ABF8'}
          strokeWidth="1.2"
          fill={isDark ? '#A78BFA' : '#C3BAFA'}
          opacity={isDark ? 0.28 : 0.36}
        >
          <line x1="472" y1="188" x2="515" y2="165" />
          <line x1="515" y1="165" x2="558" y2="185" />
          <line x1="558" y1="185" x2="594" y2="160" />
          <line x1="515" y1="165" x2="518" y2="132" />
          <line x1="558" y1="185" x2="565" y2="215" />
          <circle cx="472" cy="188" r="3.5" />
          <circle cx="515" cy="165" r="4.5" />
          <circle cx="558" cy="185" r="4" />
          <circle cx="594" cy="160" r="3.5" />
          <circle cx="518" cy="132" r="3" />
        </g>

        {/* Faint molecular network near bottom center */}
        <g
          stroke={isDark ? '#7C3AED' : '#C7BEFA'}
          strokeWidth="1.1"
          fill={isDark ? '#8B5CF6' : '#CFC8FB'}
          opacity={isDark ? 0.2 : 0.34}
        >
          <line x1="1260" y1="815" x2="1310" y2="790" />
          <line x1="1310" y1="790" x2="1352" y2="820" />
          <line x1="1352" y1="820" x2="1396" y2="795" />
          <circle cx="1260" cy="815" r="3.5" />
          <circle cx="1310" cy="790" r="4.5" />
          <circle cx="1352" cy="820" r="3.5" />
          <circle cx="1396" cy="795" r="4" />
        </g>
      </svg>

      {/* Layer 3: Scientific Silhouettes (Microscope Left + Test-Tube Rack Right) */}
      <svg
        viewBox="0 0 1672 941"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        style={shiftSlow}
      >
        {/* Left edge Microscope silhouette */}
        <g
          transform="translate(-18, 250) rotate(-14 60 110)"
          fill={isDark ? 'rgba(139, 128, 249, 0.14)' : 'rgba(148, 138, 232, 0.25)'}
          filter="url(#soft-blur-sm)"
        >
          {/* Eyepiece & tube */}
          <rect x="64" y="10" width="24" height="58" rx="4" />
          <rect x="68" y="0" width="16" height="14" rx="3" />
          {/* Curved C-arm */}
          <path d="M 86 58 C 122 68, 128 135, 92 162 L 74 152 C 102 132, 98 82, 76 74 Z" />
          {/* Objective turret & nosepiece */}
          <polygon points="58,68 92,68 85,88 65,88" />
          <rect x="69" y="88" width="12" height="16" rx="2" />
          {/* Stage */}
          <rect x="34" y="122" width="66" height="9" rx="3" />
          {/* Base */}
          <path d="M 16 174 L 116 174 C 120 174, 122 192, 112 192 L 18 192 C 10 192, 10 174, 16 174 Z" />
          <rect x="62" y="152" width="22" height="24" rx="3" />
        </g>

        {/* Right edge Test-Tube Rack silhouette */}
        <g
          transform="translate(1488, 520)"
          opacity={isDark ? 0.22 : 0.45}
          filter="url(#soft-blur-sm)"
        >
          {/* Rack back & rails */}
          <rect
            x="10"
            y="112"
            width="180"
            height="12"
            rx="4"
            fill={isDark ? '#4338CA' : '#C8C4FA'}
          />
          <rect
            x="6"
            y="220"
            width="188"
            height="28"
            rx="6"
            fill={isDark ? '#312E81' : '#D5D2FC'}
          />
          <rect x="18" y="124" width="10" height="96" fill={isDark ? '#3730A3' : '#CECAF9'} />
          <rect x="170" y="124" width="10" height="96" fill={isDark ? '#3730A3' : '#CECAF9'} />
          {/* 5 Lab Test Tubes */}
          {[36, 68, 100, 132, 164].map((tx, i) => (
            <g key={i}>
              <rect
                x={tx}
                y={18 + (i % 2) * 8}
                width="18"
                height="196"
                rx="9"
                fill={isDark ? 'rgba(165,180,252,0.16)' : 'rgba(225,228,255,0.75)'}
                stroke={isDark ? 'rgba(165,180,252,0.28)' : 'rgba(170,178,242,0.6)'}
                strokeWidth="1.5"
              />
              <rect
                x={tx - 2}
                y={14 + (i % 2) * 8}
                width="22"
                height="6"
                rx="3"
                fill={isDark ? '#818CF8' : '#BDC2F7'}
              />
              {/* Blue/Lavender liquid in bottom of tube */}
              <path
                d={`M ${tx + 2} 145 L ${tx + 16} 145 L ${tx + 16} 204 A 7 7 0 0 1 ${tx + 2} 204 Z`}
                fill={isDark ? 'rgba(99, 102, 241, 0.45)' : 'rgba(130, 165, 248, 0.5)'}
              />
            </g>
          ))}
        </g>
      </svg>

      {/* Layer 4: DNA Double Helix Illustrations (Center-Cluster & Far-Right) */}
      <svg
        viewBox="0 0 1672 941"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        style={shiftMid}
      >
        {/* Center DNA Helix behind cluster right side */}
        <g
          className={isStatic ? '' : 'anim-dna'}
          transform="translate(888, 185)"
          opacity={isDark ? 0.25 : 0.42}
        >
          {Array.from({ length: 14 }).map((_, i) => {
            const y = i * 28;
            const phase = i * 0.58;
            const x1 = Math.sin(phase) * 34;
            const x2 = Math.sin(phase + Math.PI) * 34;
            return (
              <line
                key={i}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={isDark ? '#8B5CF6' : '#B9B0F8'}
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity={0.45 + 0.35 * Math.abs(Math.cos(phase))}
              />
            );
          })}
          <path
            d="M 0 0 C 42 42, -42 105, 0 155 C 42 205, -42 270, 0 325 C 42 375, -42 415, 0 445"
            fill="none"
            stroke={isDark ? '#A78BFA' : '#C9C2FA'}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M 0 0 C -42 42, 42 105, 0 155 C -42 205, 42 270, 0 325 C -42 375, 42 415, 0 445"
            fill="none"
            stroke={isDark ? '#C4B5FD' : '#FFFFFF'}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>

        {/* Far-Right Large Sweeping DNA Double Helix */}
        <g
          className={isStatic ? '' : 'anim-dna'}
          transform="translate(1585, -10) rotate(-11)"
          opacity={isDark ? 0.28 : 0.62}
        >
          {Array.from({ length: 18 }).map((_, i) => {
            const y = i * 32;
            const phase = i * 0.48;
            const x1 = Math.sin(phase) * 52;
            const x2 = Math.sin(phase + Math.PI) * 52;
            return (
              <line
                key={i}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={isDark ? '#8B5CF6' : '#FFFFFF'}
                strokeWidth="4.2"
                strokeLinecap="round"
                opacity={0.55 + 0.35 * Math.abs(Math.cos(phase))}
              />
            );
          })}
          <path
            d="M 0 0 C 66 56, -66 135, 0 205 C 66 275, -66 360, 0 435 C 66 505, -66 560, 0 600"
            fill="none"
            stroke={isDark ? '#A78BFA' : '#FFFFFF'}
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M 0 0 C -66 56, 66 135, 0 205 C -66 275, 66 360, 0 435 C -66 505, 66 560, 0 600"
            fill="none"
            stroke={isDark ? '#6D28D9' : '#DFDCFF'}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* Layer 5: Floating 3D Spheres & Atmospheric Particles */}
      <svg
        viewBox="0 0 1672 941"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        style={shiftMid}
      >
        {/* Top-right large floating sphere + subtle tail */}
        <g className={isStatic ? '' : 'anim-float'} style={{ ['--float-amp' as string]: '-7px', ['--float-dur' as string]: '6.5s' }}>
          <path
            d="M 1396 206 Q 1445 190, 1488 212"
            fill="none"
            stroke={isDark ? 'rgba(167,139,250,0.22)' : 'rgba(255,255,255,0.6)'}
            strokeWidth="2"
          />
          <circle cx="1376" cy="208" r="24" fill="url(#sphere-lav)" opacity="0.88" />
        </g>

        {/* Left blurred sphere near leaves */}
        <circle
          cx="54"
          cy="692"
          r="21"
          fill="url(#sphere-lav)"
          opacity="0.72"
          filter="url(#soft-blur-sm)"
        />

        {/* Diatomic floating bond between cluster and text */}
        <g
          className={isStatic ? '' : 'anim-float'}
          style={{ ['--float-amp' as string]: '-5px', ['--float-dur' as string]: '5.8s' }}
          opacity="0.72"
        >
          <line
            x1="986"
            y1="576"
            x2="1018"
            y2="528"
            stroke={isDark ? 'rgba(167,139,250,0.28)' : 'rgba(167,156,245,0.34)'}
            strokeWidth="1.8"
          />
          <circle cx="984" cy="578" r="14" fill="url(#sphere-lav)" opacity="0.46" />
          <circle cx="1020" cy="526" r="15" fill="url(#sphere-lav)" opacity="0.48" />
        </g>

        {/* Scattered ambient spheres & micro particles */}
        <circle cx="1024" cy="216" r="10" fill="url(#sphere-lav)" opacity="0.58" />
        <circle cx="242" cy="222" r="7" fill="url(#sphere-lav)" opacity="0.48" />
        <circle cx="766" cy="228" r="6" fill="url(#sphere-lav)" opacity="0.5" />
        <circle cx="1008" cy="792" r="10" fill="url(#sphere-lav)" opacity="0.62" />
        <circle cx="888" cy="744" r="6.5" fill="url(#sphere-lav)" opacity="0.46" />
        <circle cx="482" cy="842" r="5" fill="url(#sphere-lav)" opacity="0.42" />
        <circle cx="1386" cy="868" r="7" fill="url(#sphere-lav)" opacity="0.46" />
      </svg>

      {/* Layer 6: Bottom Sweeping Translucent Decorative Waves */}
      <svg
        viewBox="0 0 1672 941"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="wave-fill-1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isDark ? '#1A143B' : '#D9D3FE'} stopOpacity={isDark ? 0.55 : 0.44} />
            <stop offset="45%" stopColor={isDark ? '#120E2B' : '#EAE7FE'} stopOpacity={isDark ? 0.45 : 0.34} />
            <stop offset="100%" stopColor={isDark ? '#1A143B' : '#DDD9FE'} stopOpacity={isDark ? 0.55 : 0.48} />
          </linearGradient>
          <linearGradient id="wave-fill-2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isDark ? '#0D0B21' : '#F4F3FF'} stopOpacity={isDark ? 0.72 : 0.72} />
            <stop offset="50%" stopColor={isDark ? '#161136' : '#E5E1FE'} stopOpacity={isDark ? 0.6 : 0.52} />
            <stop offset="100%" stopColor={isDark ? '#0D0B21' : '#F4F2FF'} stopOpacity={isDark ? 0.72 : 0.76} />
          </linearGradient>
        </defs>

        {/* Primary lower sweeping wave */}
        <path
          d="M 0 742 C 260 726, 470 848, 845 804 C 1170 765, 1420 738, 1672 794 L 1672 941 L 0 941 Z"
          fill="url(#wave-fill-1)"
        />
        <path
          d="M 0 742 C 260 726, 470 848, 845 804 C 1170 765, 1420 738, 1672 794"
          fill="none"
          stroke={isDark ? 'rgba(167,139,250,0.22)' : 'rgba(255,255,255,0.78)'}
          strokeWidth="2"
        />

        {/* Secondary foreground wave */}
        <path
          d="M 0 858 C 340 896, 620 792, 970 848 C 1270 896, 1470 832, 1672 798 L 1672 941 L 0 941 Z"
          fill="url(#wave-fill-2)"
        />
        <path
          d="M 0 858 C 340 896, 620 792, 970 848 C 1270 896, 1470 832, 1672 798"
          fill="none"
          stroke={isDark ? 'rgba(139,92,246,0.25)' : 'rgba(255,255,255,0.9)'}
          strokeWidth="1.6"
        />
      </svg>
    </div>
  );
};
