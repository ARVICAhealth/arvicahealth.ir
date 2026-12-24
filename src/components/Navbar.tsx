import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Menu, Monitor, Moon, Sun, X } from 'lucide-react';
import { NAV_LINKS, type ThemeMode, type ThemePreference } from '../config/heroConfig';
import { RESPONSIVE_LAYOUT_BREAKPOINTS } from '../config/layout';
import arvicaMark from '../assets/brand/arvica-mark-256.webp';
import { getMenuRevealGeometry } from '../config/menuReveal';
import './Navbar.css';
import { SlidingHighlight } from './SlidingHighlight';

interface NavbarProps {
  theme: ThemeMode;
  themePreference: ThemePreference;
  onSelectThemePreference: (preference: ThemePreference) => void;
  onToggleTheme: () => void;
  onOpenDemo: () => void;
  onSelectNavLink: (id: string) => void;
  activeNavId: string;
  isStatic: boolean;
}

export const ArvicaLogoMark: React.FC = () => (
  <img src={arvicaMark} alt="" aria-hidden="true" className="arvica-logo-mark h-[42px] w-[42px] shrink-0 object-contain" />
);

interface ThemeSwitchProps {
  isDark: boolean;
  isStatic: boolean;
  onToggle: () => void;
}

const ThemeSwitch: React.FC<ThemeSwitchProps> = ({ isDark, isStatic, onToggle }) => (
  <button
    type="button"
    role="switch"
    aria-checked={isDark}
    aria-label={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
    onClick={onToggle}
    className={`relative flex h-[44px] w-[90px] shrink-0 cursor-pointer items-center justify-between rounded-full border px-[4px] transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
      isDark
        ? 'border-indigo-400/35 bg-[#1E194D]/90 shadow-[inset_0_2px_5px_rgba(0,0,0,0.32),0_2px_8px_rgba(8,6,30,0.28)]'
        : 'border-[#D3CEFA] bg-[#F5F4FF]/85 shadow-[inset_0_1px_3px_rgba(83,67,156,0.12),0_2px_8px_rgba(89,72,167,0.18)]'
    }`}
  >
    <span className="relative flex h-[36px] w-[80px] shrink-0 items-center justify-between">
      <span
        aria-hidden="true"
        className={`absolute left-0 top-0 h-[36px] w-[36px] rounded-full shadow-sm ${
          isStatic ? '' : 'transition-transform duration-300 ease-out'
        } ${
          isDark
            ? 'translate-x-[44px] bg-[#31287A] shadow-[0_2px_8px_rgba(5,3,24,0.46),inset_0_1px_1px_rgba(255,255,255,0.15)]'
            : 'translate-x-0 bg-white shadow-[0_2px_7px_rgba(62,48,137,0.28),inset_0_1px_1px_rgba(255,255,255,0.95)]'
        }`}
      />
      <span className="relative z-10 flex h-[36px] w-[36px] items-center justify-center">
        <Sun
          className={`h-[19px] w-[19px] transition-colors ${
            isDark ? 'text-indigo-300/55' : 'text-[#6528E0]'
          }`}
          strokeWidth={2.2}
        />
      </span>
      <span className="relative z-10 flex h-[36px] w-[36px] items-center justify-center">
        <Moon
          className={`h-[18px] w-[18px] transition-colors ${
            isDark ? 'text-violet-200' : 'text-[#B4ADF0]'
          }`}
          strokeWidth={2.1}
        />
      </span>
    </span>
  </button>
);

interface ThemePreferencePickerProps {
  preference: ThemePreference;
  isDark: boolean;
  onSelect: (preference: ThemePreference) => void;
}

const ThemePreferencePicker: React.FC<ThemePreferencePickerProps> = ({ preference, isDark, onSelect }) => {
  const selectedIndex = preference === 'light' ? 0 : preference === 'dark' ? 1 : 2;
  const optionClassName = (selected: boolean) => `relative z-10 flex min-h-[48px] min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-[13px] font-semibold transition-colors duration-200 focus-within:ring-2 focus-within:ring-violet-500 focus-within:ring-offset-2 motion-reduce:transition-none sm:text-sm ${
    selected
      ? isDark
        ? 'text-violet-100 focus-within:ring-offset-[#17143D]'
        : 'text-[#5423D4] focus-within:ring-offset-[#F6F4FF]'
      : isDark
      ? 'text-indigo-100/75 hover:text-violet-100 focus-within:ring-offset-[#17143D]'
      : 'text-[#34305E] hover:text-[#5423D4] focus-within:ring-offset-[#F6F4FF]'
  }`;

  return (
    <fieldset
      dir="rtl"
      className="m-0 min-w-0 w-full border-0 p-0"
    >
      <legend className={`mb-2 block px-1 text-right text-[14px] font-semibold ${isDark ? 'text-indigo-100' : 'text-[#1B174A]'}`}>
        حالت نمایش
      </legend>
      <div className={`relative grid grid-cols-3 rounded-full border p-1 ${
        isDark
          ? 'border-indigo-300/20 bg-[#17143D]/70'
          : 'border-violet-200/80 bg-violet-100/55 shadow-[0_2px_10px_rgba(89,72,167,0.10)]'
      }`}>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-1 top-1 z-0 rounded-full border transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            isDark
              ? 'border-violet-300/20 bg-violet-500/25 shadow-[0_0_18px_-10px_rgba(167,139,250,0.75)]'
              : 'border-white/80 bg-white shadow-[0_4px_12px_-8px_rgba(99,40,223,0.55)]'
          }`}
          style={{
            right: '4px',
            width: 'calc((100% - 8px) / 3)',
            transform: `translateX(-${selectedIndex * 100}%)`,
          }}
        />
        <label className={optionClassName(preference === 'light')}>
          <input
            type="radio"
            name="theme-preference"
            value="light"
            checked={preference === 'light'}
            onChange={() => onSelect('light')}
            className="sr-only"
          />
          <Sun aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>روشن</span>
        </label>
        <label className={optionClassName(preference === 'dark')}>
          <input
            type="radio"
            name="theme-preference"
            value="dark"
            checked={preference === 'dark'}
            onChange={() => onSelect('dark')}
            className="sr-only"
          />
          <Moon aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>تاریک</span>
        </label>
        <label className={optionClassName(preference === 'system')}>
          <input
            type="radio"
            name="theme-preference"
            value="system"
            checked={preference === 'system'}
            onChange={() => onSelect('system')}
            className="sr-only"
          />
          <Monitor aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>سیستم</span>
        </label>
      </div>
    </fieldset>
  );
};

const syncMenuRevealOrigin = (trigger: HTMLButtonElement | null, overlay: HTMLDivElement | null) => {
  if (!trigger || !overlay) return;

  const { x, y, diameter } = getMenuRevealGeometry(
    trigger.getBoundingClientRect(), window.innerWidth, window.innerHeight,
  );
  // Measure once, then batch writes. Nothing reads layout again during the transition.
  overlay.style.setProperty('--menu-origin-x', `${x}px`);
  overlay.style.setProperty('--menu-origin-y', `${y}px`);
  overlay.style.setProperty('--menu-diameter', `${diameter}px`);
};

export const Navbar: React.FC<NavbarProps> = ({
  theme,
  themePreference,
  onSelectThemePreference,
  onToggleTheme,
  onOpenDemo,
  onSelectNavLink,
  activeNavId,
  isStatic,
}) => {
  const isDark = theme === 'dark';
  // A menu interaction should not rerender the landing page or its artwork.
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const onCloseMenu = useCallback(() => setIsMenuOpen(false), []);
  const hamburgerButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pendingDemoRef = useRef(false);
  const pendingNavLinkRef = useRef<string | null>(null);
  const desktopNavRef = useRef<HTMLElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);
  const [mobileSelection, setMobileSelection] = useState<string | null>(null);
  const mobileActiveId = mobileSelection ?? activeNavId;

  useEffect(() => {
    onCloseMenu();
  }, [activeNavId, onCloseMenu]);

  useEffect(() => {
    if (!isMenuOpen || typeof document === 'undefined') return;

    const pageRoot = document.getElementById('root');
    const body = document.body;
    const scrollTop = window.scrollY;
    const previousRootInert = pageRoot?.inert ?? false;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    document.documentElement.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollTop}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    if (pageRoot) pageRoot.inert = true;

    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus({ preventScroll: true }));

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseMenu();
        return;
      }

      if (event.key !== 'Tab' || !menuRef.current) return;
      const focusableElements = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]):not([type="radio"]), input[type="radio"]:checked:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), summary',
        ),
      ).filter((element) => element.getClientRects().length > 0);
      if (focusableElements.length === 0) {
        event.preventDefault();
        menuRef.current.focus();
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && (document.activeElement === first || !menuRef.current.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !menuRef.current.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeyDown);
      if (pageRoot) pageRoot.inert = previousRootInert;
      document.documentElement.style.overflow = previousDocumentOverflow;
      Object.assign(body.style, previousBodyStyles);
      window.scrollTo({ top: scrollTop, behavior: 'instant' });

      if (hamburgerButtonRef.current?.getClientRects().length) {
        hamburgerButtonRef.current.focus({ preventScroll: true });
      }
    };
  }, [isMenuOpen, onCloseMenu]);

  useEffect(() => {
    const desktopQuery = window.matchMedia(`(min-width: ${RESPONSIVE_LAYOUT_BREAKPOINTS.desktop}px)`);
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches && isMenuOpen) onCloseMenu();
    };
    desktopQuery.addEventListener('change', closeOnDesktop);
    return () => desktopQuery.removeEventListener('change', closeOnDesktop);
  }, [isMenuOpen, onCloseMenu]);

  useEffect(() => {
    if (isMenuOpen || !pendingNavLinkRef.current) return;
    const selectedLinkId = pendingNavLinkRef.current;
    pendingNavLinkRef.current = null;
    const frame = window.requestAnimationFrame(() => onSelectNavLink(selectedLinkId));
    return () => window.cancelAnimationFrame(frame);
  }, [isMenuOpen, onSelectNavLink]);

  // Release the menu's scroll lock and restore focus before opening the next dialog.
  useEffect(() => {
    if (isMenuOpen || !pendingDemoRef.current) return;
    pendingDemoRef.current = false;
    const frame = window.requestAnimationFrame(onOpenDemo);
    return () => window.cancelAnimationFrame(frame);
  }, [isMenuOpen, onOpenDemo]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const syncOriginAfterResize = () => syncMenuRevealOrigin(hamburgerButtonRef.current, menuRef.current);
    window.addEventListener('resize', syncOriginAfterResize);
    return () => window.removeEventListener('resize', syncOriginAfterResize);
  }, [isMenuOpen]);

  const handleHamburgerToggle = () => {
    if (!isMenuOpen && hamburgerButtonRef.current && menuRef.current) {
      setMobileSelection(null);
      syncMenuRevealOrigin(hamburgerButtonRef.current, menuRef.current);
    }
    setIsMenuOpen((open) => !open);
  };

  return (
    <>
      <header
        dir="ltr"
        className={`relative z-40 flex h-full w-full items-center justify-between rounded-full border px-5 sm:px-7 min-[1280px]:px-9 transition-all duration-300 ${
          isDark
            ? 'border-indigo-300/20 bg-[#151238]/78 shadow-[0_14px_38px_-12px_rgba(4,3,18,0.75)]'
            : 'border-white/90 bg-white/58 shadow-[0_14px_34px_-12px_rgba(116,108,210,0.24)]'
        }`}
        style={{
          backdropFilter: 'blur(var(--arvica-glass-blur, 20px))',
          WebkitBackdropFilter: 'blur(var(--arvica-glass-blur, 20px))',
        }}
      >
        {/* Left Zone: ARVICA Health Brand Lockup */}
        <a
          href="/"
          className="flex items-center gap-3.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-full py-1 pr-2"
          aria-label="ARVICA Health, home"
        >
          <ArvicaLogoMark />
          <div className="flex flex-col leading-none">
            <span
              className={`font-latin text-[19px] sm:text-[22px] font-black tracking-[0.02em] whitespace-nowrap ${
                isDark ? 'text-white' : 'text-[#121042]'
              }`}
            >
              ARVICA
            </span>
            <span
              className={`font-latin mt-[2px] text-[10px] sm:text-[11.5px] font-medium tracking-[0.18em] whitespace-nowrap ${
                isDark ? 'text-indigo-200/90' : 'text-[#1E1B52]/95'
              }`}
            >
              Health
            </span>
          </div>
        </a>

        {/* Center Zone: Persian Navigation Links (exact screenshot left-to-right visual order) */}
        <nav
          aria-label="منوی اصلی"
          className="desktop-nav-links hidden min-[1280px]:flex items-center gap-3 xl:gap-6 2xl:gap-8"
          ref={desktopNavRef}
        >
          <SlidingHighlight containerRef={desktopNavRef} activeKey={activeNavId} motion={!isStatic} />
          {[...NAV_LINKS].reverse().map((link) => {
            const isActive = activeNavId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                data-highlight-current={isActive}
                onClick={(e) => {
                  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  onSelectNavLink(link.id);
                }}
                className={`relative inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap shrink-0 text-[15.5px] font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md px-1 py-1 ${
                  isDark
                    ? isActive
                      ? 'text-violet-300'
                      : 'text-indigo-100/90 hover:text-white'
                    : isActive
                    ? 'text-[#5928DF]'
                    : 'text-[#1A1647] hover:text-[#5928DF]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`desktop-nav-fallback absolute inset-x-1 -bottom-0.5 h-[2px] rounded-full ${
                      isDark ? 'bg-violet-400' : 'bg-[#6328DF]'
                    }`}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right Zone: Theme Switch + Demo Request CTA + Hamburger Menu */}
        <div className="flex items-center gap-3 sm:gap-6 shrink-0">
          {/* Theme switch stays in the desktop header, then moves to the mobile menu. */}
          <div className="hidden min-[1280px]:block">
            <ThemeSwitch isDark={isDark} isStatic={isStatic} onToggle={onToggleTheme} />
          </div>

          {/* Primary Demo CTA Button */}
          <button
            type="button"
            data-signature-button="primary"
            onClick={onOpenDemo}
            className="hidden sm:inline-flex h-[48px] min-w-[172px] min-[1280px]:min-w-[186px] shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full px-6 text-[15px] font-semibold text-white whitespace-nowrap shadow-[0_10px_24px_-8px_rgba(52,32,148,0.55)] transition-shadow duration-200 hover:shadow-[0_14px_28px_-6px_rgba(72,40,178,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2"
            style={{
              background: isDark
                ? 'linear-gradient(90deg, #432BB5 0%, #724DF0 100%)'
                : 'linear-gradient(90deg, #211975 0%, #4C2AB8 100%)',
            }}
          >
            <span>درخواست دمو</span>
            <svg
              width="17"
              height="14"
              viewBox="0 0 17 14"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                d="M1.5 7H15.5M15.5 7L10 1.5M15.5 7L10 12.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Hamburger Menu Button */}
          <button
            ref={hamburgerButtonRef}
            type="button"
            onClick={handleHamburgerToggle}
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-controls="mobile-navigation-overlay"
            className={`flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 min-[1280px]:hidden ${
              isDark
                ? 'text-indigo-100 hover:bg-white/10'
                : 'text-[#181447] hover:bg-indigo-100/60'
            }`}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {typeof document !== 'undefined' && createPortal(
        <div
          id="mobile-navigation-overlay"
          dir="rtl"
          ref={menuRef}
          role="dialog"
          aria-modal={isMenuOpen || undefined}
          aria-labelledby="mobile-navigation-title"
          aria-hidden={!isMenuOpen}
          inert={!isMenuOpen}
          tabIndex={-1}
          data-open={isMenuOpen}
          data-static={isStatic}
          data-theme={theme}
          className={`mobile-navigation-overlay fixed inset-0 z-[100] overflow-hidden min-[1280px]:hidden ${
            isMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
          } ${isDark ? 'text-white' : 'text-[#141042]'}`}
        >
          <div className="mobile-navigation-reveal" aria-hidden="true" />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onCloseMenu}
            aria-label="بستن منوی ناوبری"
            className={`mobile-navigation-close absolute z-20 flex size-11 shrink-0 items-center justify-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${
              isDark
                ? 'text-indigo-100 hover:bg-white/10 focus-visible:ring-offset-[#09081D]'
                : 'text-[#24175B] hover:bg-white/70 focus-visible:ring-offset-[#F6F4FF]'
            }`}
            style={{
              left: 'calc(var(--menu-origin-x, 100%) - 22px)',
              top: 'calc(var(--menu-origin-y, 44px) - 22px)',
            }}
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
          <div className="absolute inset-0 overflow-y-auto overscroll-contain">
            <div className="mobile-navigation-content mx-auto flex min-h-full w-full max-w-[760px] flex-col px-5 pb-8 pt-5 sm:px-8 sm:pb-10 sm:pt-8">
              <div className="flex items-center justify-between gap-4">
                <span aria-hidden="true" className="h-10 w-10 shrink-0" />
                <h2 id="mobile-navigation-title" className="min-w-0">
                  <a
                    href="/"
                    aria-label="ARVICA Health, home"
                    onClick={(event) => {
                      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      pendingNavLinkRef.current = 'home';
                      onCloseMenu();
                    }}
                    className="flex items-center gap-2.5 rounded-full py-1 pr-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                  >
                    <ArvicaLogoMark />
                    <span className="flex flex-col leading-none">
                      <span lang="en" dir="ltr" className={`font-latin text-[18px] font-black tracking-[0.02em] sm:text-[22px] ${isDark ? 'text-white' : 'text-[#121042]'}`}>
                        ARVICA
                      </span>
                      <span lang="en" dir="ltr" className={`font-latin mt-[2px] text-[10px] font-medium tracking-[0.18em] sm:text-[11.5px] ${isDark ? 'text-indigo-200/90' : 'text-[#1E1B52]/95'}`}>
                        Health
                      </span>
                    </span>
                  </a>
                </h2>
              </div>

              <nav aria-label="منوی اصلی" ref={mobileNavRef} className="mobile-nav-links my-auto flex flex-col gap-2 py-10 sm:gap-3">
                <SlidingHighlight containerRef={mobileNavRef} activeKey={mobileActiveId} motion={!isStatic} />
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    aria-current={activeNavId === link.id ? 'page' : undefined}
                    data-highlight-current={mobileActiveId === link.id}
                    onClick={(event) => {
                      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      pendingNavLinkRef.current = link.id;
                      setMobileSelection(link.id);
                      onCloseMenu();
                    }}
                    className={`group flex min-h-[60px] items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none sm:min-h-[68px] sm:px-6 sm:text-lg ${
                      mobileActiveId === link.id
                        ? isDark
                          ? 'border-violet-400/35 bg-gradient-to-l from-violet-500/20 via-violet-500/10 to-indigo-500/10 text-violet-100 shadow-[0_14px_30px_-22px_rgba(167,139,250,0.9)]'
                          : 'border-violet-300/75 bg-gradient-to-l from-violet-100/90 via-white/80 to-violet-50/70 text-[#5928DF] shadow-[0_14px_30px_-22px_rgba(99,40,223,0.8)]'
                        : isDark
                        ? 'border-indigo-300/10 bg-white/[0.035] text-indigo-100/90 hover:border-violet-300/30 hover:bg-white/[0.075] hover:shadow-[0_12px_24px_-18px_rgba(139,92,246,0.45)] focus-visible:ring-offset-[#09081D]'
                        : 'border-transparent bg-white/45 text-[#1B174A] hover:border-violet-200/80 hover:bg-white/85 hover:shadow-[0_12px_24px_-18px_rgba(89,72,167,0.45)] focus-visible:ring-offset-[#F6F4FF]'
                    }`}
                  >
                    <span>{link.label}</span>
                  </a>
                ))}
              </nav>

              <div className="flex flex-col gap-3 border-t border-violet-300/25 pt-5">
                <button
                  type="button"
                  data-signature-button="primary"
                  onClick={() => {
                    pendingDemoRef.current = true;
                    onCloseMenu();
                  }}
                  className="flex h-[60px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold text-white shadow-[0_12px_28px_-12px_rgba(72,40,178,0.75)] transition-shadow hover:shadow-[0_16px_30px_-10px_rgba(72,40,178,0.8)] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 motion-reduce:transition-none"
                  style={{
                    background: isDark
                      ? 'linear-gradient(90deg, #432BB5 0%, #724DF0 100%)'
                      : 'linear-gradient(90deg, #211975 0%, #4C2AB8 100%)',
                  }}
                >
                  <svg width="17" height="14" viewBox="0 0 17 14" fill="none" aria-hidden="true">
                    <path d="M1.5 7H15.5M15.5 7L10 1.5M15.5 7L10 12.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>درخواست دمو رایگان</span>
                </button>
                <ThemePreferencePicker
                  preference={themePreference}
                  isDark={isDark}
                  onSelect={onSelectThemePreference}
                />
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
};
