import React, { useEffect, useRef, useState } from 'react';
import {
  AI_AGENTS_CONTENT,
  LAB_PLATFORM_CONTENT,
  type EcosystemProductId,
} from '../../config/ecosystemConfig';
import type { ThemeMode } from '../../config/heroConfig';
import { RESPONSIVE_LAYOUT_BREAKPOINTS } from '../../config/layout';
import { AgentIllustrationScene } from './AgentIllustrationScene';
import { DashboardIllustrationScene } from './DashboardIllustrationScene';
import { EcosystemConnector } from './EcosystemConnector';
import { ProductCard } from './ProductCard';
import { SectionHeader } from './SectionHeader';
import './ProductEcosystem.css';

interface ProductEcosystemSectionProps {
  theme: ThemeMode;
  isStatic: boolean;
  onExploreProduct: (productId: EcosystemProductId) => void;
}

export const ProductEcosystemSection: React.FC<ProductEcosystemSectionProps> = ({
  theme,
  isStatic,
  onExploreProduct,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isInView, setIsInView] = useState(isStatic);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const effectiveStatic = isStatic || prefersReducedMotion;
  const [hoveredCard, setHoveredCard] = useState<EcosystemProductId | null>(null);
  const [viewportW, setViewportW] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  useEffect(() => {
    const onResize = () => setViewportW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  // Visibility only controls decorative motion, never whether content is painted.
  useEffect(() => {
    if (isStatic) {
      setIsInView(true);
      return;
    }
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [isStatic]);

  // Cards are visible by default. Animate once as each card enters rather
  // than concealing artwork while the observer or assets load.
  useEffect(() => {
    if (effectiveStatic || typeof IntersectionObserver === 'undefined') return;
    const root = sectionRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-arrived', '');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    root.querySelectorAll('.ecosystem-product-card').forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [effectiveStatic, viewportW >= RESPONSIVE_LAYOUT_BREAKPOINTS.desktop]);

  const isDesktopTwoCol = viewportW >= RESPONSIVE_LAYOUT_BREAKPOINTS.desktop;
  const pauseCardMotion = hoveredCard !== null;

  return (
    <section
      ref={sectionRef}
      id="ecosystem"
      aria-label="محصولات و اکوسیستم هوشمند آرویکا"
      className="relative w-full overflow-hidden"
    >
      {isDesktopTwoCol ? (
        /* Desktop: fluid card widths keep product text at readable sizes. */
        <div className="relative z-10 mx-auto w-full max-w-[1540px] px-5 py-7 xl:px-8">
          <SectionHeader theme={theme} />

          <div className="mt-6 grid grid-cols-[minmax(0,1fr)_96px_minmax(0,1fr)] items-stretch gap-4">
            <div className="relative z-20 flex min-w-0">
              <ProductCard
                content={AI_AGENTS_CONTENT}
                theme={theme}
                isStatic={effectiveStatic}
                onExplore={onExploreProduct}
                onHoverChange={(h) => setHoveredCard(h ? 'ai-agents' : null)}
                renderScene={() => (
                  <AgentIllustrationScene
                    theme={theme}
                    isStatic={effectiveStatic}
                    isInView={isInView}
                    isPaused={pauseCardMotion}
                  />
                )}
              />
            </div>

            <div className="relative z-30 flex items-center justify-center">
              <EcosystemConnector
                theme={theme}
                isStatic={effectiveStatic}
                isInView={isInView}
                isHovered={hoveredCard !== null}
                orientation="horizontal"
              />
            </div>

            <div className="relative z-20 flex min-w-0">
              <ProductCard
                content={LAB_PLATFORM_CONTENT}
                theme={theme}
                isStatic={effectiveStatic}
                onExplore={onExploreProduct}
                onHoverChange={(h) => setHoveredCard(h ? 'arvica-lab' : null)}
                renderScene={() => (
                  <DashboardIllustrationScene
                    theme={theme}
                    isStatic={effectiveStatic}
                    isInView={isInView}
                  />
                )}
              />
            </div>
          </div>
        </div>
      ) : (
        /* MOBILE & PORTRAIT TABLET: Vertical Stack (Lab Platform first -> Vertical Connector -> AI Agents) */
        <div className="ecosystem-stacked-layout relative z-10 mx-auto flex w-full max-w-[680px] flex-col items-center px-4 py-10 sm:px-6">
          <SectionHeader theme={theme} />

          <div className="mt-7 flex w-full flex-col items-center">
            <div className="w-full">
              <ProductCard
                content={LAB_PLATFORM_CONTENT}
                theme={theme}
                isStatic={effectiveStatic}
                onExplore={onExploreProduct}
                onHoverChange={(h) => setHoveredCard(h ? 'arvica-lab' : null)}
                renderScene={() => (
                  <DashboardIllustrationScene
                    theme={theme}
                    isStatic={effectiveStatic}
                    isInView={isInView}
                  />
                )}
              />
            </div>

            <EcosystemConnector
              theme={theme}
              isStatic={effectiveStatic}
              isInView={isInView}
              isHovered={hoveredCard !== null}
              orientation="vertical"
            />

            <div className="w-full">
              <ProductCard
                content={AI_AGENTS_CONTENT}
                theme={theme}
                isStatic={effectiveStatic}
                onExplore={onExploreProduct}
                onHoverChange={(h) => setHoveredCard(h ? 'ai-agents' : null)}
                renderScene={() => (
                  <AgentIllustrationScene
                    theme={theme}
                    isStatic={effectiveStatic}
                    isInView={isInView}
                    isPaused={pauseCardMotion}
                  />
                )}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
