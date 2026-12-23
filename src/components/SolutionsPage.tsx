import { solutionMapImageSizes, solutionIslandSizes } from '../config/routeHeroImages';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { EnergySectionDivider } from './EnergySectionDivider';
import { isSolutionBridgeActive, SOLUTION_MAP_BRIDGES } from './solutions/solutionMapBridges';
import { ArrowLeft, ArrowUpLeft, Check, Send, X } from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import {
  INDUSTRY_SOLUTIONS,
  INDUSTRY_TABS,
  type BenefitIconKey,
  type IndustryId,
} from '../config/solutionsConfig';
import {
  SOLUTIONS_BENEFITS_COPY,
  SOLUTIONS_CTA,
  SOLUTIONS_EXPLORER_COPY,
  SOLUTIONS_INDUSTRY_EXTRA,
  SOLUTIONS_PAGE_HERO,
  SOLUTIONS_PRINCIPLES,
  SOLUTIONS_STEPS,
} from '../config/solutionsPageContent';
import islandLab1100 from '../assets/solutions/islands/island-lab-1100.webp';
import islandLab420 from '../assets/solutions/islands/island-lab-420.webp';
import islandHospital1100 from '../assets/solutions/islands/island-hospital-1100.webp';
import islandHospital420 from '../assets/solutions/islands/island-hospital-420.webp';
import islandClinic1100 from '../assets/solutions/islands/island-clinic-1100.webp';
import islandClinic420 from '../assets/solutions/islands/island-clinic-420.webp';
import islandNetwork1100 from '../assets/solutions/islands/island-network-1100.webp';
import islandNetwork420 from '../assets/solutions/islands/island-network-420.webp';
import cloudWide from '../assets/solutions/islands/cloud-wide-983.webp';
import cloudBroad from '../assets/solutions/islands/cloud-broad-926.webp';
import cloudCompact from '../assets/solutions/islands/cloud-compact-636.webp';
import iconDna from '../assets/solutions/islands/icon-dna-160.webp';
import iconLayers from '../assets/solutions/islands/icon-layers-160.webp';
import iconReview from '../assets/solutions/islands/icon-review-160.webp';
import iconCare from '../assets/solutions/islands/icon-care-160.webp';
import iconClock from '../assets/solutions/islands/icon-clock-160.webp';
import iconShield from '../assets/solutions/islands/icon-shield-160.webp';
import iconGrowth from '../assets/solutions/islands/icon-growth-160.webp';
import './SolutionsPage.css';

interface SolutionsPageProps {
  theme: ThemeMode;
  isStatic: boolean;
  onRequestDemo: () => void;
}

interface IslandArt {
  large: string;
  largeWidth: number;
  small: string;
  width: number;
  height: number;
}

const ISLAND_ART: Record<IndustryId, IslandArt> = {
  'diagnostic-labs': { large: islandLab1100, largeWidth: 1100, small: islandLab420, width: 1100, height: 974 },
  hospitals: { large: islandHospital1100, largeWidth: 1100, small: islandHospital420, width: 1100, height: 1164 },
  clinics: { large: islandClinic1100, largeWidth: 1100, small: islandClinic420, width: 1100, height: 917 },
  'lab-networks': { large: islandNetwork1100, largeWidth: 1100, small: islandNetwork420, width: 1100, height: 856 },
};

/** Island positions on the hero map (percent of the 1000 × 800 map box) and the light bridges between them. */
const MAP_SLOTS: Record<IndustryId, { left: number; top: number; width: number }> = {
  'diagnostic-labs': { left: 3, top: 6, width: 36 },
  hospitals: { left: 60, top: 0, width: 27 },
  clinics: { left: 8, top: 52, width: 32 },
  'lab-networks': { left: 55, top: 50, width: 38 },
};

const EXPLORER_IMAGE_SIZES = solutionIslandSizes(500, '(max-width: 1023px) min(80vw, 420px), 500px');
const islandSrcSet = (art: IslandArt) => `${art.small} 420w, ${art.large} ${art.largeWidth}w`;

const BENEFIT_ICONS: Record<BenefitIconKey, string> = {
  layers: iconLayers,
  users: iconCare,
  clock: iconClock,
  chart: iconGrowth,
};

const STEP_ICONS = { dna: iconDna, layers: iconLayers, review: iconReview };

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function useRevealOnScroll(rootRef: React.RefObject<HTMLElement | null>, isStatic: boolean) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-sol-reveal]'));
    if (isStatic || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [rootRef, isStatic]);
}

