import React, { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../../config/heroConfig';
import {
  computeHandHorizontalScale,
  FAQ_ANIMATION_CONFIG,
  type FaqItemConfig,
} from '../../config/faqConfig';

interface AnimatedRoboticHandProps {
  item: FaqItemConfig;
  isOpen: boolean;
  theme: ThemeMode;
  isStatic: boolean;
  isInView: boolean;
  layoutMode: 'desktop' | 'tablet' | 'mobile';
}

type HandChoreographyPhase = 'closed' | 'emerging' | 'gesturing' | 'idle' | 'retracting';

/**
 * Twin.so-inspired robotic hand emerging from the exterior card edge via a recessed wrist portal.
 * Coordinates independent timelines for:
 * 1) RoboticWristConnector portal sleeve
 * 2) RoboticArm + RoboticHand slide & palm tilt
 * 3) QuestionSpecificObject reveal & float (+ optional confirmation badge)
 * 4) DecorativeMotionLines & theme-aware LightingEffects
 */
export const AnimatedRoboticHand: React.FC<AnimatedRoboticHandProps> = ({
  item,
  isOpen,
  theme,
  isStatic,
  isInView,
  layoutMode,
}) => {
  const isDark = theme === 'dark';
  const [phase, setPhase] = useState<HandChoreographyPhase>(
    isOpen && isStatic ? 'idle' : isOpen ? 'idle' : 'closed'
  );
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();

    if (isStatic) {
      setPhase(isOpen ? 'idle' : 'closed');
      return;
    }

    if (isOpen) {
      setPhase('closed');
      const t1 = window.setTimeout(() => {
        setPhase('emerging');
      }, item.animationDelayMs ?? FAQ_ANIMATION_CONFIG.handEmergenceDelayMs);

      const t2 = window.setTimeout(() => {
        setPhase('gesturing');
      }, FAQ_ANIMATION_CONFIG.gestureDelayMs);

      const t3 = window.setTimeout(() => {
        setPhase('idle');
      }, FAQ_ANIMATION_CONFIG.objectRevealDelayMs + 280);

      timersRef.current = [t1, t2, t3];
    } else {
      setPhase((prev) => (prev === 'closed' ? 'closed' : 'retracting'));
      const tClose = window.setTimeout(() => {
        setPhase('closed');
      }, 280);
      timersRef.current = [tClose];
    }

    return clearTimers;
  }, [isOpen, isStatic, item.animationDelayMs]);

  if (phase === 'closed' && !isOpen) {
    return null;
  }

  const isRight = item.emergenceSide === 'right';
  const flipX = computeHandHorizontalScale(item.handFacing, item.emergenceSide);
  const animate = !isStatic && isInView;
  const isExtended = phase === 'emerging' || phase === 'gesturing' || phase === 'idle';
  const isObjectVisible = phase === 'gesturing' || phase === 'idle';
  const isIdle = phase === 'idle';
  const isMobileCorner = layoutMode === 'mobile';
  const scaleFactor = layoutMode === 'tablet' ? 0.84 : isMobileCorner ? 0.64 : 1;

  const glowColor = isDark ? item.themeEffects.darkGlow : item.themeEffects.lightGlow;

  // Slide transform from behind the exterior card clip mask
  const slideOutX = '0%';
  const slideHiddenX = isRight ? '-112%' : '112%';
  const currentTranslateX = isMobileCorner
    ? '0px'
    : isExtended
    ? slideOutX
    : slideHiddenX;
  const tiltRotation = isObjectVisible ? item.rotationDeg : 0;

  // Purple arm asset (460x351) is taller than blue/green forearms (358x147, 409x178);
  // giving the wrist wrapper slightly taller box + object-left/object-right pins the cuff flush to the portal.
  const isTallArm = item.characterColor === 'purple';
  const armWidthPx = Math.round((isTallArm ? 116 : 118) * scaleFactor);
  const armHeightPx = Math.round((isTallArm ? 76 : 58) * scaleFactor);

  return (
    <div
      aria-hidden="true"
      data-testid={`faq-hand-${item.id}`}
      data-phase={phase}
      data-side={item.emergenceSide}
      className={`pointer-events-none absolute select-none ${
        isMobileCorner
          ? isRight
            ? 'right-4 top-full -mt-[2px]'
            : 'left-4 top-full -mt-[2px]'
          : isRight
          ? 'left-full bottom-[8px] -ml-[3px]'
          : 'right-full bottom-[8px] -mr-[3px]'
      }`}
      style={{
        zIndex: 30,
        width: `${Math.round((isMobileCorner ? 184 : 172) * scaleFactor)}px`,
        height: `${Math.round((isMobileCorner ? 116 : 132) * scaleFactor)}px`,
      }}
    >
      {/* 1. ROBOTIC WRIST CONNECTOR (Recessed Portal Slot Flush on Exterior Card Edge) */}
      {!isMobileCorner ? (
        <div
          className={`absolute bottom-[8px] h-[54px] w-[18px] transition-opacity duration-250 ${
            isExtended ? 'opacity-100' : 'opacity-0'
          } ${isRight ? '-left-[7px]' : '-right-[7px]'}`}
          style={{ zIndex: 18 }}
        >
          <svg viewBox="0 0 20 56" className="h-full w-full overflow-visible">
            <defs>
              <linearGradient id={`portal-bg-${item.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={isDark ? '#140E38' : '#2B166E'} />
                <stop offset="100%" stopColor={isDark ? '#3B1879' : '#5B21B6'} />
              </linearGradient>
            </defs>
            <ellipse
              cx="10"
              cy="28"
              rx="8.5"
              ry="25"
              fill={`url(#portal-bg-${item.id})`}
              stroke={isDark ? '#A78BFA' : '#8B5CF6'}
              strokeWidth="1.5"
              style={{
                filter: `drop-shadow(0 0 8px ${glowColor})`,
              }}
            />
          </svg>
        </div>
      ) : (
        /* Mobile top-edge horizontal wrist portal on the card bottom border */
        <div
          className={`absolute top-0 h-[12px] w-[42px] transition-opacity duration-250 ${
            isExtended ? 'opacity-100' : 'opacity-0'
          } ${isRight ? 'right-[10px]' : 'left-[10px]'}`}
          style={{ zIndex: 18 }}
        >
          <svg viewBox="0 0 44 14" className="h-full w-full overflow-visible">
            <ellipse
              cx="22"
              cy="4"
              rx="19"
              ry="6"
              fill={isDark ? '#2E186A' : '#4C1D95'}
              stroke={isDark ? '#A78BFA' : '#8B5CF6'}
              strokeWidth="1.3"
              style={{ filter: `drop-shadow(0 0 6px ${glowColor})` }}
            />
          </svg>
        </div>
      )}

      {/* 2. CLIPPED EMERGENCE STAGE (Masks arm cleanly behind exterior edge while allowing object float above) */}
      <div
        className={`relative h-full w-full ${
          isMobileCorner ? 'overflow-visible' : 'overflow-x-clip overflow-y-visible'
        }`}
        style={{ zIndex: 20 }}
      >
        <div
          className="relative h-full w-full"
          style={{
            transform: `translate3d(${currentTranslateX}, ${
              isMobileCorner ? (isExtended ? '0px' : '-20px') : '0px'
            }, 0)`,
            opacity: isExtended ? 1 : 0,
            transition: isStatic
              ? 'none'
              : `transform ${item.animationDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out`,
          }}
        >
          {/* Ambient Lighting Aura */}
          <div
            className="absolute rounded-full blur-[16px] transition-opacity duration-300"
            style={{
              width: `${Math.round(86 * scaleFactor)}px`,
              height: `${Math.round(74 * scaleFactor)}px`,
              left: isRight ? `${Math.round(42 * scaleFactor)}px` : undefined,
              right: !isRight ? `${Math.round(42 * scaleFactor)}px` : undefined,
              top: isMobileCorner
                ? `${Math.round(6 * scaleFactor)}px`
                : `${Math.round(14 * scaleFactor)}px`,
              background: glowColor,
              opacity: isObjectVisible ? 0.92 : 0.25,
            }}
          />

          {/* 3. HELD QUESTION-SPECIFIC 3D OBJECT */}
          <div
            data-testid={`faq-object-${item.id}`}
            className="absolute"
            style={{
              width: `${Math.round(54 * scaleFactor)}px`,
              height: `${Math.round(54 * scaleFactor)}px`,
              left: isRight ? `${Math.round(56 * scaleFactor)}px` : undefined,
              right: !isRight ? `${Math.round(56 * scaleFactor)}px` : undefined,
              top: isMobileCorner
                ? `${Math.round(10 * scaleFactor)}px`
                : `${Math.round(12 * scaleFactor)}px`,
              zIndex: 25,
              opacity: isObjectVisible ? 1 : 0,
              transform: isObjectVisible
                ? 'translate3d(0, 0, 0) scale(1)'
                : 'translate3d(0, 14px, 0) scale(0.65)',
              transition: isStatic
                ? 'none'
                : `transform ${FAQ_ANIMATION_CONFIG.objectRevealDurationMs}ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms ease-out`,
            }}
          >
            <div
              className={`relative h-full w-full ${
                animate && isIdle ? 'anim-float' : ''
              }`}
              style={
                {
                  ['--float-dur' as string]: `${FAQ_ANIMATION_CONFIG.idleFloatDurationSec}s`,
                  ['--float-amp' as string]: `-${item.idleMotionIntensity}px`,
                } as React.CSSProperties
              }
            >
              <img
                src={item.heldObjectAsset}
                alt={item.heldObjectAlt}
                draggable={false}
                className="h-full w-full object-contain"
                style={{
                  filter: `drop-shadow(0 6px 14px ${glowColor})`,
                }}
              />

              {/* Secondary Confirmation Check Badge (for Q3 Pricing & Q4 Demo Request) */}
              {item.secondaryObjectAsset && (
                <img
                  src={item.secondaryObjectAsset}
                  alt=""
                  draggable={false}
                  className="absolute -bottom-1 -right-1 h-[22px] w-[22px] object-contain drop-shadow-md"
                />
              )}
            </div>
          </div>

          {/* 4. DECORATIVE MOTION LINES (3 slanted spark strokes matching reference) */}
          {item.hasMotionLines && (
            <svg
              viewBox="0 0 42 36"
              className="absolute transition-all duration-300"
              style={{
                width: `${Math.round(34 * scaleFactor)}px`,
                height: `${Math.round(30 * scaleFactor)}px`,
                left: isRight ? `${Math.round(108 * scaleFactor)}px` : undefined,
                right: !isRight ? `${Math.round(108 * scaleFactor)}px` : undefined,
                top: isMobileCorner
                  ? `${Math.round(4 * scaleFactor)}px`
                  : `${Math.round(-8 * scaleFactor)}px`,
                transform: isRight ? undefined : 'scaleX(-1)',
                opacity: isObjectVisible ? 1 : 0,
                zIndex: 28,
              }}
            >
              <g
                stroke={isDark ? '#C4B5FD' : item.themeEffects.ringAccentHex}
                strokeWidth="3.2"
                strokeLinecap="round"
              >
                <line x1="6" y1="22" x2="10" y2="8" />
                <line x1="16" y1="26" x2="26" y2="12" />
                <line x1="22" y1="32" x2="36" y2="27" />
              </g>
            </svg>
          )}

          {/* 5. ROBOTIC ARM + HAND (Wrist-originated rotation on outer box, optional horizontal flip on centered inner img) */}
          <div
            className="absolute"
            style={{
              bottom: isMobileCorner
                ? `${Math.round(4 * scaleFactor)}px`
                : `${Math.round(4 * scaleFactor)}px`,
              width: `${armWidthPx}px`,
              height: `${armHeightPx}px`,
              left: isRight ? `${Math.round(-2 * scaleFactor)}px` : undefined,
              right: !isRight ? `${Math.round(-2 * scaleFactor)}px` : undefined,
              zIndex: 22,
              transformOrigin: isRight ? '6% 64%' : '94% 64%',
              transform: `rotate(${tiltRotation}deg)`,
              transition: isStatic
                ? 'none'
                : `transform ${FAQ_ANIMATION_CONFIG.gestureDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <img
              src={item.handAsset}
              alt=""
              draggable={false}
              className={`h-full w-full object-contain ${
                item.handFacing === 'right' ? 'object-left' : 'object-right'
              }`}
              style={{
                transform: flipX === -1 ? 'scaleX(-1)' : undefined,
                transformOrigin: 'center center',
                filter: isDark
                  ? `drop-shadow(0 8px 16px rgba(4, 2, 24, 0.85)) drop-shadow(0 0 10px ${glowColor})`
                  : 'drop-shadow(0 8px 14px rgba(72, 61, 168, 0.25))',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
