import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useRouteScroll, prefersNoMotion } from './hooks/useRouteScroll';
import { useOffscreenMotion } from './hooks/useOffscreenMotion';
import { useSignaturePointer } from './hooks/useSignaturePointer';
import { DemoModal } from './components/DemoModal';
// Keep HomePage here: its sections' CSS must load in this order (before footer/about CSS).
import { HomePage } from './pages/HomePage';
import { Navbar } from './components/Navbar';
import { LivingAurora } from './components/LivingAurora';
import { EnergySectionDivider } from './components/EnergySectionDivider';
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

import './components/SignatureTypography.css';
import './components/SignatureButtons.css';

// Inner pages load on demand so the home page ships less JavaScript.
const SolutionsPage = lazy(() => import('./components/SolutionsPage').then((m) => ({ default: m.SolutionsPage })));
const AboutPage = lazy(() => import('./components/AboutPage').then((m) => ({ default: m.AboutPage })));
const ProductsPage = lazy(() => import('./components/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const ContactPage = lazy(() => import('./components/ContactPage').then((m) => ({ default: m.ContactPage })));
const NotFoundPage = lazy(() => import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const LegalPage = lazy(() => import('./components/LegalPage').then((m) => ({ default: m.LegalPage })));


function PageReady({ page, ready, isStatic }: { page: SitePageId; ready: () => void; isStatic: boolean }) {
  useLayoutEffect(() => {
    ready();
    const main = document.querySelector<HTMLElement>('#top > main');
    if (main && !main.id) main.id = 'main-content';
    // Only the incoming page softly fades; the shared aurora, navigation and
    // footer stay put. No old-screen screenshot or delayed interaction.
    if (!prefersNoMotion(isStatic)) {
      const firstSection = document.querySelector<HTMLElement>('#top > section, #top > main > section')
        ?? document.querySelector<HTMLElement>('#top > main');
      const animation = firstSection?.animate?.([{ opacity: 0.88 }, { opacity: 1 }], {
        duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)',
      });
      return () => animation?.cancel();
    }
  }, [page, ready, isStatic]);
  return null;
}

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
  const rootRef = useRef<HTMLDivElement>(null);
  const { push: pushRoute, pop: popRoute, ready: routeReady, top: scrollTop } = useRouteScroll();
  useOffscreenMotion(rootRef, isStatic);
  useSignaturePointer(rootRef, isStatic, '[data-aurora-text], [data-signature-button=primary], .character-team__demo, .prod-orbit__button, .sol-button, .about-lab__button:not(.about-lab__button--light), .site-footer__cta, .contact-form button[type=submit]');
  const [viewport, setViewport] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : REFERENCE_WIDTH,
    h: typeof window !== 'undefined' ? window.innerHeight : REFERENCE_HEIGHT,
  });
  const [sitePage, setSitePage] = useState<SitePageId>(() =>
    typeof window === 'undefined' ? 'home' : resolveSitePage(window.location.pathname),
  );
  const currentPageRef = useRef(sitePage);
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
      pushRoute(nextPath, knownPage !== currentPageRef.current);
    }
    if (knownPage === currentPageRef.current) scrollTop();
    currentPageRef.current = knownPage;
    setContactSubject('');
    setSitePage(knownPage);
    setActiveNavId(knownPage);
    setSelectedProductId(null);
  }, [pushRoute, scrollTop]);

  const openFreeConsultation = useCallback(() => {
    const nextPath = `${getSitePagePath('contact')}?subject=consultation`;
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextPath) {
      pushRoute(nextPath, currentPageRef.current !== 'contact');
    }
    if (currentPageRef.current === 'contact') scrollTop();
    currentPageRef.current = 'contact';
    setSitePage('contact');
    setActiveNavId('contact');
    setContactSubject('consultation');
    setSelectedProductId(null);
    setIsDemoOpen(false);
  }, [pushRoute, scrollTop]);

  // Footer and other plain internal page links share the SPA transition.
  // Leave native in-page anchors, modified clicks and external links alone.
  const onInternalLink = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
    if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return;
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    const page = resolveSitePage(url.pathname);
    if (page === 'notfound' || (page === currentPageRef.current && url.hash)) return;
    event.preventDefault();
    if (page === currentPageRef.current && !url.search) {
      navigateToPage(page);
      return;
    }
    const routeChanged = page !== currentPageRef.current;
    pushRoute(url.pathname + url.search + url.hash, routeChanged);
    if (!routeChanged) scrollTop();
    currentPageRef.current = page;
    setSitePage(page);
    setActiveNavId(page);
    setContactSubject(url.searchParams.get('subject') ?? '');
    setSelectedProductId(resolveProductByHash(url.hash));
  }, [navigateToPage, pushRoute, scrollTop]);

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
      popRoute(nextPage !== currentPageRef.current);
      currentPageRef.current = nextPage;
      setSitePage(nextPage);
      setActiveNavId(nextPage);
      setContactSubject(new URLSearchParams(window.location.search).get('subject') ?? '');
      setSelectedProductId(resolveProductByHash(window.location.hash));
    };
    const onHashChange = () => setSelectedProductId(resolveProductByHash(window.location.hash));
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [popRoute]);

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
      pushRoute(`${window.location.pathname}${window.location.search}${nextHash}`, false);
    }
  }, [pushRoute]);

  const handleCloseProductModal = useCallback(() => {
    setSelectedProductId(null);
    if (typeof window !== 'undefined' && resolveProductByHash(window.location.hash)) {
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`);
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

  return (
    <div
      ref={rootRef}
      onClick={onInternalLink}
      id="top"
      data-layout-width={viewport.w}
      data-layout-height={viewport.h}
      data-layout-mode={mode}
      data-artboard-scale={scale}
      className={`relative isolate min-h-screen w-full transition-colors duration-500 ${
        isStatic ? 'is-static' : ''
      } ${isDark ? 'text-white' : 'text-[#110D3C]'}`}
    >
      <a
        className="site-skip-link"
        href="#main-content"
        onClick={(event) => {
          const heading = rootRef.current?.querySelector<HTMLElement>('main h1');
          if (!heading) return;
          event.preventDefault();
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
          heading.scrollIntoView({ block: 'start', behavior: 'instant' });
        }}
      >رفتن به محتوای اصلی</a>
      <LivingAurora isStatic={isStatic} />

      {sitePage === 'home' ? (
        <>
        <main id="main-content" className="home-route-content">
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
        </main>
        <PageReady page={sitePage} ready={routeReady} isStatic={isStatic} />
        </>
      ) : (
        <>
          <div className="site-inner-header relative z-50 mx-auto w-full max-w-[1540px] px-4 pt-4 sm:px-6 sm:pt-6">
            <div className="h-[62px] sm:h-[72px]">{sharedNavbar}</div>
          </div>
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
          {sitePage === 'about' && <AboutPage theme={theme} isStatic={isStatic} onRequestDemo={() => setIsDemoOpen(true)} />}
          {sitePage === 'contact' && <ContactPage theme={theme} initialSubject={contactSubject} />}
          {(sitePage === 'privacy' || sitePage === 'terms' || sitePage === 'cookies') && (
            <LegalPage page={sitePage} theme={theme} onNavigatePage={navigateToPage} />
          )}
          {sitePage === 'notfound' && <NotFoundPage theme={theme} />}
          <PageReady page={sitePage} ready={routeReady} isStatic={isStatic} />
          </Suspense>
        </>
      )}

      <EnergySectionDivider spacing="footer" isStatic={isStatic} />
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
