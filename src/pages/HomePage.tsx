import { useRef, type CSSProperties, type ReactNode } from 'react';
import './HomePage.css';
import { prefersNoMotion } from '../hooks/useRouteScroll';
import { EnergySectionDivider } from '../components/EnergySectionDivider';

import { HeroContent, ScrollIndicator } from '../components/HeroContent';
import { HeroCluster3D } from '../components/hero3d/HeroCluster3D';
import { ProductEcosystemSection } from '../components/ecosystem/ProductEcosystemSection';
import { SolutionsTransformationSection } from '../components/solutions/SolutionsTransformationSection';
import { CharacterTeamSection } from '../components/CharacterTeamSection';
import { FAQSection } from '../components/faq/FAQSection';
import type { EcosystemProductId } from '../config/ecosystemConfig';
import type { FaqItemId } from '../config/faqConfig';
import { REFERENCE_HEIGHT, REFERENCE_WIDTH, type ThemeMode } from '../config/heroConfig';
import type { computeArtboardScale } from '../config/heroLayout';

const STATIC_HERO_PARALLAX = { nx: 0, ny: 0 };

export interface HomePageProps {
  theme: ThemeMode;
  isStatic: boolean;
  /** Artboard mode and scale from computeArtboardScale(). */
  mode: ReturnType<typeof computeArtboardScale>['mode'];
  scale: number;
  viewport: { w: number; h: number };
  /** The shared Navbar element; on desktop it is anchored inside the hero. */
  navbar: ReactNode;
  initialSplitPct: number;
  initialFaqId: FaqItemId | null;
  onOpenDemo: () => void;
  onOpenConsultation: () => void;
  onExploreProduct: (productId: EcosystemProductId) => void;
}

