import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';

import landingBackgroundImage from './assets/landing-background.webp';
import landingBackgroundImage4k from './assets/landing-background-4k.webp';
import { DemoModal } from './components/DemoModal';
// Keep HomePage here: its sections' CSS must load in this order (before footer/about CSS).
import { HomePage } from './pages/HomePage';
import { Navbar } from './components/Navbar';
import { ScientificBackground } from './components/ScientificBackground';
import { ProductDetailModal } from './components/ecosystem/ProductDetailModal';
import { SiteFooter } from './components/footer/SiteFooter';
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
  getInitialThemePreference,
  parseThemePreference,
  readSavedThemePreference,
  resolveThemeMode,
  saveThemePreference,
  THEME_STORAGE_KEY,
} from './config/themePreference';
import {
  clampSliderPercent,
  SOLUTIONS_DEFAULT_SPLIT_PCT,
} from './config/solutionsConfig';
import {
  resolveFaqParam,
  type FaqItemId,
} from './config/faqConfig';
import {
  getSitePagePath,
  resolveSitePage,
  SITE_PAGE_IDS,
  SITE_PAGE_TITLES,
} from './config/sitePages';
import type { SitePageId } from './config/sitePages';

// Inner pages load on demand so the home page ships less JavaScript.
const SolutionsPage = lazy(() => import('./components/SolutionsPage').then((m) => ({ default: m.SolutionsPage })));
const AboutPage = lazy(() => import('./components/AboutPage').then((m) => ({ default: m.AboutPage })));
const ProductsPage = lazy(() => import('./components/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const ContactPage = lazy(() => import('./components/ContactPage').then((m) => ({ default: m.ContactPage })));
const NotFoundPage = lazy(() => import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const LegalPage = lazy(() => import('./components/LegalPage').then((m) => ({ default: m.LegalPage })));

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
    const isStatic = params.get('static') === '1';
    return {
      isStatic,
      themePreference: getInitialThemePreference(requestedTheme, readSavedThemePreference(), isStatic),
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
  const theme = resolveThemeMode(themePreference, systemTheme === 'dark');
  const [isStatic] = useState<boolean>(initialParams.isStatic);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : REFERENCE_WIDTH,
    h: typeof window !== 'undefined' ? window.innerHeight : REFERENCE_HEIGHT,
  });
  const [sitePage, setSitePage] = useState<SitePageId>(() =>
    typeof window === 'undefined' ? 'home' : resolveSitePage(window.location.pathname),
  );
  const [contactSubject, setContactSubject] = useState(() =>
    typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('subject') ?? '',
  );
  const [activeNavId, setActiveNavId] = useState<string>(sitePage);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<EcosystemProductId | null>(() => {
    if (typeof window === 'undefined') return null;
    return resolveProductByHash(window.location.hash);
  });

  const selectThemePreference = useCallback((preference: ThemePreference) => {
    setThemePreference(preference);
    saveThemePreference(preference);
    // A manual selection supersedes a temporary preview URL override.
    const url = new URL(window.location.href);
    if (url.searchParams.has('theme')) {
      url.searchParams.delete('theme');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    }
  }, []);
  const toggleTheme = useCallback(() => {
    selectThemePreference(theme === 'light' ? 'dark' : 'light');
  }, [theme, selectThemePreference]);

  const navigateToPage = useCallback((pageId: string) => {
    const knownPage = SITE_PAGE_IDS.find((page) => page === pageId);
    if (!knownPage) return;
    const nextPath = getSitePagePath(knownPage);
    if (window.location.pathname !== nextPath || window.location.hash || window.location.search) {
      window.history.pushState(null, '', nextPath);
    }
    setContactSubject('');
    setSitePage(knownPage);
    setActiveNavId(knownPage);
    setSelectedProductId(null);
    window.scrollTo({ top: 0, behavior: isStatic ? 'instant' : 'smooth' });
  }, [isStatic]);

  const openFreeConsultation = useCallback(() => {
    const nextPath = `${getSitePagePath('contact')}?subject=consultation`;
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    setSitePage('contact');
    setActiveNavId('contact');
    setContactSubject('consultation');
    setSelectedProductId(null);
    setIsDemoOpen(false);
    window.scrollTo({ top: 0, behavior: isStatic ? 'instant' : 'smooth' });
  }, [isStatic]);

  useEffect(() => {
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const updateSystemTheme = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    setSystemTheme(colorScheme.matches ? 'dark' : 'light');
    colorScheme.addEventListener('change', updateSystemTheme);
    return () => colorScheme.removeEventListener('change', updateSystemTheme);
  }, []);

  // Reflect changes from another tab, unless this tab is an explicit preview.
  useEffect(() => {
    const syncStoredPreference = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY || isStatic) return;
      if (parseThemePreference(new URLSearchParams(window.location.search).get('theme'))) return;
      setThemePreference(parseThemePreference(event.newValue) ?? 'light');
    };
    window.addEventListener('storage', syncStoredPreference);
    return () => window.removeEventListener('storage', syncStoredPreference);
  }, [isStatic]);

  // Synchronize before React's first paint and on every manual/OS change.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    root.style.backgroundColor = theme === 'dark' ? '#090818' : '#F4F2FE';
  }, [theme]);

  // Track hash changes for #products/arvica-lab & #products/ai-agents
  useEffect(() => {
    const onLocationChange = () => {
      const nextPage = resolveSitePage(window.location.pathname);
      setSitePage(nextPage);
      setActiveNavId(nextPage);
      setContactSubject(new URLSearchParams(window.location.search).get('subject') ?? '');
      setSelectedProductId(resolveProductByHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    const onHashChange = () => setSelectedProductId(resolveProductByHash(window.location.hash));
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  useEffect(() => {
    document.title = SITE_PAGE_TITLES[sitePage];
    // Keep the canonical and share URL in step with the current page.
    // A missing page is never indexed and points its canonical at the home page.
    let robots = document.querySelector('meta[name="robots"]');
    if (sitePage === 'notfound') {
      if (!robots) {
        robots = document.createElement('meta');
        robots.setAttribute('name', 'robots');
        document.head.appendChild(robots);
      }
      robots.setAttribute('content', 'noindex');
    } else {
      robots?.remove();
    }
    const url = `https://arvicahealth.ir${sitePage === 'notfound' ? '/' : getSitePagePath(sitePage)}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', SITE_PAGE_TITLES[sitePage]);
  }, [sitePage]);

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

  const sharedNavbar = (
    <Navbar
      theme={theme}
      themePreference={themePreference}
      onSelectThemePreference={selectThemePreference}
      onToggleTheme={toggleTheme}
      onOpenDemo={() => setIsDemoOpen(true)}
      onSelectNavLink={navigateToPage}
      activeNavId={activeNavId}
      isStatic={isStatic}
    />
  );

  const isDark = theme === 'dark';
  const landingBackgroundHeight = Math.min(viewport.w, MAX_BACKGROUND_WIDTH) * (REFERENCE_HEIGHT / REFERENCE_WIDTH);
  const heroAtmosphereHeight = Math.max(viewport.h, landingBackgroundHeight);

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

      {sitePage === 'home' ? (
        <HomePage
          theme={theme}
          isStatic={isStatic}
          mode={mode}
          scale={scale}
          viewport={viewport}
          navbar={sharedNavbar}
          initialSplitPct={initialParams.splitPct}
          initialFaqId={initialParams.faqId}
          onOpenDemo={() => setIsDemoOpen(true)}
          onOpenConsultation={openFreeConsultation}
          onExploreProduct={handleExploreProduct}
        />
      ) : (
        <>
          <header className="relative z-50 mx-auto w-full max-w-[1540px] px-4 pt-4 sm:px-6 sm:pt-6">
            <div className="h-[62px] sm:h-[72px]">{sharedNavbar}</div>
          </header>
          <Suspense
            fallback={
              <div className="flex min-h-[70vh] items-center justify-center" role="status" aria-busy="true">
                <span className="relative flex h-4 w-4">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-4 w-4 rounded-full bg-violet-600 dark:bg-violet-300" />
                </span>
                <span className="sr-only">در حال بارگذاری…</span>
              </div>
            }
          >
          {sitePage === 'products' && (
            <ProductsPage
              theme={theme}
              isStatic={isStatic}
              onExploreProduct={handleExploreProduct}
              onRequestDemo={() => setIsDemoOpen(true)}
            />
          )}
          {sitePage === 'solutions' && (
            <SolutionsPage theme={theme} isStatic={isStatic} onRequestDemo={() => setIsDemoOpen(true)} />
          )}
          {sitePage === 'about' && <AboutPage theme={theme} onRequestDemo={() => setIsDemoOpen(true)} />}
          {sitePage === 'contact' && <ContactPage theme={theme} initialSubject={contactSubject} />}
          {(sitePage === 'privacy' || sitePage === 'terms' || sitePage === 'cookies') && (
            <LegalPage page={sitePage} theme={theme} onNavigatePage={navigateToPage} />
          )}
          {sitePage === 'notfound' && <NotFoundPage theme={theme} />}
          </Suspense>
        </>
      )}

      <SiteFooter theme={theme} onNavigatePage={navigateToPage} />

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
