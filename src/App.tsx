import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { useRouteScroll, prefersNoMotion } from './hooks/useRouteScroll';
import { useOffscreenMotion } from './hooks/useOffscreenMotion';
import { useImageRecovery } from './hooks/useImageRecovery';
import { useSignaturePointer } from './hooks/useSignaturePointer';
import { Navbar } from './components/Navbar';
import { bootLogo, bootWebp, fallbackBrandMark as arvicaMark } from './config/bootMark';
import { LivingAurora } from './components/LivingAurora';
import { EnergySectionDivider } from './components/EnergySectionDivider';
import { SiteFooter } from './components/footer/SiteFooter';

import {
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
  resolveFaqParam,
  type FaqItemId,
  legacyProductLocation,
} from './config/routeParams';
import { finishFirstViewport } from './config/firstViewport';
import { recordDemoCTA } from './config/posthogAnalytics';
import { cachedChunk, networkAllowsIntentPrefetch, LOADING_TIMEOUT_MS, retryPageUrl, automaticRetryPageUrl } from './config/routeLoading';
import { useViewportSize } from './hooks/useViewportSize';
import {
  getSitePagePath,
  resolveSitePage,
  SITE_PAGE_IDS,
} from './config/sitePages';
import type { SitePageId } from './config/sitePages';
import { getSiteMetadata } from './config/siteMetadata';
import { serializeSiteStructuredData, SITE_JSON_LD_ID } from './config/siteSearch';

import './components/SignatureTypography.css';
import './components/SignatureButtons.css';

