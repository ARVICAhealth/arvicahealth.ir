import React, { useEffect, useState } from 'react';
import { retryArtworkImage } from '../../hooks/useImageRecovery';
import {
  Activity,
  BarChart2,
  FlaskConical,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import {
  SOLUTIONS_ANIMATION_CONFIG,
  COMPARISON_IMAGE_SIZES,
  comparisonImageSrcSet,
  type IndustrySolutionConfig,
} from '../../config/solutionsConfig';

interface SceneLayerProps {
  solution: IndustrySolutionConfig;
  isStatic: boolean;
  isInView: boolean;
}

export const BeforeSceneLayer: React.FC<SceneLayerProps> = ({ solution, isStatic, isInView }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [solution.beforeImage]);

  const beforeScreen = solution.placements.beforeScreen;

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-200 select-none">
      {!imgFailed ? (
        <img
          loading={isStatic || isInView ? "eager" : "lazy"}
          fetchPriority={isInView ? "auto" : "low"}
          decoding="async"
          src={solution.beforeImage}
          srcSet={comparisonImageSrcSet(solution.beforeImage)}
          sizes={COMPARISON_IMAGE_SIZES}
          alt={`${solution.label} — نمونه‌ای از چالش‌های رایج امروز`}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={(event) => { if (!retryArtworkImage(event.currentTarget)) setImgFailed(true); }}
          className="h-full w-full object-cover"
          style={{
            objectPosition: solution.objectPosition,
            // Keep the newly illustrated staff inside the visible BEFORE half of the slider.
            transform: solution.beforeImage.endsWith('.jpg')
              ? 'translateX(-24%)'
              : undefined,
          }}
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 text-slate-600"
          aria-label={`${solution.label} — نمای سنتی`}
        >
          <span className="text-sm font-bold">{solution.beforeTitle}</span>
        </div>
      )}

      {/* Traditional Legacy Spreadsheet Monitor Overlay for Hospital / Clinic / Network */}
      {beforeScreen && !solution.standaloneArtwork && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute overflow-hidden rounded-[4px] border border-slate-500/40 bg-[#F4F5F7] shadow-inner"
          style={{
            left: `${beforeScreen.leftPct}%`,
            top: `${beforeScreen.topPct}%`,
            width: `${beforeScreen.widthPct}%`,
            height: `${beforeScreen.heightPct}%`,
          }}
        >
          <div className="flex h-[16%] items-center justify-between border-b border-slate-300 bg-slate-200 px-2">
            <div className="h-1.5 w-12 rounded-xs bg-slate-400/80" />
            <div className="flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-px bg-slate-300 p-1 text-[0px]">
            {Array.from({ length: 24 }).map((_, idx) => (
              <div
                key={idx}
                className={`h-2.5 ${idx % 4 === 0 ? 'bg-slate-200' : 'bg-white'}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Subtle Cool Muted Contrast Overlay */}
      {!solution.standaloneArtwork && <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(226,232,240,0.08) 0%, rgba(148,163,184,0.12) 100%)',
        }}
      />}
    </div>
  );
};

export const AfterSceneLayer: React.FC<SceneLayerProps> = ({
  solution,
  isStatic,
  isInView,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [activeChartBoost, setActiveChartBoost] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [solution.afterImage]);

  const animate = !isStatic && isInView;

  useEffect(() => {
    if (!animate || solution.standaloneArtwork) {
      setActiveChartBoost(false);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveChartBoost((v) => !v);
    }, SOLUTIONS_ANIMATION_CONFIG.dashboardPulseDurationSec * 1000);
    return () => window.clearInterval(timer);
  }, [animate, solution.standaloneArtwork]);

  const { wallSign, dashboardScreen, signalCard } = solution.placements;

  if (solution.standaloneArtwork) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-slate-200 select-none">
        {!imgFailed ? (
          <img
          loading={isStatic || isInView ? "eager" : "lazy"}
          fetchPriority={isInView ? "auto" : "low"}
          decoding="async"
            src={solution.afterImage}
            srcSet={comparisonImageSrcSet(solution.afterImage)}
            sizes={COMPARISON_IMAGE_SIZES}
            alt={`${solution.label} — نمونه‌ای از مسیر دیجیتال قابل بررسی`}
            draggable={false}
            referrerPolicy="no-referrer"
            onError={(event) => { if (!retryArtworkImage(event.currentTarget)) setImgFailed(true); }}
            className="h-full w-full object-cover"
            style={{ objectPosition: solution.objectPosition }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 text-slate-600">
            <span className="text-sm font-bold">{solution.afterTitle}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1D184E] select-none">
      {!imgFailed ? (
        <img
          loading={isStatic || isInView ? "eager" : "lazy"}
          fetchPriority={isInView ? "auto" : "low"}
          decoding="async"
          src={solution.afterImage}
          srcSet={comparisonImageSrcSet(solution.afterImage)}
          sizes={COMPARISON_IMAGE_SIZES}
          alt={`${solution.label} — نمونه‌ای از مسیر دیجیتال قابل بررسی`}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={(event) => { if (!retryArtworkImage(event.currentTarget)) setImgFailed(true); }}
          className="h-full w-full object-cover"
          style={{ objectPosition: solution.objectPosition }}
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#4C1D95] text-white"
          aria-label={`${solution.label} — نمای هوشمند آرویکا`}
        >
          <span className="text-lg font-extrabold">سلامت هوشمند آرویکا</span>
        </div>
      )}

      {/* Controlled Violet / Cyan Atmospheric Rim Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(45% 42% at 62% 24%, rgba(139, 92, 246, 0.22) 0%, transparent 72%)',
        }}
      />

      {/* Independent Glowing ARVICA Health Wall Emblem */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -translate-x-1/2 flex items-center gap-1.5 sm:gap-2.5"
        style={{
          left: `${wallSign.leftPct + 8.5}%`,
          top: `${wallSign.topPct}%`,
          transform: `translateX(-50%) scale(${wallSign.scale})`,
          filter: 'drop-shadow(0 0 18px rgba(216, 180, 254, 0.85))',
        }}
      >
        <svg viewBox="0 0 42 38" fill="none" className="h-[18px] w-[20px] sm:h-[26px] sm:w-[30px] shrink-0">
          <circle cx="21" cy="8.5" r="6.8" fill="#FFFFFF" />
          <path
            d="M 11.5 18.2 C 15.8 22.8, 26.2 22.8, 30.5 18.2 C 29.8 23.8, 12.2 23.8, 11.5 18.2 Z"
            fill="#FFFFFF"
          />
          <circle cx="9.2" cy="28.6" r="6.8" fill="#FFFFFF" />
          <circle cx="32.8" cy="28.6" r="6.8" fill="#FFFFFF" />
        </svg>
        <div className="flex flex-col leading-none text-white">
          <span className="text-[11px] sm:text-[19px] font-extrabold tracking-tight">
            آرویکا
          </span>
          <span className="text-[6.5px] sm:text-[10px] font-medium tracking-[0.22em] text-indigo-100/95">
            سلامت هوشمند
          </span>
        </div>
      </div>

      {/* Independent Floating Holographic Data Signal Card */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute hidden sm:flex items-center gap-1.5 rounded-lg border border-sky-300/55 bg-[#2563EB]/30 px-2 py-1 text-white shadow-[0_0_16px_rgba(56,189,248,0.45)] ${
          animate ? 'anim-float' : ''
        }`}
        style={
          {
            left: `${signalCard.leftPct}%`,
            top: `${signalCard.topPct}%`,
            backdropFilter: 'blur(8px)',
            ['--float-dur' as string]: '4.8s',
            ['--float-amp' as string]: '-4px',
          } as React.CSSProperties
        }
      >
        <Activity className="h-3 w-3 text-cyan-200" />
        <div className="flex items-end gap-0.5">
          <span className="h-1.5 w-0.5 rounded-full bg-cyan-200" />
          <span className="h-2.5 w-0.5 rounded-full bg-white" />
          <span className="h-2 w-0.5 rounded-full bg-violet-200" />
        </div>
      </div>

      {/* Independent Live ARVICA Dashboard Screen Aligned Inside Monitor Bezel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          left: `${dashboardScreen.leftPct}%`,
          top: `${dashboardScreen.topPct}%`,
          width: `${dashboardScreen.widthPct}%`,
          height: `${dashboardScreen.heightPct}%`,
          perspective: '900px',
        }}
      >
        <div
          dir="ltr"
          className="flex h-full w-full flex-col overflow-hidden rounded-[6px] border border-indigo-200/40 bg-[#F7F8FF] shadow-[0_0_24px_rgba(124,58,237,0.35)]"
          style={{
            transform: dashboardScreen.rotateYDeg
              ? `rotateY(${dashboardScreen.rotateYDeg}deg) rotateZ(${dashboardScreen.rotateZDeg ?? 0}deg)`
              : undefined,
          }}
        >
          {/* Dashboard Header */}
          <div className="flex h-[16%] shrink-0 items-center justify-between bg-[#262364] px-2 text-white">
            <div className="flex items-center gap-1">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-violet-300" />
              <span className="text-[7px] sm:text-[8.5px] font-extrabold tracking-wide">
                آرویکا
              </span>
            </div>
            <span className="truncate text-[5.5px] sm:text-[6.5px] text-indigo-200/90">
              {solution.dashboardSubtitle}
            </span>
          </div>

          {/* Dashboard Body */}
          <div className="flex flex-1 overflow-hidden">
            {/* Slim Left Indigo Rail */}
            <div className="flex w-[14%] shrink-0 flex-col items-center justify-start gap-1.5 bg-[#312D7C] py-1.5 text-indigo-100">
              <Users className="h-2.5 w-2.5 text-white" />
              <User className="h-2.5 w-2.5 opacity-75" />
              <FlaskConical className="h-2.5 w-2.5 opacity-75" />
              <BarChart2 className="h-2.5 w-2.5 opacity-75" />
            </div>

            {/* 3 Clean Operational Module Cards + Wave Chart */}
            <div className="flex flex-1 flex-col gap-1 p-1.5">
              <div className="grid grid-cols-3 gap-1">
                {solution.dashboardModules.map((mod, idx) => (
                  <div
                    key={mod}
                    className="flex flex-col items-center justify-center rounded border border-indigo-100 bg-white px-0.5 py-1 text-center shadow-2xs"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        idx === 0
                          ? 'bg-violet-500'
                          : idx === 1
                          ? 'bg-blue-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                    <span className="mt-0.5 truncate w-full text-[5px] sm:text-[6px] font-bold text-[#1E1B4B]">
                      {mod}
                    </span>
                  </div>
                ))}
              </div>

              {/* Animated SVG Dual-Wave Telemetry Chart */}
              <div className="relative flex-1 overflow-hidden rounded border border-indigo-100 bg-white p-1">
                <svg viewBox="0 0 180 56" className="h-full w-full overflow-visible">
                  <defs>
                    <linearGradient id="sol-dash-purple" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.62" />
                      <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.06" />
                    </linearGradient>
                    <linearGradient id="sol-dash-blue" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                  <path
                    d={
                      activeChartBoost
                        ? 'M 0 48 C 28 36, 48 16, 76 24 C 102 32, 128 10, 152 16 C 166 20, 174 10, 180 12 L 180 56 L 0 56 Z'
                        : 'M 0 50 C 26 42, 46 22, 74 30 C 100 38, 124 14, 150 22 C 166 26, 174 14, 180 15 L 180 56 L 0 56 Z'
                    }
                    fill="url(#sol-dash-purple)"
                    style={{ transition: 'd 900ms ease-in-out' }}
                  />
                  <path
                    d={
                      activeChartBoost
                        ? 'M 0 48 C 28 36, 48 16, 76 24 C 102 32, 128 10, 152 16 C 166 20, 174 10, 180 12'
                        : 'M 0 50 C 26 42, 46 22, 74 30 C 100 38, 124 14, 150 22 C 166 26, 174 14, 180 15'
                    }
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="2"
                  />
                  <path
                    d="M 0 53 C 30 46, 58 34, 92 38 C 122 42, 148 24, 180 28 L 180 56 L 0 56 Z"
                    fill="url(#sol-dash-blue)"
                  />
                  <path
                    d="M 0 53 C 30 46, 58 34, 92 38 C 122 42, 148 24, 180 28"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Restrained Ambient ARVICA Particles (only on smart lab side) */}
      {animate && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <Sparkles
            className="anim-pulse-soft absolute right-[24%] top-[16%] h-3.5 w-3.5 text-violet-200/80"
          />
          <span
            className="anim-float absolute left-[52%] top-[18%] h-1.5 w-1.5 rounded-full bg-cyan-200/80 shadow-[0_0_8px_#67E8F9]"
            style={{ ['--float-dur' as string]: '6.2s', ['--float-amp' as string]: '-6px' } as React.CSSProperties}
          />
          <span
            className="anim-float absolute right-[18%] bottom-[26%] h-2 w-2 rounded-full bg-violet-300/75 shadow-[0_0_10px_#C4B5FD]"
            style={{ ['--float-dur' as string]: '7.1s', ['--float-amp' as string]: '-5px' } as React.CSSProperties}
          />
        </div>
      )}
    </div>
  );
};
