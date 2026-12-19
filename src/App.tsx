import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import landingBackgroundImage from './assets/landing-background.webp';
import landingBackgroundImage4k from './assets/landing-background-4k.webp';
import { DemoModal } from './components/DemoModal';
import { HeroContent, ScrollIndicator } from './components/HeroContent';
import { Navbar } from './components/Navbar';
import { ScientificBackground } from './components/ScientificBackground';
import { HeroCluster3D } from './components/hero3d/HeroCluster3D';
import { ProductDetailModal } from './components/ecosystem/ProductDetailModal';
import { ProductEcosystemSection } from './components/ecosystem/ProductEcosystemSection';
import { SolutionsTransformationSection } from './components/solutions/SolutionsTransformationSection';
import { CharacterTeamSection } from './components/CharacterTeamSection';
import { SiteFooter } from './components/footer/SiteFooter';
import { FAQSection } from './components/faq/FAQSection';
import {
  resolveProductByHash,
  type EcosystemProductId,
} from './config/ecosystemConfig';
import {
  REFERENCE_HEIGHT,
  REFERENCE_WIDTH,
  type ThemeMode,
  type ThemePreference,
} from './config/heroConfig';
import { computeArtboardScale } from './config/heroLayout';
import {
  clampSliderPercent,
  SOLUTIONS_DEFAULT_SPLIT_PCT,
} from './config/solutionsConfig';
import {
  resolveFaqParam,
  type FaqItemId,
} from './config/faqConfig';

const STATIC_HERO_PARALLAX = { nx: 0, ny: 0 };
const MAX_BACKGROUND_WIDTH = 3840;