/** Home route ("/"): hero, product ecosystem, solutions, character team and FAQ. */
export function HomePage({
  theme,
  isStatic,
  mode,
  scale,
  viewport,
  navbar: sharedNavbar,
  initialSplitPct,
  initialFaqId,
  onOpenDemo,
  onOpenConsultation: openFreeConsultation,
  onExploreProduct: handleExploreProduct,
}: HomePageProps) {
  const heroRef = useRef<HTMLElement | null>(null);

  const scrollToSection = (sectionId: string) => {
    const elementId = sectionId === 'products' ? 'ecosystem' : sectionId;
    document.getElementById(elementId)?.scrollIntoView({ behavior: prefersNoMotion(isStatic) ? 'instant' : 'smooth' });
  };

  // Mobile/Tablet cluster scale (crops cleanly around x:88..892, y:218..738 of the 1672x941 space)
  const mobileClusterWidth = Math.min(viewport.w - 24, 620);
  const mobileClusterScale = mobileClusterWidth / 820;

  return (
    <>
      {/* HERO VIEWPORT SECTION */}
      <section
        ref={heroRef}
        aria-label="معرفی پلتفرم آزمایشگاه هوشمند سلامت هوشمند آرویکا"
        className={`home-hero relative w-full overflow-hidden ${mode === 'desktop' ? 'home-hero--desktop' : ''}`}
        style={{
          '--hero-artboard-scale': scale,
          minHeight: mode === 'desktop' ? `${Math.round(REFERENCE_HEIGHT * scale)}px` : '100svh',
          height: mode === 'desktop' ? `${Math.round(REFERENCE_HEIGHT * scale)}px` : 'auto',
        } as CSSProperties}
      >
        {mode === 'desktop' ? (
          /* DESKTOP & LAPTOP: Scaled 1672x941 Reference Artboard */
          <>
            {/* Keep desktop navigation anchored to the hero viewport, outside the vertically centered artboard. */}
            <div
              key="desktop-nav" className="home-hero-navbar absolute left-1/2 top-6 z-50"
              style={{
                width: `min(calc(100% - 48px), ${Math.round((REFERENCE_WIDTH - 342) * scale)}px)`,
                height: '72px',
                transform: 'translateX(-50%)',
                transformOrigin: 'top center',
              }}
            >
              {sharedNavbar}
            </div>

            <div className="relative z-10 flex h-full w-full items-center justify-center">
              <div
                className="relative shrink-0"
                style={{
                  width: `${REFERENCE_WIDTH}px`,
                  height: `${REFERENCE_HEIGHT}px`,
                  transform: scale === 1 ? undefined : `scale(${scale})`,
                  transformOrigin: 'center center',
                }}
              >

              {/* Left 3D Modular Illustration Stage */}
              <div className="home-hero-depth absolute inset-0">
                <HeroCluster3D
                  theme={theme}
                  parallax={STATIC_HERO_PARALLAX}
                  renderScale={scale}
                  isStatic={true}
                />
              </div>

              {/* Right Persian RTL Hero Content (x=1004, y=274, w=494) */}
              <div
                className="absolute"
                style={{ left: '1004px', top: '274px', width: '494px', zIndex: 35 }}
              >
                <HeroContent
                  theme={theme}
                  onOpenDemo={onOpenDemo}
                  onOpenConsultation={openFreeConsultation}
                />
              </div>

              {/* Centered Scroll Indicator */}
              <div
                className="absolute"
                style={{ left: '50%', top: '829px', zIndex: 35, transform: 'translateX(-50%)' }}
              >
                <ScrollIndicator
                  theme={theme}
                  onClick={() => scrollToSection('products')}
                  isStatic={isStatic}
                />
              </div>
              </div>
            </div>
          </>
        ) : (
          /* TABLET & MOBILE RESPONSIVE LAYOUT */
          <div key="mobile-flow" className="home-hero-mobile-flow relative z-10 mx-auto flex w-full max-w-[960px] flex-col px-4 pt-4 pb-12 sm:px-6 sm:pt-6">
            <div className="h-[62px] sm:h-[68px] w-full">
              {sharedNavbar}
            </div>

            <div className="home-hero-mobile-content mt-8 sm:mt-10 flex flex-col items-center gap-6">
              <div className="w-full max-w-[540px]">
                <HeroContent
                  theme={theme}
                  onOpenDemo={onOpenDemo}
                  onOpenConsultation={openFreeConsultation}
                  compact
                />
              </div>

              {/* Scaled 3D Cluster Stage for Tablet & Mobile */}
              <div
                className="relative mx-auto overflow-visible"
                style={{
                  width: `${mobileClusterWidth}px`,
                  height: `${Math.round(525 * mobileClusterScale)}px`,
                }}
              >
                <div
                  className="home-hero-depth absolute top-0 left-0 origin-top-left"
                  style={{
                    width: `${REFERENCE_WIDTH}px`,
                    height: `${REFERENCE_HEIGHT}px`,
                    transform: `translate(${-Math.round(86 * mobileClusterScale)}px, ${-Math.round(220 * mobileClusterScale)}px) scale(${mobileClusterScale})`,
                  }}
                >
                  <HeroCluster3D
                    theme={theme}
                    parallax={STATIC_HERO_PARALLAX}
                    renderScale={mobileClusterScale}
                    isStatic={true}
                  />
                </div>
              </div>

              <div className="mt-2">
                <ScrollIndicator
                  theme={theme}
                  onClick={() => scrollToSection('products')}
                  isStatic={isStatic}
                />
              </div>
            </div>
          </div>
        )}

      </section>

      {/* PRODUCT ECOSYSTEM SHOWCASE SECTION (Directly after Hero) */}
      <EnergySectionDivider spacing="home" isStatic={isStatic} />
      <ProductEcosystemSection
        theme={theme}
        isStatic={isStatic}
        onExploreProduct={handleExploreProduct}
      />

      {/* SOLUTIONS TRANSFORMATION SECTION (Directly after Products Showcase) */}
      <EnergySectionDivider spacing="home" isStatic={isStatic} />
      <SolutionsTransformationSection
        theme={theme}
        isStatic={isStatic}
        initialSplitPct={initialSplitPct}
      />

      <EnergySectionDivider spacing="home" isStatic={isStatic} />
      <CharacterTeamSection
        theme={theme}
        isStatic={isStatic}
        onRequestDemo={onOpenDemo}
        onFreeAdvice={openFreeConsultation}
      />

      {/* INTERACTIVE FAQ SECTION (Directly after the character scene) */}
      <EnergySectionDivider spacing="home" isStatic={isStatic} />
      <FAQSection
        theme={theme}
        isStatic={isStatic}
        initialFaqId={initialFaqId}
        onRequestDemo={onOpenDemo}
        onFreeAdvice={openFreeConsultation}
      />
    </>
  );
}