export const SolutionsPage: React.FC<SolutionsPageProps> = ({ theme, isStatic, onRequestDemo }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const explorerRef = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState<IndustryId>('diagnostic-labs');
  const [visitedIslands, setVisitedIslands] = useState<IndustryId[]>(['diagnostic-labs']);
  const [pendingIsland, setPendingIsland] = useState<IndustryId | null>(null);
  const [islandError, setIslandError] = useState(false);
  const islandCache = useRef(new Map<string, Promise<HTMLImageElement>>());
  const latestSelection = useRef(0);
  useEffect(() => () => { latestSelection.current += 1; }, []);
  const [view, setView] = useState<'today' | 'arvica'>('arvica');
  useRevealOnScroll(rootRef, isStatic);

  const extra = SOLUTIONS_INDUSTRY_EXTRA[active];

  const loadIsland = useCallback((id: IndustryId) => {
    const key = `${id}:${window.innerWidth}:${window.innerHeight}:${window.devicePixelRatio}`;
    const previous = islandCache.current.get(key);
    if (previous) return previous;
    const art = ISLAND_ART[id];
    const image = new Image();
    image.decoding = 'async';
    image.sizes = EXPLORER_IMAGE_SIZES;
    image.srcset = islandSrcSet(art);
    image.src = art.large;
    const promise = image.decode().then(() => image);
    if (islandCache.current.size >= 8) islandCache.current.clear();
    islandCache.current.set(key, promise);
    void promise.catch(() => islandCache.current.delete(key));
    return promise;
  }, []);

  const warmIsland = useCallback((id: IndustryId) => {
    if (id === active) return;
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (connection?.saveData || connection?.effectiveType?.includes('2g')) return;
    void loadIsland(id).catch(() => undefined);
  }, [active, loadIsland]);

  const openIndustry = useCallback(async (id: IndustryId, scroll: boolean) => {
    const version = ++latestSelection.current;
    setIslandError(false);
    if (scroll && explorerRef.current) {
      explorerRef.current.scrollIntoView({ behavior: isStatic || prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
    if (id === active) {
      setPendingIsland(null);
      return;
    }
    setPendingIsland(id);
    try {
      await loadIsland(id);
      if (latestSelection.current !== version) return;
      // Mount the already-decoded next image in the existing grid cell.
      // The previous image stays visible until the crossfade starts.
      if (!visitedIslands.includes(id)) {
        setVisitedIslands(previous => previous.includes(id) ? previous : [...previous, id]);
        if (!isStatic && !prefersReducedMotion()) {
          await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        }
      }
      if (latestSelection.current === version) setActive(id);
    } catch {
      if (latestSelection.current === version) setIslandError(true);
    } finally {
      if (latestSelection.current === version) setPendingIsland(null);
    }
  }, [active, isStatic, loadIsland, visitedIslands]);

  const onTabKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const ids = INDUSTRY_TABS.map((tab) => tab.id);
    const focused = (event.target as HTMLElement).closest<HTMLButtonElement>('[role=tab]')?.id.replace('sol-tab-', '') as IndustryId | undefined;
    const index = ids.indexOf(focused || active);
    // RTL: ArrowLeft moves forward, ArrowRight moves back
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const step = event.key === 'ArrowLeft' ? 1 : -1;
      const next = ids[(index + step + ids.length) % ids.length];
      void openIndustry(next, false);
      document.getElementById(`sol-tab-${next}`)?.focus();
    }
  };

  return (
    <main
      ref={rootRef}
      className={`sol-sky ${theme === 'dark' ? 'sol-sky--dark' : ''} ${isStatic ? 'sol-sky--static' : ''}`}
      dir="rtl"
    >
      <div className="sol-sky__clouds" aria-hidden="true">
        <img className="sol-cloud sol-cloud--a" src={cloudCompact} alt="" width={636} height={415} decoding="async" />
        <img className="sol-cloud sol-cloud--b" src={cloudCompact} alt="" width={636} height={415} decoding="async" />
        <img className="sol-cloud sol-cloud--c" src={cloudWide} alt="" width={983} height={449} decoding="async" />
        <img className="sol-cloud sol-cloud--d" src={cloudBroad} alt="" width={926} height={491} decoding="async" />
        <img className="sol-cloud sol-cloud--e" src={cloudBroad} alt="" width={926} height={491} decoding="async" loading="lazy" />
      </div>

      {/* 1 · Hero — four islands joined by light bridges */}
      <section className="sol-hero" aria-labelledby="solutions-title">
        <div className="sol-hero__copy sol-reveal" data-sol-reveal>
          <p className="sol-kicker"><span aria-hidden="true" />{SOLUTIONS_PAGE_HERO.kicker}</p>
          <h1 id="solutions-title" className="signature-heading">
            <span className="signature-heading-lead signature-phrase">{SOLUTIONS_PAGE_HERO.title}</span>
            <span className="signature-accent-line signature-phrase">
              <span className="signature-underline"><span className="signature-aurora" data-aurora-text>{SOLUTIONS_PAGE_HERO.titleAccent}</span></span>
            </span>
          </h1>
          <p className="sol-lede">{SOLUTIONS_PAGE_HERO.lede}</p>
          <div className="sol-actions">
            <button type="button" className="sol-button" onClick={() => openIndustry(active, true)}>
              <span>{SOLUTIONS_PAGE_HERO.primaryCta}</span>
              <ArrowLeft aria-hidden="true" size={18} />
            </button>
            <button type="button" className="sol-link" onClick={onRequestDemo}>
              {SOLUTIONS_PAGE_HERO.secondaryCta} <ArrowUpLeft aria-hidden="true" size={17} />
            </button>
          </div>
        </div>

        <div className="sol-map sol-reveal sol-reveal--zoom" data-sol-reveal>
          <svg className="sol-map__bridges" viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="sol-bridge" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#9ff3e4" />
                <stop offset="0.5" stopColor="#c8b8ff" />
                <stop offset="1" stopColor="#9ff3e4" />
              </linearGradient>
              <filter id="sol-bridge-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>
            {SOLUTION_MAP_BRIDGES.map((bridge) => (
              <g
                key={bridge.id}
                data-bridge={bridge.id}
                className={`sol-map__link ${isSolutionBridgeActive(bridge, active) ? 'is-active' : ''}`}
              >
                <path d={bridge.path} className="sol-map__bridge-glow" filter="url(#sol-bridge-glow)" />
                <path d={bridge.path} className="sol-map__bridge" stroke="url(#sol-bridge)" />
                <path d={bridge.path} className="sol-map__bridge-flow" />
              </g>
            ))}
          </svg>

          {INDUSTRY_TABS.map((tab, i) => {
            const slot = MAP_SLOTS[tab.id];
            const island = ISLAND_ART[tab.id];
            const isActive = tab.id === active;
            return (
              <button
                key={tab.id}
                type="button"
                className={`sol-island ${isActive ? 'is-active' : ''}`}
                style={
                  {
                    left: `${slot.left}%`,
                    top: `${slot.top}%`,
                    width: `${slot.width}%`,
                    '--sol-bob-delay': `${i * -1.3}s`,
                  } as React.CSSProperties
                }
                aria-pressed={isActive}
                aria-label={`${tab.label}؛ نمایش راهکار`}
                onPointerEnter={() => warmIsland(tab.id)}
                onPointerDown={() => warmIsland(tab.id)}
                onFocus={() => warmIsland(tab.id)}
                onClick={() => openIndustry(tab.id, true)}
              >
                <img
                  src={island.small}
                  srcSet={`${island.small} 420w, ${island.large} ${island.largeWidth}w`}
                  sizes={solutionMapImageSizes(slot.width)}
                  width={island.width}
                  height={island.height}
                  fetchPriority={tab.id === 'diagnostic-labs' ? 'high' : 'auto'}
                  alt=""
                />
                <span className="sol-island__label">{SOLUTIONS_INDUSTRY_EXTRA[tab.id].islandLabel}</span>
              </button>
            );
          })}
          <p className="sol-map__hint">{SOLUTIONS_PAGE_HERO.mapHint}</p>
        </div>
      </section>

      {/* 2 · Explorer — the selected island in detail */}
      <EnergySectionDivider isStatic={isStatic} />
      <section ref={explorerRef} className="sol-explorer" aria-labelledby="explorer-title">
        <header className="sol-section-head sol-reveal" data-sol-reveal>
          <p className="sol-kicker"><span aria-hidden="true" />{SOLUTIONS_EXPLORER_COPY.kicker}</p>
          <h2 id="explorer-title">{SOLUTIONS_EXPLORER_COPY.title}</h2>
        </header>

        <div className="sol-tabs sol-reveal" data-sol-reveal role="tablist" aria-label="نوع مرکز" onKeyDown={onTabKey}>
          {INDUSTRY_TABS.map((tab) => {
            const isActive = tab.id === active;
            return (
              <button
                key={tab.id}
                id={`sol-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="sol-panel"
                tabIndex={isActive ? 0 : -1}
                className={`sol-tab ${isActive ? 'is-active' : ''}`}
                aria-busy={pendingIsland === tab.id || undefined}
                onPointerEnter={() => warmIsland(tab.id)}
                onPointerDown={() => warmIsland(tab.id)}
                onFocus={() => warmIsland(tab.id)}
                onClick={() => openIndustry(tab.id, false)}
              >
                <img src={ISLAND_ART[tab.id].small} alt="" width={84} height={74} loading="lazy" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="sr-only" role="status">{islandError ? 'تصویر راهکار بارگیری نشد؛ دوباره تلاش کنید.' : pendingIsland ? 'در حال آماده‌سازی راهکار انتخابی' : ''}</span>
        <div
          id="sol-panel"
          role="tabpanel"
          aria-labelledby={`sol-tab-${active}`}
          className="sol-explorer__body sol-reveal"
          data-sol-reveal
        >
          {/* The tallest artwork's reserved cell keeps the same layout while
              only the initially active / visited images occupy it. */}
          <figure className="sol-explorer__art sol-crossfade-stack">
            <span className="sol-explorer__art-reserve" aria-hidden="true" />
            {INDUSTRY_TABS.filter(tab => visitedIslands.includes(tab.id)).map((tab) => {
              const art = ISLAND_ART[tab.id];
              const isActive = tab.id === active;
              return (
                <img
                  key={tab.id}
                  className={`sol-crossfade-layer ${isActive ? 'is-active' : ''}`}
                  src={art.large}
                  srcSet={islandSrcSet(art)}
                  sizes={EXPLORER_IMAGE_SIZES}
                  width={art.width}
                  height={art.height}
                  alt={isActive ? `جزیره ${SOLUTIONS_INDUSTRY_EXTRA[tab.id].islandLabel}` : ''}
                  aria-hidden={!isActive}
                  loading="lazy"
                  decoding="async"
                />
              );
            })}
          </figure>

          <div className="sol-panel">
            <div className="sol-crossfade-stack">
              {INDUSTRY_TABS.map((tab) => (
                <div
                  key={tab.id}
                  className={`sol-crossfade-layer ${tab.id === active ? 'is-active' : ''}`}
                  aria-hidden={tab.id !== active}
                >
                  <h3>{INDUSTRY_SOLUTIONS[tab.id].label}</h3>
                  <p className="sol-panel__intro">{SOLUTIONS_INDUSTRY_EXTRA[tab.id].intro}</p>
                </div>
              ))}
            </div>

            <div className="sol-switch" role="group" aria-label="مقایسه وضعیت">
              <button
                type="button"
                aria-pressed={view === 'today'}
                className={view === 'today' ? 'is-on' : ''}
                onClick={() => setView('today')}
              >
                {SOLUTIONS_EXPLORER_COPY.todayLabel}
              </button>
              <button
                type="button"
                aria-pressed={view === 'arvica'}
                className={view === 'arvica' ? 'is-on' : ''}
                onClick={() => setView('arvica')}
              >
                {SOLUTIONS_EXPLORER_COPY.arvicaLabel}
              </button>
              <span className={`sol-switch__thumb ${view === 'today' ? 'is-today' : ''}`} aria-hidden="true" />
            </div>

            <div className="sol-crossfade-stack">
              {INDUSTRY_TABS.flatMap((tab) =>
                (['today', 'arvica'] as const).map((mode) => {
                  const solution = INDUSTRY_SOLUTIONS[tab.id];
                  const isToday = mode === 'today';
                  const isActive = tab.id === active && mode === view;
                  const items = isToday ? solution.beforeItems : solution.afterItems;
                  return (
                    <div
                      key={`${tab.id}-${mode}`}
                      className={`sol-crossfade-layer ${isActive ? 'is-active' : ''}`}
                      aria-hidden={!isActive}
                    >
                      <p className="sol-panel__list-title">{isToday ? solution.beforeTitle : solution.afterTitle}</p>
                      <ul className={`sol-list ${isToday ? 'sol-list--today' : ''}`}>
                        {items.map((item) => (
                          <li key={item}>
                            <span className="sol-list__mark" aria-hidden="true">
                              {isToday ? <X size={13} strokeWidth={3} /> : <Check size={13} strokeWidth={3} />}
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })
              )}
            </div>

            <div className="sol-crossfade-stack">
              {INDUSTRY_TABS.map((tab) => (
                <div
                  key={tab.id}
                  className={`sol-panel__meta sol-crossfade-layer ${tab.id === active ? 'is-active' : ''}`}
                  aria-hidden={tab.id !== active}
                >
                  <div>
                    <p>{SOLUTIONS_EXPLORER_COPY.modulesLabel}</p>
                    <ul className="sol-chips">
                      {INDUSTRY_SOLUTIONS[tab.id].dashboardModules.map((module) => (
                        <li key={module}>{module}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p>{SOLUTIONS_EXPLORER_COPY.agentsLabel}</p>
                    <ul className="sol-chips sol-chips--agents">
                      {SOLUTIONS_INDUSTRY_EXTRA[tab.id].agentRoles.map((role) => (
                        <li key={role}>{role}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
            <p className="sol-panel__note">{SOLUTIONS_EXPLORER_COPY.note}</p>
          </div>
        </div>
      </section>

      {/* 3 · Three steps joined by a light bridge */}
      <EnergySectionDivider isStatic={isStatic} />
      <section className="sol-steps" aria-labelledby="steps-title">
        <header className="sol-section-head sol-reveal" data-sol-reveal>
          <p className="sol-kicker"><span aria-hidden="true" />{SOLUTIONS_STEPS.kicker}</p>
          <h2 id="steps-title">{SOLUTIONS_STEPS.title}</h2>
        </header>
        <div className="sol-steps__track">
          <svg className="sol-steps__bridge" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 960 40 C 760 40 700 150 500 150 S 240 260 40 260" />
          </svg>
          <ol className="sol-steps__list">
            {SOLUTIONS_STEPS.steps.map((step, i) => (
              <li
                key={step.id}
                className="sol-step sol-reveal"
                data-sol-reveal
                style={{ '--sol-reveal-delay': `${i * 140}ms` } as React.CSSProperties}
              >
                <img src={STEP_ICONS[step.icon]} alt="" width={160} height={160} loading="lazy" />
                <div>
                  <span className="sol-step__num">گام {['۱', '۲', '۳'][i]}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <ul className="sol-principles sol-reveal" data-sol-reveal>
          <li className="sol-principles__icon" aria-hidden="true">
            <img src={iconShield} alt="" width={160} height={187} loading="lazy" />
          </li>
          {SOLUTIONS_PRINCIPLES.map((p) => (
            <li key={p.id}>
              <b>{p.title}</b>
              <span>{p.text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 4 · Benefits for the selected center */}
      <EnergySectionDivider isStatic={isStatic} />
      <section className="sol-benefits" aria-labelledby="benefits-title">
        <header className="sol-section-head sol-reveal" data-sol-reveal>
          <p className="sol-kicker"><span aria-hidden="true" />{SOLUTIONS_BENEFITS_COPY.kicker}</p>
          <h2 id="benefits-title">
            {SOLUTIONS_BENEFITS_COPY.titlePrefix} <span>{extra.islandLabel}</span>
          </h2>
        </header>
        <div className="sol-crossfade-stack">
          {INDUSTRY_TABS.map((tab) => (
            <ul
              key={tab.id}
              className={`sol-benefits__grid sol-crossfade-layer ${tab.id === active ? 'is-active' : ''}`}
              aria-hidden={tab.id !== active}
            >
              {INDUSTRY_SOLUTIONS[tab.id].benefits.map((benefit) => (
                <li key={benefit.id} className="sol-benefit">
                  <img src={BENEFIT_ICONS[benefit.icon]} alt="" width={160} height={160} loading="lazy" />
                  <div>
                    <span>{benefit.kicker}</span>
                    <b>{benefit.title}</b>
                  </div>
                </li>
              ))}
            </ul>
          ))}
        </div>
        <p className="sol-benefits__note">{SOLUTIONS_BENEFITS_COPY.note}</p>
      </section>

      {/* 5 · Cloud bank call to action */}
      <EnergySectionDivider isStatic={isStatic} />
      <section className="sol-cta sol-reveal" data-sol-reveal aria-labelledby="sol-cta-title">
        <div className="sol-cta__clouds" aria-hidden="true">
          <img src={cloudWide} alt="" width={983} height={449} decoding="async" loading="lazy" />
          <img src={cloudBroad} alt="" width={926} height={491} decoding="async" loading="lazy" />
          <img src={cloudCompact} alt="" width={636} height={415} decoding="async" loading="lazy" />
          <img src={cloudBroad} alt="" width={926} height={491} decoding="async" loading="lazy" />
        </div>
        <div className="sol-cta__card">
          <h2 id="sol-cta-title">{SOLUTIONS_CTA.title}</h2>
          <p>{SOLUTIONS_CTA.text}</p>
          <div className="sol-actions">
            <button type="button" className="sol-button" onClick={onRequestDemo}>
              <span>{SOLUTIONS_CTA.primary}</span>
              <Send aria-hidden="true" size={17} />
            </button>
            <a className="sol-link" href="/contact/?subject=consultation">
              {SOLUTIONS_CTA.secondary} <ArrowUpLeft aria-hidden="true" size={17} />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};