export default function App() {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        isStatic: false,
        themePreference: 'light' as ThemePreference,
        splitPct: SOLUTIONS_DEFAULT_SPLIT_PCT,
        faqId: resolveFaqParam(null) as FaqItemId | null,
      };
    }
    const params = new URLSearchParams(window.location.search);
    const rawSplit = params.get('split');
    const parsedSplit = rawSplit !== null ? Number(rawSplit) : NaN;
    const requestedTheme = params.get('theme');
    return {
      isStatic: params.get('static') === '1',
      themePreference: (requestedTheme === 'dark' || requestedTheme === 'system' ? requestedTheme : 'light') as ThemePreference,
      splitPct: Number.isFinite(parsedSplit)
        ? clampSliderPercent(parsedSplit)
        : SOLUTIONS_DEFAULT_SPLIT_PCT,
      faqId: resolveFaqParam(params.get('faq')),
    };
  }, []);

  const [themePreference, setThemePreference] = useState<ThemePreference>(initialParams.themePreference);
  const [systemTheme, setSystemTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const theme: ThemeMode = themePreference === 'system' ? systemTheme : themePreference;
  const [isStatic] = useState<boolean>(initialParams.isStatic);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : REFERENCE_WIDTH,
    h: typeof window !== 'undefined' ? window.innerHeight : REFERENCE_HEIGHT,
  });
  const [activeNavId, setActiveNavId] = useState<string>('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<EcosystemProductId | null>(() => {
    if (typeof window === 'undefined') return null;
    return resolveProductByHash(window.location.hash);
  });

  const heroRef = useRef<HTMLElement | null>(null);

  const toggleMenu = useCallback(() => setIsMenuOpen((open) => !open), []);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);
  const toggleTheme = useCallback(() => {
    setThemePreference((preference) => {
      const activeTheme = preference === 'system' ? systemTheme : preference;
      return activeTheme === 'light' ? 'dark' : 'light';
    });
  }, [systemTheme]);
  const selectThemePreference = useCallback((preference: ThemePreference) => {
    setThemePreference(preference);
  }, []);

  useEffect(() => {
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const updateSystemTheme = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    setSystemTheme(colorScheme.matches ? 'dark' : 'light');
    colorScheme.addEventListener('change', updateSystemTheme);
    return () => colorScheme.removeEventListener('change', updateSystemTheme);
  }, []);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Track hash changes for #products/arvica-lab & #products/ai-agents
  useEffect(() => {
    const onHashChange = () => {
      setSelectedProductId(resolveProductByHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleExploreProduct = useCallback((productId: EcosystemProductId) => {
    setSelectedProductId(productId);
    const nextHash = `#products/${productId}`;
    if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
      window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
    }
  }, []);

  const handleCloseProductModal = useCallback(() => {
    setSelectedProductId(null);
    if (typeof window !== 'undefined' && resolveProductByHash(window.location.hash)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  }, []);

  // Track viewport size for responsive artboard scaling & layout switching
  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { scale, mode } = useMemo(
    () => computeArtboardScale(viewport.w, viewport.h),
    [viewport.w, viewport.h]
  );

  const scrollToSection = (navId: string) => {
    setActiveNavId(navId);
    if (navId === 'home') {
      heroRef.current?.scrollIntoView({ behavior: isStatic ? 'auto' : 'smooth' });
      return;
    }
    if (navId === 'products') {
      document.getElementById('ecosystem')?.scrollIntoView({ behavior: isStatic ? 'auto' : 'smooth' });
      return;
    }
    if (navId === 'solutions') {
      document.getElementById('solutions')?.scrollIntoView({ behavior: isStatic ? 'auto' : 'smooth' });
      return;
    }
  };

  const isDark = theme === 'dark';
  const landingBackgroundHeight = Math.min(viewport.w, MAX_BACKGROUND_WIDTH) * (REFERENCE_HEIGHT / REFERENCE_WIDTH);
  const heroAtmosphereHeight = Math.max(viewport.h, landingBackgroundHeight);

  // Mobile/Tablet cluster scale (crops cleanly around x:88..892, y:218..738 of the 1672x941 space)
  const mobileClusterWidth = Math.min(viewport.w - 24, 620);
  const mobileClusterScale = mobileClusterWidth / 820;

  return (
    <div
      id="top"
      className={`relative isolate min-h-screen w-full transition-colors duration-500 ${
        isStatic ? 'is-static' : ''
      } ${isDark ? 'text-white' : 'text-[#110D3C]'}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        style={isDark ? {
          backgroundColor: '#090818',
          backgroundImage:
            `radial-gradient(62% 58% at 14% 8%, rgba(76, 53, 198, 0.42) 0%, transparent 65%),
             radial-gradient(58% 55% at 92% 10%, rgba(109, 40, 217, 0.35) 0%, transparent 62%),
             radial-gradient(55% 50% at 35% 52%, rgba(56, 44, 130, 0.34) 0%, transparent 70%),
             linear-gradient(155deg, #0D0B21 0%, #141033 48%, #090818 100%)`,
          backgroundSize: `100% ${heroAtmosphereHeight}px, 100% ${heroAtmosphereHeight}px, 100% ${heroAtmosphereHeight}px, 100% 100%`,
          backgroundRepeat: 'no-repeat',
        } : {
          backgroundColor: '#F4F2FE',
          backgroundImage:
            'linear-gradient(90deg, #D8D2FC 0%, #F2F0FE 25%, #FCFBFF 50%, #EEEAFE 75%, #C8BFFC 100%)',
        }}
      >
        {!isDark && (
          <img
            src={landingBackgroundImage}
            srcSet={`${landingBackgroundImage} 1672w, ${landingBackgroundImage4k} 3840w`}
            sizes={`min(100vw, ${MAX_BACKGROUND_WIDTH}px)`}
            alt=""
            draggable={false}
            className="absolute left-1/2 top-0 block h-auto max-w-none -translate-x-1/2"
            style={{
              width: `min(100vw, ${MAX_BACKGROUND_WIDTH}px)`,
              maskImage: 'linear-gradient(to bottom, #000 0%, #000 76%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 76%, transparent 100%)',
            }}
          />
        )}

        {isDark && (
          <div
            className="absolute inset-x-0 top-0 overflow-hidden"
            style={{
              height: `${heroAtmosphereHeight}px`,
              maskImage: 'linear-gradient(to bottom, #000 0%, #000 76%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 76%, transparent 100%)',
            }}
          >
            <ScientificBackground theme={theme} parallax={STATIC_HERO_PARALLAX} isStatic={true} />
          </div>
        )}
      </div>

      {/* HERO VIEWPORT SECTION */}
      <section
        ref={heroRef}
        aria-label="معرفی پلتفرم آزمایشگاه هوشمند ARVICA Health"
        className="relative w-full overflow-hidden"
        style={{
          minHeight: mode === 'desktop' ? `${Math.round(REFERENCE_HEIGHT * scale)}px` : '100svh',
          height: mode === 'desktop' ? `${Math.round(REFERENCE_HEIGHT * scale)}px` : 'auto',
        }}
      >
        {mode === 'desktop' ? (
          /* DESKTOP & LAPTOP: Scaled 1672x941 Reference Artboard */
          <>
            {/* Keep desktop navigation anchored to the hero viewport, outside the vertically centered artboard. */}
            <div
              className="absolute left-1/2 top-6 z-50"
              style={{
                width: `${REFERENCE_WIDTH - 342}px`,
                height: '72px',
                transform: `translateX(-50%) scale(${scale})`,
                transformOrigin: 'top center',
              }}
            >
              <Navbar
                theme={theme}
                themePreference={themePreference}
                onSelectThemePreference={selectThemePreference}
                onToggleTheme={toggleTheme}
                onOpenDemo={() => setIsDemoOpen(true)}
                onSelectNavLink={scrollToSection}
                activeNavId={activeNavId}
                isMenuOpen={isMenuOpen}
                onToggleMenu={toggleMenu}
                onCloseMenu={closeMenu}
                isStatic={isStatic}
              />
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
              <div className="absolute inset-0">
                <HeroCluster3D
                  theme={theme}
                  parallax={STATIC_HERO_PARALLAX}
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
                  onOpenDemo={() => setIsDemoOpen(true)}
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
          <div className="relative z-10 mx-auto flex w-full max-w-[960px] flex-col px-4 pt-4 pb-12 sm:px-6 sm:pt-6">
            <div className="h-[62px] sm:h-[68px] w-full">
              <Navbar
                theme={theme}
                themePreference={themePreference}
                onSelectThemePreference={selectThemePreference}
                onToggleTheme={toggleTheme}
                onOpenDemo={() => setIsDemoOpen(true)}
                onSelectNavLink={scrollToSection}
                activeNavId={activeNavId}
                isMenuOpen={isMenuOpen}
                onToggleMenu={toggleMenu}
                onCloseMenu={closeMenu}
                isStatic={isStatic}
              />
            </div>

            <div className="mt-8 sm:mt-10 flex flex-col items-center gap-6">
              <div className="w-full max-w-[540px]">
                <HeroContent
                  theme={theme}
                  onOpenDemo={() => setIsDemoOpen(true)}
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
                  className="absolute top-0 left-0 origin-top-left"
                  style={{
                    width: `${REFERENCE_WIDTH}px`,
                    height: `${REFERENCE_HEIGHT}px`,
                    transform: `translate(${-Math.round(86 * mobileClusterScale)}px, ${-Math.round(220 * mobileClusterScale)}px) scale(${mobileClusterScale})`,
                  }}
                >
                  <HeroCluster3D
                    theme={theme}
                    parallax={STATIC_HERO_PARALLAX}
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
      <ProductEcosystemSection
        theme={theme}
        isStatic={isStatic}
        onExploreProduct={handleExploreProduct}
      />

      {/* SOLUTIONS TRANSFORMATION SECTION (Directly after Products Showcase) */}
      <SolutionsTransformationSection
        theme={theme}
        isStatic={isStatic}
        initialSplitPct={initialParams.splitPct}
      />

      <CharacterTeamSection
        theme={theme}
        onRequestDemo={() => setIsDemoOpen(true)}
      />

      {/* INTERACTIVE FAQ SECTION (Directly after the character scene) */}
      <FAQSection
        theme={theme}
        isStatic={isStatic}
        initialFaqId={initialParams.faqId}
        onRequestDemo={() => setIsDemoOpen(true)}
      />

      <SiteFooter theme={theme} />

      {/* Modals */}
      <DemoModal isOpen={isDemoOpen} onClose={() => setIsDemoOpen(false)} theme={theme} />
      <ProductDetailModal
        productId={selectedProductId}
        theme={theme}
        onClose={handleCloseProductModal}
        onRequestDemo={() => setIsDemoOpen(true)}
      />
    </div>
  );
}
