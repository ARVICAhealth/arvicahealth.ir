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
  const [hasEntered, setHasEntered] = useState(isStatic);
  const [hoveredCard, setHoveredCard] = useState<EcosystemProductId | null>(null);
  const [viewportW, setViewportW] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  useEffect(() => {
    const onResize = () => setViewportW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Pause continuous animations outside viewport & trigger one-time entrance
  useEffect(() => {
    if (isStatic) {
      setIsInView(true);
      setHasEntered(true);
      return;
    }
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      setHasEntered(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasEntered(true);
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [isStatic]);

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
          <SectionHeader theme={theme} isVisible={hasEntered} isStatic={isStatic} />

          <div className="mt-6 grid grid-cols-[minmax(0,1fr)_96px_minmax(0,1fr)] items-center gap-4">
            <div className="relative z-20 min-w-0" style={{ height: 'clamp(400px, 31vw, 440px)' }}>
              <ProductCard
                content={AI_AGENTS_CONTENT}
                theme={theme}
                isStatic={isStatic}
                isVisible={hasEntered}
                staggerIndex={0}
                onExplore={onExploreProduct}
                onHoverChange={(h) => setHoveredCard(h ? 'ai-agents' : null)}
                renderScene={(p) => (
                  <AgentIllustrationScene
                    theme={theme}
                    parallax={p}
                    isStatic={isStatic}
                    isInView={isInView}
                    isPaused={pauseCardMotion}
                  />
                )}
              />
            </div>

            <div className="relative z-30 flex items-center justify-center">
              <EcosystemConnector
                theme={theme}
                isStatic={isStatic}
                isInView={hasEntered}
                isHovered={hoveredCard !== null}
                orientation="horizontal"
              />
            </div>

            <div className="relative z-20 min-w-0" style={{ height: 'clamp(400px, 31vw, 440px)' }}>
              <ProductCard
                content={LAB_PLATFORM_CONTENT}
                theme={theme}
                isStatic={isStatic}
                isVisible={hasEntered}
                staggerIndex={1}
                onExplore={onExploreProduct}
                onHoverChange={(h) => setHoveredCard(h ? 'arvica-lab' : null)}
                renderScene={() => <DashboardIllustrationScene theme={theme} />}
              />
            </div>
          </div>
        </div>
      ) : (
        /* MOBILE & PORTRAIT TABLET: Vertical Stack (Lab Platform first -> Vertical Connector -> AI Agents) */
        <div className="relative z-10 mx-auto flex w-full max-w-[680px] flex-col items-center px-4 py-10 sm:px-6">
          <SectionHeader theme={theme} isVisible={hasEntered} isStatic={isStatic} />

          <div className="mt-7 flex w-full flex-col items-center">
            <div className="w-full">
              <ProductCard
                content={LAB_PLATFORM_CONTENT}
                theme={theme}
                isStatic={isStatic}
                isVisible={hasEntered}
                staggerIndex={0}
                onExplore={onExploreProduct}
                onHoverChange={(h) => setHoveredCard(h ? 'arvica-lab' : null)}
                renderScene={() => <DashboardIllustrationScene theme={theme} />}
              />
            </div>

            <EcosystemConnector
              theme={theme}
              isStatic={isStatic}
              isInView={hasEntered}
              isHovered={hoveredCard !== null}
              orientation="vertical"
            />

            <div className="w-full">
              <ProductCard
                content={AI_AGENTS_CONTENT}
                theme={theme}
                isStatic={isStatic}
                isVisible={hasEntered}
                staggerIndex={1}
                onExplore={onExploreProduct}
                onHoverChange={(h) => setHoveredCard(h ? 'ai-agents' : null)}
                renderScene={(p) => (
                  <AgentIllustrationScene
                    theme={theme}
                    parallax={p}
                    isStatic={isStatic}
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
