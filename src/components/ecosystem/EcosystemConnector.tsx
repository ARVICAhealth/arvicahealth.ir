import React from 'react';
import { Plus } from 'lucide-react';
import { ECOSYSTEM_ANIMATION_CONFIG } from '../../config/ecosystemConfig';
import type { ThemeMode } from '../../config/heroConfig';

interface EcosystemConnectorProps {
  theme: ThemeMode;
  isStatic: boolean;
  isInView: boolean;
  isHovered: boolean;
  orientation?: 'horizontal' | 'vertical';
}

export const EcosystemConnector: React.FC<EcosystemConnectorProps> = ({
  theme,
  isStatic,
  isInView,
  isHovered,
  orientation = 'horizontal',
}) => {
  const isDark = theme === 'dark';
  const animate = !isStatic && isInView;
  const isVertical = orientation === 'vertical';

  return (
    <div
      data-testid="ecosystem-connector"
      aria-hidden="true"
      className={`ecosystem-connector relative flex items-center justify-center select-none ${
        isVertical ? 'h-[100px] w-[180px] my-1' : 'h-[112px] w-[136px]'
      } ${
        isStatic
          ? ''
          : 'transition-all duration-700 ease-out'
      }`}
    >
      {/* Curved Energy Connecting Beams & Traveling Data Particles */}
      <svg
        viewBox={isVertical ? '0 0 220 112' : '0 0 220 156'}
        data-motion-smil=""
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id="beam-left" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor={isDark ? '#C4B5FD' : '#6D28D9'} stopOpacity={isHovered ? 1 : 0.96} />
            <stop offset="100%" stopColor={isDark ? '#E9D5FF' : '#8B5CF6'} stopOpacity={isHovered ? 1 : 0.96} />
          </linearGradient>
          <linearGradient id="beam-right" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor={isDark ? '#BFDBFE' : '#7C3AED'} stopOpacity={isHovered ? 1 : 0.96} />
            <stop offset="100%" stopColor={isDark ? '#93C5FD' : '#2563EB'} stopOpacity={isHovered ? 1 : 0.96} />
          </linearGradient>
          <filter id="beam-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={isHovered ? '2.4' : '1.5'} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {isVertical ? (
          <>
            <path
              id="eco-path-top"
              d="M 110 -10 C 110 10 102 34 110 56"
              fill="none"
              stroke="url(#beam-right)"
              strokeWidth={isHovered ? '5.2' : '4.6'}
              filter="url(#beam-glow)"
            />
            <path
              id="eco-path-bot"
              d="M 110 56 C 118 78 110 102 110 122"
              fill="none"
              stroke="url(#beam-left)"
              strokeWidth={isHovered ? '5.2' : '4.6'}
              filter="url(#beam-glow)"
            />
            {animate && (
              <>
                <circle r="3.2" fill="#93C5FD" filter="url(#beam-glow)">
                  <animateMotion
                    dur={`${ECOSYSTEM_ANIMATION_CONFIG.particleTravelDurationSec}s`}
                    repeatCount="indefinite"
                    path="M 110 0 Q 98 28 110 56"
                  />
                </circle>
                <circle r="3.2" fill="#C084FC" filter="url(#beam-glow)">
                  <animateMotion
                    dur={`${ECOSYSTEM_ANIMATION_CONFIG.particleTravelDurationSec}s`}
                    repeatCount="indefinite"
                    path="M 110 56 Q 122 84 110 112"
                  />
                </circle>
              </>
            )}
          </>
        ) : (
          <>
            {/* Continuous, high-contrast beam runs between both cards behind the plus. */}
            <path
              d="M -34 96 C 22 96 52 78 110 78 C 168 78 198 96 254 96"
              fill="none"
              stroke={isDark ? '#A78BFA' : '#8B5CF6'}
              strokeWidth={isHovered ? '8' : '7'}
              strokeLinecap="round"
              opacity="0.25"
              filter="url(#beam-glow)"
            />
            <path
              d="M -34 96 C 22 96 52 78 110 78 C 168 78 198 96 254 96"
              fill="none"
              stroke="url(#beam-left)"
              strokeWidth={isHovered ? '4.8' : '4.2'}
              strokeLinecap="round"
              filter="url(#beam-glow)"
            />
            <path
              d="M 110 78 C 168 78 198 96 254 96"
              fill="none"
              stroke="url(#beam-right)"
              strokeWidth={isHovered ? '4.8' : '4.2'}
              strokeLinecap="round"
              filter="url(#beam-glow)"
            />

            <circle cx="-30" cy="96" r="5" fill={isDark ? '#C4B5FD' : '#7C3AED'} />
            <circle cx="250" cy="96" r="5" fill={isDark ? '#93C5FD' : '#2563EB'} />

            {animate && (
              <>
                <circle r="3.4" fill="#C4B5FD" filter="url(#beam-glow)">
                  <animateMotion
                    dur={`${ECOSYSTEM_ANIMATION_CONFIG.particleTravelDurationSec}s`}
                    repeatCount="indefinite"
                    path="M -34 96 C 22 96 52 78 110 78"
                  />
                </circle>
                <circle r="3.4" fill="#93C5FD" filter="url(#beam-glow)">
                  <animateMotion
                    dur={`${ECOSYSTEM_ANIMATION_CONFIG.particleTravelDurationSec}s`}
                    begin="0.7s"
                    repeatCount="indefinite"
                    path="M 254 96 C 198 96 168 78 110 78"
                  />
                </circle>
              </>
            )}
          </>
        )}
      </svg>

      {/* Outer Ambient Purple/Blue Light Halo */}
      <div
        className="pointer-events-none absolute h-[82px] w-[82px] rounded-full transition-opacity duration-300"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(139, 92, 246, 0.36) 0%, rgba(59, 130, 246, 0.18) 52%, transparent 72%)'
            : 'radial-gradient(circle, rgba(255, 255, 255, 0.95) 0%, rgba(167, 139, 250, 0.25) 54%, transparent 74%)',
          opacity: isHovered ? 0.78 : 0.54,
        }}
      />

      {/* Outer Translucent Glass Ring + Slowly Rotating Orbital Arc */}
      <div
        className={`relative flex items-center justify-center rounded-full border ${
          isVertical ? 'h-[58px] w-[58px]' : 'h-[58px] w-[58px]'
        } ${
          isDark
            ? 'border-indigo-300/25 bg-[#1B174B]/55 shadow-[0_0_32px_rgba(124,58,237,0.45)]'
            : 'border-white bg-white/72 shadow-[0_8px_22px_rgba(130,115,230,0.22)]'
        }`}
        style={{
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}
      >
        {/* Slowly Rotating Orbital Ring */}
        <svg
          viewBox="0 0 126 126"
          data-motion-loop=""
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={
            animate
              ? {
                  animation: `orbit-spin ${ECOSYSTEM_ANIMATION_CONFIG.connectorOrbitDurationSec}s linear infinite`,
                }
              : undefined
          }
        >
          <circle
            cx="63"
            cy="63"
            r="56"
            fill="none"
            stroke={isDark ? 'rgba(167, 139, 250, 0.5)' : 'rgba(124, 92, 230, 0.72)'}
            strokeWidth="2"
            strokeDasharray="34 18 12 18"
          />
        </svg>

        {/* Inner Luminous Core Container */}
        <div
          className={`relative flex items-center justify-center rounded-full border transition-transform duration-300 ${
            isVertical ? 'h-[38px] w-[38px]' : 'h-[38px] w-[38px]'
          } ${animate ? 'anim-pulse-soft' : ''} ${
            isDark
              ? 'border-violet-300/55 bg-[#151138] shadow-[0_0_24px_rgba(139,92,246,0.7),inset_0_0_14px_rgba(125,211,252,0.25)]'
              : 'border-white bg-white shadow-[0_6px_24px_rgba(147,134,245,0.34),inset_0_0_10px_rgba(224,220,255,0.55)]'
          }`}
        >
          <Plus
            data-annotation-part="product-connector-plus"
            className={isDark ? 'h-6 w-6 text-violet-100' : 'h-6 w-6 text-[#6528E0]'}
            strokeWidth={3.2}
          />
        </div>
      </div>
    </div>
  );
};
