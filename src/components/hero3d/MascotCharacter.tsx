import React, { useEffect, useState } from 'react';
import type { MascotConfig, ThemeMode } from '../../config/heroConfig';
import { heroLayerImageSizes } from '../../config/heroPlatformImage';
import { rectToPercent } from '../../config/heroLayout';

interface MascotCharacterProps {
  config: MascotConfig;
  theme: ThemeMode;
  parallax: { nx: number; ny: number };
  isStatic: boolean;
  renderScale?: number;
}

export const MascotCharacter: React.FC<MascotCharacterProps> = ({
  config,
  theme,
  parallax,
  isStatic,
}) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isStatic) {
      setIsBlinking(false);
      return;
    }

    let blinkTimer: number | undefined;
    let closeTimer: number | undefined;

    const triggerBlink = () => {
      setIsBlinking(true);
      closeTimer = window.setTimeout(() => {
        setIsBlinking(false);
      }, 145);
    };

    const initialTimer = window.setTimeout(() => {
      triggerBlink();
      blinkTimer = window.setInterval(triggerBlink, config.eyes.blinkIntervalMs);
    }, config.eyes.blinkOffsetMs);

    return () => {
      window.clearTimeout(initialTimer);
      if (blinkTimer) window.clearInterval(blinkTimer);
      if (closeTimer) window.clearTimeout(closeTimer);
    };
  }, [isStatic, config.eyes.blinkIntervalMs, config.eyes.blinkOffsetMs]);

  const pos = rectToPercent(config.rect);
  const isDark = theme === 'dark';
  const px = isStatic ? 0 : parallax.nx * config.parallax.x;
  const py = isStatic ? 0 : parallax.ny * config.parallax.y;
  const rot = isStatic ? 0 : (isHovered ? -2.2 : parallax.nx * (config.parallax.rotate ?? 0.5));

  return (
    <div
      className={`absolute select-none ${isStatic ? 'hero-mascot-hover' : ''}`}
      style={{
        ...pos,
        zIndex: config.zIndex,
        transformOrigin: config.transformOrigin,
        transform: isStatic
          ? undefined
          : `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${isHovered ? 1.035 : 1})`,
        transition: isStatic ? undefined : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full blur-[5px]"
        style={{
          left: `${config.shadow.xPct}%`,
          top: `${config.shadow.yPct}%`,
          width: `${config.shadow.widthPct}%`,
          height: `${config.shadow.heightPct}%`,
          background: isDark ? 'rgba(8, 6, 32, 0.65)' : config.shadow.color,
          transition: 'transform 240ms ease',
        }}
      />

      <button
        type="button"
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        aria-label={`${config.label} — ${config.role}`}
        className={`hero-mascot-press group relative block h-full w-full cursor-pointer rounded-full border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${
          isStatic ? '' : 'anim-float'
        }`}
        style={
          {
            transformOrigin: config.transformOrigin,
            ['--float-dur' as string]: `${config.floatDurationSec}s`,
            ['--float-delay' as string]: `${config.floatDelaySec}s`,
            ['--float-amp' as string]: `-${config.floatAmplitudePx}px`,
          } as React.CSSProperties
        }
      >
        <img
          src={config.src}
          srcSet={`${config.smallSrc} 320w, ${config.src} 560w`}
          sizes={heroLayerImageSizes(config.rect.width)}
          decoding="async"
          alt={config.label}
          draggable={false}
          className="pointer-events-none h-full w-full object-contain"
          style={{ filter: isDark ? 'brightness(0.95) contrast(1.04)' : undefined }}
        />

        {!isStatic && (
          <>
            {[config.eyes.left, config.eyes.right].map((eye, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full"
                style={{
                  left: `${eye.cxPct - eye.rxPct}%`,
                  top: `${eye.cyPct - eye.ryPct}%`,
                  width: `${eye.rxPct * 2.15}%`,
                  height: `${eye.ryPct * 2.15}%`,
                  background: config.eyes.eyelidColor,
                  transformOrigin: '50% 45%',
                  transform: `rotate(${eye.rotateDeg ?? 0}deg) scaleY(${isBlinking ? 1.05 : 0})`,
                  opacity: isBlinking ? 1 : 0,
                  transition: 'transform 75ms ease-in-out, opacity 55ms ease-in-out',
                }}
              />
            ))}
          </>
        )}
      </button>
    </div>
  );
};