// The shell stays small on every route. Starting exactly the requested chunk
// at module evaluation avoids another render/effect delay on a cold visit.
const loadHomePage = cachedChunk(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const loadSolutionsPage = cachedChunk(() => import('./components/SolutionsPage').then(m => ({ default: m.SolutionsPage })));
const loadAboutPage = cachedChunk(() => import('./components/AboutPage').then(m => ({ default: m.AboutPage })));
const loadProductsPage = cachedChunk(() => import('./components/ProductsPage').then(m => ({ default: m.ProductsPage })));
const loadContactPage = cachedChunk(() => import('./components/ContactPage').then(m => ({ default: m.ContactPage })));
const loadNotFoundPage = cachedChunk(() => import('./components/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const loadLegalPage = cachedChunk(() => import('./components/LegalPage').then(m => ({ default: m.LegalPage })));
const loadDemoModal = cachedChunk(() => import('./components/DemoModal').then(m => ({ default: m.DemoModal })));
const pageLoaders: Record<SitePageId, () => Promise<unknown>> = {
  home: loadHomePage, solutions: loadSolutionsPage, about: loadAboutPage,
  products: loadProductsPage, contact: loadContactPage,
  privacy: loadLegalPage, terms: loadLegalPage, cookies: loadLegalPage,
  notfound: loadNotFoundPage,
};
function preloadPage(page: SitePageId) {
  // A speculative request failing must not turn into an unhandled rejection.
  // React.lazy will try again when a user explicitly navigates.
  void pageLoaders[page]().catch(() => {});
}
if (typeof window !== 'undefined') {
  const legacy = legacyProductLocation(window.location.pathname, window.location.search, window.location.hash);
  if (legacy) window.history.replaceState(window.history.state, '', legacy);
  preloadPage(resolveSitePage(window.location.pathname));
}

const HomePage = lazy(loadHomePage);
const SolutionsPage = lazy(loadSolutionsPage);
const AboutPage = lazy(loadAboutPage);
const ProductsPage = lazy(loadProductsPage);
const ContactPage = lazy(loadContactPage);
const NotFoundPage = lazy(loadNotFoundPage);
const LegalPage = lazy(loadLegalPage);
const DemoModal = lazy(loadDemoModal);

class ChunkBoundary extends React.Component<{ children: React.ReactNode; fallback: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function RouteLoading({ failed = false }: { failed?: boolean }) {
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    if (failed) return;
    const timer = window.setTimeout(() => setTimedOut(true), LOADING_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [failed]);
  const unavailable = failed || timedOut;
  useEffect(() => {
    if (!unavailable) return;
    if (document.getElementById('arvica-boot-loader')) {
      window.dispatchEvent(new Event('arvica-boot-failed'));
      return;
    }
    const original = window.location.href;
    const candidate = automaticRetryPageUrl(original);
    if (!candidate) return;
    const retry = new URL(candidate);
    // A client-side navigation may have stripped the initial theme query.
    // Preserve the actual theme when the other hostname has a separate cache.
    if (!retry.searchParams.has('theme')) retry.searchParams.set('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    let timer: number | undefined, interacted = false;
    const cancel = () => { interacted = true; };
    const recover = () => {
      if (interacted || timer !== undefined || navigator.onLine === false) return;
      timer = window.setTimeout(() => {
        if (!interacted && window.location.href === original) window.location.replace(retry.href);
      }, 1200);
    };
    window.addEventListener('pointerdown', cancel, { once: true, capture: true });
    window.addEventListener('keydown', cancel, { once: true, capture: true });
    window.addEventListener('online', recover);
    recover();
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener('pointerdown', cancel, true);
      window.removeEventListener('keydown', cancel, true);
      window.removeEventListener('online', recover);
    };
  }, [unavailable]);
  // The permanent footer must stay outside the viewport even on a short
  // landscape screen while a route chunk is being fetched.
  return (
    <main id="main-content" className={`arvica-loading-screen${unavailable ? ' arvica-loader-failed' : ''}`} aria-busy={!unavailable}>
      <div className="arvica-loader-content">
        <picture aria-hidden="true">
          {bootWebp && <source type="image/webp" srcSet={bootWebp} />}
          <img className="arvica-loader-mark" src={bootLogo || arvicaMark} width={256} height={256} alt="" />
        </picture>
        <div className="arvica-loader-wordmark" lang="en" dir="ltr">ARVICA</div>
        <div className="arvica-loader-health" lang="en" dir="ltr">Health</div>
        {unavailable ? (
          <>
            <p role="alert" className="arvica-loader-status">بارگذاری صفحه کامل نشد. اتصال خود را بررسی کنید.</p>
            <button type="button" className="arvica-loader-retry min-h-11 focus-visible:outline-2 focus-visible:outline-violet-400" onClick={() => window.location.assign(retryPageUrl(window.location.href))}>تلاش دوباره</button>
          </>
        ) : (
          <p className="arvica-loader-status" role="status">در حال بارگذاری...</p>
        )}
      </div>
    </main>
  );
}

function PendingDialog({ onClose, theme, failed = false }: { onClose: () => void; theme: ThemeMode; failed?: boolean }) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const replaceFocusRef = useRef(onClose);
  replaceFocusRef.current = onClose;
  useLayoutEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const background = document.getElementById('root');
    const previousInert = background?.inert ?? false;
    document.body.style.overflow = 'hidden';
    if (background) background.inert = true;
    cancelRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        replaceFocusRef.current();
      } else if (event.key === 'Tab') {
        const controls = [...(cancelRef.current?.parentElement?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
        if (!controls.length) return;
        if (!controls.includes(document.activeElement as HTMLButtonElement) || controls.length === 1 || (event.shiftKey && document.activeElement === controls[0]) || (!event.shiftKey && document.activeElement === controls.at(-1))) {
          event.preventDefault();
          (event.shiftKey ? controls.at(-1) : controls[0])?.focus({ preventScroll: true });
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      if (background) background.inert = previousInert;
      // Restore the original trigger before the real dialog takes focus.
      if (previousFocus?.isConnected && previousFocus.getClientRects().length && !previousFocus.closest('[inert]')) previousFocus.focus({ preventScroll: true });
      else Array.from(document.querySelectorAll<HTMLElement>('header [data-signature-button=primary], header button[aria-controls=mobile-navigation-overlay]')).find(node => node.getClientRects().length && !node.closest('[inert]'))?.focus({ preventScroll: true });
    };
  }, []);
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4" dir="rtl" role="dialog" aria-modal="true" aria-labelledby="pending-dialog-title" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className={`w-full max-w-sm rounded-3xl border p-6 text-center shadow-xl ${theme === 'dark' ? 'border-violet-300/20 bg-[#151238] text-white' : 'border-indigo-100 bg-white text-[#110D3C]'}`}>
        <p id="pending-dialog-title" role={failed ? 'alert' : 'status'} className="text-sm font-semibold">{failed ? 'بارگذاری پنجره کامل نشد.' : 'در حال بارگذاری...'}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {failed && <button type="button" className="min-h-11 rounded-full bg-violet-700 px-4 text-sm text-white" onClick={() => window.location.assign(retryPageUrl(window.location.href))}>بارگذاری دوباره صفحه</button>}
          <button ref={cancelRef} type="button" className="min-h-11 rounded-full border border-violet-400/40 px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-violet-500" onClick={onClose}>بستن</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function PageReady({ page, ready, isStatic }: { page: SitePageId; ready: () => void; isStatic: boolean }) {
  useLayoutEffect(() => {
    ready();
    const main = document.querySelector<HTMLElement>('#top > main');
    if (main && !main.id) main.id = 'main-content';
    // On a cold load keep the original HTML overlay above the fully mounted
    // route only until commit, then fade without blocking on slow assets.
    // The first route needs no second entrance fade.
    if (finishFirstViewport()) return;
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
  useImageRecovery(rootRef);
  useSignaturePointer(rootRef, isStatic, '[data-aurora-text], [data-signature-button=primary], .character-team__demo, .prod-orbit__button, .sol-button, .about-lab__button:not(.about-lab__button--light), .site-footer__cta, .contact-form button[type=submit]');
  const viewport = useViewportSize();
  const [sitePage, setSitePage] = useState<SitePageId>(() =>
    typeof window === 'undefined' ? 'home' : resolveSitePage(window.location.pathname),
  );
  const currentPageRef = useRef(sitePage);
  const [contactSubject, setContactSubject] = useState(() =>
    typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('subject') ?? '',
  );
  const [activeNavId, setActiveNavId] = useState<string>(sitePage);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const demoOpenRef = useRef(false);
  const openDemo = useCallback(() => {
    if (!demoOpenRef.current) {
      demoOpenRef.current = true;
      recordDemoCTA();
    }
    void loadDemoModal().catch(() => {});
    setIsDemoOpen(true);
  }, []);
  const closeDemo = useCallback(() => { demoOpenRef.current = false; setIsDemoOpen(false); }, []);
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
    preloadPage(knownPage);
    const nextPath = getSitePagePath(knownPage);
    if (window.location.pathname !== nextPath || window.location.hash || window.location.search) {
      pushRoute(nextPath, knownPage !== currentPageRef.current);
    }
    if (knownPage === currentPageRef.current) scrollTop();
    currentPageRef.current = knownPage;
    setContactSubject('');
    setSitePage(knownPage);
    setActiveNavId(knownPage);
  }, [pushRoute, scrollTop]);

  const openFreeConsultation = useCallback(() => {
    preloadPage('contact');
    const nextPath = `${getSitePagePath('contact')}?subject=consultation`;
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextPath) {
      pushRoute(nextPath, currentPageRef.current !== 'contact');
    }
    if (currentPageRef.current === 'contact') scrollTop();
    currentPageRef.current = 'contact';
    setSitePage('contact');
    setActiveNavId('contact');
    setContactSubject('consultation');
    demoOpenRef.current = false;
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
    preloadPage(page);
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
  }, [navigateToPage, pushRoute, scrollTop]);

  const prefetchIntent = useCallback((event: React.SyntheticEvent<HTMLDivElement>) => {
    if (isStatic || !networkAllowsIntentPrefetch() || !(event.target instanceof Element)) return;
    const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
    if (anchor && !anchor.hasAttribute('download') && (!anchor.target || anchor.target === '_self')) {
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const nextPage = resolveSitePage(url.pathname);
      if (nextPage !== 'notfound' && nextPage !== currentPageRef.current) preloadPage(nextPage);
    } else {
      const button = event.target.closest<HTMLButtonElement>('button');
      if (button?.textContent?.includes('درخواست دمو')) void loadDemoModal().catch(() => {});
    }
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

  // Restore page and scroll position on history navigation.
  useEffect(() => {
    const onLocationChange = () => {
      const legacy = legacyProductLocation(location.pathname, location.search, location.hash);
      if (legacy) window.history.replaceState(window.history.state, '', legacy);
      const nextPage = resolveSitePage(window.location.pathname);
      preloadPage(nextPage);
      popRoute(nextPage !== currentPageRef.current);
      currentPageRef.current = nextPage;
      setSitePage(nextPage);
      setActiveNavId(nextPage);
      setContactSubject(new URLSearchParams(window.location.search).get('subject') ?? '');
    };
    const onHashChange = () => {
      const legacy = legacyProductLocation(location.pathname, location.search, location.hash);
      if (legacy) location.replace(legacy);
    };
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [popRoute]);

  useEffect(() => {
    const meta = getSiteMetadata(sitePage);
    document.title = meta.title;
    const structuredData = serializeSiteStructuredData(sitePage);
    let structured = document.getElementById(SITE_JSON_LD_ID);
    if (!structuredData) structured?.remove();
    else {
      if (!structured) {
        structured = document.createElement('script');
        structured.id = SITE_JSON_LD_ID;
        structured.setAttribute('type', 'application/ld+json');
        document.head.appendChild(structured);
      }
      structured.textContent = structuredData;
    }
    let robots = document.querySelector('meta[name="robots"]');
    if (meta.noIndex) {
      if (!robots) {
        robots = document.createElement('meta');
        robots.setAttribute('name', 'robots');
        document.head.appendChild(robots);
      }
      robots.setAttribute('content', 'noindex');
    } else {
      robots?.remove();
    }
    let canonical = document.querySelector('link[rel="canonical"]');
    if (meta.noIndex) {
      canonical?.remove();
    } else {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', meta.url);
    }
    for (const [selector, value] of [
      ['meta[name="description"]', meta.description],
      ['meta[property="og:url"]', meta.url],
      ['meta[property="og:title"]', meta.title],
      ['meta[property="og:description"]', meta.description],
      ['meta[name="twitter:title"]', meta.title],
      ['meta[name="twitter:description"]', meta.description],
    ]) document.querySelector(selector)?.setAttribute('content', value);
  }, [sitePage]);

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
      onOpenDemo={openDemo}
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
      onPointerOver={event => { if (event.pointerType !== 'touch') prefetchIntent(event); }}
      onFocus={prefetchIntent}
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
        <ChunkBoundary key="home" fallback={<><div className="site-inner-header relative z-50 mx-auto w-full max-w-[1540px] px-4 pt-4 sm:px-6 sm:pt-6"><div className="h-[62px] sm:h-[72px]">{sharedNavbar}</div></div><RouteLoading failed /></>}>
          <Suspense fallback={<><div className="site-inner-header relative z-50 mx-auto w-full max-w-[1540px] px-4 pt-4 sm:px-6 sm:pt-6"><div className="h-[62px] sm:h-[72px]">{sharedNavbar}</div></div><RouteLoading /></>}>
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
                onOpenDemo={openDemo}
                onOpenConsultation={openFreeConsultation}
              />
            </main>
            <PageReady page={sitePage} ready={routeReady} isStatic={isStatic} />
          </Suspense>
        </ChunkBoundary>
      ) : (
        <>
          <div className="site-inner-header relative z-50 mx-auto w-full max-w-[1540px] px-4 pt-4 sm:px-6 sm:pt-6">
            <div className="h-[62px] sm:h-[72px]">{sharedNavbar}</div>
          </div>
          <ChunkBoundary key={sitePage} fallback={<RouteLoading failed />}>
          <Suspense fallback={<RouteLoading />}>
          {sitePage === 'products' && (
            <ProductsPage
              theme={theme}
              isStatic={isStatic}
              onRequestDemo={openDemo}
            />
          )}
          {sitePage === 'solutions' && (
            <SolutionsPage theme={theme} isStatic={isStatic} onRequestDemo={openDemo} />
          )}
          {sitePage === 'about' && <AboutPage theme={theme} isStatic={isStatic} onRequestDemo={openDemo} />}
          {sitePage === 'contact' && <ContactPage theme={theme} initialSubject={contactSubject} />}
          {(sitePage === 'privacy' || sitePage === 'terms' || sitePage === 'cookies') && (
            <LegalPage page={sitePage} theme={theme} onNavigatePage={navigateToPage} />
          )}
          {sitePage === 'notfound' && <NotFoundPage theme={theme} />}
          <PageReady page={sitePage} ready={routeReady} isStatic={isStatic} />
          </Suspense>
          </ChunkBoundary>
        </>
      )}

      <EnergySectionDivider spacing="footer" isStatic={isStatic} />
      <SiteFooter theme={theme} onNavigatePage={navigateToPage} />

      {/* Closed dialogs don't participate in the first-screen JS/CSS payload. */}
      {isDemoOpen && (
        <ChunkBoundary fallback={<PendingDialog onClose={closeDemo} theme={theme} failed />}>
          <Suspense fallback={<PendingDialog onClose={closeDemo} theme={theme} />}>
            <DemoModal isOpen onClose={closeDemo} theme={theme} />
          </Suspense>
        </ChunkBoundary>
      )}

    </div>
  );
}


