import React from 'react';
import type { ThemeMode } from '../../config/heroConfig';
import { rectToPercent } from '../../config/heroLayout';
import assetAnalyticsCard from '../../assets/hero/analytics-card.webp';
import assetAnalyticsCardSmall from '../../assets/hero/analytics-card-320w.webp';
import assetChecklistCard from '../../assets/hero/checklist-card.webp';
import assetChecklistCardSmall from '../../assets/hero/checklist-card-240w.webp';
import assetTestTubeCard from '../../assets/hero/test-tube-card.webp';
import assetTestTubeCardSmall from '../../assets/hero/test-tube-card-240w.webp';

interface FloatingInterfacesProps {
  theme: ThemeMode;
  parallax: { nx: number; ny: number };
  isStatic: boolean;
  renderScale?: number;
}

export const FloatingInterfaces: React.FC<FloatingInterfacesProps> = ({
  theme,
  parallax,
  isStatic,
  renderScale = 1,
}) => {
  const isDark = theme === 'dark';

  // Exact bounding positions on 1672x941 reference artboard
  const testTubesPos = rectToPercent({ x: 214, y: 300, width: 146, height: 140 });
  const checklistPos = rectToPercent({ x: 594, y: 258, width: 128, height: 118 });
  const analyticsPos = rectToPercent({ x: 660, y: 326, width: 210, height: 148 });

  return (
    <>
      {/* 1. Floating Test-Tube Interface (Top-Left) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute select-none"
        style={{
          ...testTubesPos,
          zIndex: 25,
          transform: isStatic
            ? undefined
            : `translate3d(${(parallax.nx * 19).toFixed(2)}px, ${(parallax.ny * 14).toFixed(2)}px, 0)`,
          transition: isStatic ? undefined : 'transform 210ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div
          className={`h-full w-full ${isStatic ? '' : 'anim-card'}`}
          style={
            {
              ['--float-dur' as string]: '6.4s',
              ['--float-delay' as string]: '0.3s',
              ['--card-tilt' as string]: '0deg',
            } as React.CSSProperties
          }
        >
          <img
            src={assetTestTubeCard}
            srcSet={`${assetTestTubeCardSmall} 240w, ${assetTestTubeCard} 420w`}
            sizes={`${Math.ceil(146 * renderScale)}px`}
            decoding="async"
            alt=""
            draggable={false}
            className="h-full w-full object-contain"
            style={{ filter: isDark ? 'brightness(0.82) contrast(1.08)' : undefined }}
          />
        </div>
      </div>

      {/* 2. Floating Checklist Interface (Top-Center) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute select-none"
        style={{
          ...checklistPos,
          zIndex: 25,
          transform: isStatic
            ? undefined
            : `translate3d(${(parallax.nx * 16).toFixed(2)}px, ${(parallax.ny * 12).toFixed(2)}px, 0)`,
          transition: isStatic ? undefined : 'transform 210ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div
          className={`h-full w-full ${isStatic ? '' : 'anim-card'}`}
          style={
            {
              ['--float-dur' as string]: '5.9s',
              ['--float-delay' as string]: '0.8s',
              ['--card-tilt' as string]: '0deg',
            } as React.CSSProperties
          }
        >
          <img
            src={assetChecklistCard}
            srcSet={`${assetChecklistCardSmall} 240w, ${assetChecklistCard} 420w`}
            sizes={`${Math.ceil(128 * renderScale)}px`}
            decoding="async"
            alt=""
            draggable={false}
            className="h-full w-full object-contain"
            style={{ filter: isDark ? 'brightness(0.82) contrast(1.08)' : undefined }}
          />
        </div>
      </div>

      {/* 3. Floating Analytics Interface (Right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute select-none"
        style={{
          ...analyticsPos,
          zIndex: 25,
          transform: isStatic
            ? undefined
            : `translate3d(${(parallax.nx * 22).toFixed(2)}px, ${(parallax.ny * 15).toFixed(2)}px, 0)`,
          transition: isStatic ? undefined : 'transform 210ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div
          className={`h-full w-full ${isStatic ? '' : 'anim-card'}`}
          style={
            {
              ['--float-dur' as string]: '6.8s',
              ['--float-delay' as string]: '1.2s',
              ['--card-tilt' as string]: '0deg',
            } as React.CSSProperties
          }
        >
          <img
            src={assetAnalyticsCard}
            srcSet={`${assetAnalyticsCardSmall} 320w, ${assetAnalyticsCard} 560w`}
            sizes={`${Math.ceil(210 * renderScale)}px`}
            decoding="async"
            alt=""
            draggable={false}
            className="h-full w-full object-contain"
            style={{ filter: isDark ? 'brightness(0.82) contrast(1.08)' : undefined }}
          />
        </div>
      </div>
    </>
  );
};
