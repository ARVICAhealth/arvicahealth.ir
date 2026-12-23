export type ThemeMode = 'light' | 'dark';
export type ThemePreference = ThemeMode | 'system';

export interface ParallaxDepth {
  x: number;
  y: number;
  rotate?: number;
}

export interface MascotConfig {
  id: 'blue' | 'green' | 'purple';
  label: string;
  role: string;
  src: string;
  smallSrc: string;
  /** Position & size in 1672x941 reference coordinates */
  rect: { x: number; y: number; width: number; height: number };
  transformOrigin: string;
  zIndex: number;
  floatDurationSec: number;
  floatDelaySec: number;
  floatAmplitudePx: number;
  parallax: ParallaxDepth;
  /** Eye coordinates in percentage of the mascot image box for realistic blinking */
  eyes: {
    left: { cxPct: number; cyPct: number; rxPct: number; ryPct: number; rotateDeg?: number };
    right: { cxPct: number; cyPct: number; rxPct: number; ryPct: number; rotateDeg?: number };
    eyelidColor: string;
    blinkIntervalMs: number;
    blinkOffsetMs: number;
  };
  shadow: {
    xPct: number;
    yPct: number;
    widthPct: number;
    heightPct: number;
    color: string;
  };
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export const REFERENCE_WIDTH = 1672;
export const REFERENCE_HEIGHT = 941;

export const HERO_COLORS = {
  light: {
    bgTopLeft: '#D1CAFE',
    bgTopCenter: '#EDEFFD',
    bgTopRight: '#C1C0FE',
    bgBottomLeft: '#F9F9FE',
    bgBottomCenter: '#E6E4FE',
    bgBottomRight: '#F3F1FE',
    inkPrimary: '#110D3C',
    inkSecondary: '#464166',
    accentPurpleStart: '#6328DF',
    accentPurpleEnd: '#7B3AEF',
    ctaStart: '#211975',
    ctaEnd: '#5936CD',
    navGlassBg: 'rgba(255, 255, 255, 0.78)',
    navGlassBorder: 'rgba(255, 255, 255, 0.92)',
    videoBtnBorder: '#69658D',
  },
  dark: {
    bgTopLeft: '#110E2C',
    bgTopCenter: '#0D0B21',
    bgTopRight: '#19143D',
    bgBottomLeft: '#090818',
    bgBottomCenter: '#131030',
    bgBottomRight: '#0D0B22',
    inkPrimary: '#F3F4FF',
    inkSecondary: '#B8B7D8',
    accentPurpleStart: '#9E7BFF',
    accentPurpleEnd: '#C4B5FD',
    ctaStart: '#4C35C6',
    ctaEnd: '#7C5CFF',
    navGlassBg: 'rgba(20, 18, 48, 0.78)',
    navGlassBorder: 'rgba(139, 128, 249, 0.25)',
    videoBtnBorder: 'rgba(167, 163, 219, 0.55)',
  },
} as const;

export const NAV_LINKS: NavLinkItem[] = [
  { id: 'home', label: 'خانه', href: '/' },
  { id: 'products', label: 'محصولات', href: '/products/' },
  { id: 'solutions', label: 'راهکارها', href: '/solutions/' },
  { id: 'about', label: 'درباره ما', href: '/about/' },
  { id: 'contact', label: 'تماس با ما', href: '/contact/' },
];

export const MASCOTS_CONFIG: MascotConfig[] = [
  {
    id: 'blue',
    label: 'نمونه نقش: همراه راهنمای مراجعان',
    role: 'پاسخ به پرسش‌های عمومی بر پایه اطلاعات تأییدشده',
    src: new URL('../assets/hero/mascot-blue-560.webp', import.meta.url).href,
    smallSrc: new URL('../assets/hero/mascot-blue-320w.webp', import.meta.url).href,
    rect: { x: 376, y: 238, width: 232, height: 192 },
    transformOrigin: '50% 92%',
    zIndex: 28,
    floatDurationSec: 5.4,
    floatDelaySec: 0.2,
    floatAmplitudePx: 5,
    parallax: { x: 14, y: 10, rotate: 0.6 },
    eyes: {
      left: { cxPct: 62.6, cyPct: 48.2, rxPct: 3.1, ryPct: 7.4, rotateDeg: -8 },
      right: { cxPct: 71.8, cyPct: 45.8, rxPct: 2.7, ryPct: 6.7, rotateDeg: -8 },
      eyelidColor: '#F3F6FF',
      blinkIntervalMs: 4200,
      blinkOffsetMs: 700,
    },
    shadow: {
      xPct: 24,
      yPct: 92,
      widthPct: 52,
      heightPct: 8,
      color: 'rgba(38, 63, 145, 0.28)',
    },
  },
  {
    id: 'green',
    label: 'نمونه نقش: پشتیبان گردش‌کار',
    role: 'کمک به سامان‌دهی وظایف منتخب با دسترسی تعریف‌شده',
    src: new URL('../assets/hero/mascot-green-560.webp', import.meta.url).href,
    smallSrc: new URL('../assets/hero/mascot-green-320w.webp', import.meta.url).href,
    rect: { x: 206, y: 400, width: 188, height: 234 },
    transformOrigin: '52% 94%',
    zIndex: 32,
    floatDurationSec: 6.1,
    floatDelaySec: 0.9,
    floatAmplitudePx: 4,
    parallax: { x: 18, y: 12, rotate: -0.7 },
    eyes: {
      left: { cxPct: 68.0, cyPct: 47.0, rxPct: 3.6, ryPct: 6.2, rotateDeg: -10 },
      right: { cxPct: 79.4, cyPct: 44.6, rxPct: 3.1, ryPct: 5.6, rotateDeg: -10 },
      eyelidColor: '#F2F7FA',
      blinkIntervalMs: 5100,
      blinkOffsetMs: 1850,
    },
    shadow: {
      xPct: 26,
      yPct: 93,
      widthPct: 56,
      heightPct: 7,
      color: 'rgba(20, 88, 72, 0.34)',
    },
  },
  {
    id: 'purple',
    label: 'نمونه نقش: همراه گزارش و داده',
    role: 'پشتیبانی از گزارش‌گیری بر پایه امکانات فعال',
    src: new URL('../assets/hero/mascot-purple-560.webp', import.meta.url).href,
    smallSrc: new URL('../assets/hero/mascot-purple-320w.webp', import.meta.url).href,
    rect: { x: 615, y: 434, width: 217, height: 202 },
    transformOrigin: '48% 94%',
    zIndex: 32,
    floatDurationSec: 5.8,
    floatDelaySec: 1.5,
    floatAmplitudePx: 4.5,
    parallax: { x: 16, y: 11, rotate: 0.7 },
    eyes: {
      left: { cxPct: 23.0, cyPct: 40.5, rxPct: 2.8, ryPct: 6.2, rotateDeg: 4 },
      right: { cxPct: 33.4, cyPct: 39.2, rxPct: 3.4, ryPct: 6.8, rotateDeg: 4 },
      eyelidColor: '#F3F3FD',
      blinkIntervalMs: 4700,
      blinkOffsetMs: 2600,
    },
    shadow: {
      xPct: 22,
      yPct: 93,
      widthPct: 56,
      heightPct: 7,
      color: 'rgba(72, 42, 148, 0.32)',
    },
  },
];

export const CONSOLE_RECT = { x: 380, y: 424, width: 236, height: 204 };
export const PLATFORM_RECT = { x: 200, y: 592, width: 604, height: 100 };
