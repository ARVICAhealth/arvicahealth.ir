import React, { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowUpLeft,
  Check,
  Send,
} from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import type { EcosystemProductId } from '../config/ecosystemConfig';
import './ProductsPage.css';
import { ProductsThinkingOrb } from './ProductsThinkingOrb';
import heroArt800 from '../assets/products/lab-orbit/orbit-hero-800.webp';
import heroArt1300 from '../assets/products/lab-orbit/orbit-hero-1300.webp';
import heroArt1676 from '../assets/products/lab-orbit/orbit-hero-1676.webp';
import platformArt800 from '../assets/products/lab-orbit/lab-platform-800.webp';
import platformArt1300 from '../assets/products/lab-orbit/lab-platform-1300.webp';
import platformArt1800 from '../assets/products/lab-orbit/lab-platform-1800.webp';
import crewArt800 from '../assets/products/lab-orbit/assistant-crew-800.webp';
import crewArt1300 from '../assets/products/lab-orbit/assistant-crew-1300.webp';
import crewArt1670 from '../assets/products/lab-orbit/assistant-crew-1670.webp';
import soloArt480 from '../assets/products/lab-orbit/orbit-solo-480.webp';
import soloArt900 from '../assets/products/lab-orbit/orbit-solo-900.webp';
import soloArt1200 from '../assets/products/lab-orbit/orbit-solo-1200.webp';
import bundleArt480 from '../assets/products/lab-orbit/orbit-bundle-480.webp';
import bundleArt900 from '../assets/products/lab-orbit/orbit-bundle-900.webp';
import bundleArt1200 from '../assets/products/lab-orbit/orbit-bundle-1200.webp';
import nightBand1200 from '../assets/products/lab-orbit/night-band-1200.webp';
import nightBand2400 from '../assets/products/lab-orbit/night-band-2400.webp';
import nightBand3600 from '../assets/products/lab-orbit/night-band-3600.webp';
import plusArrow from '../assets/products/lab-orbit/plus-arrow-520.webp';

interface ProductsPageProps {
  theme: ThemeMode;
  isStatic: boolean;
  onExploreProduct: (productId: EcosystemProductId) => void;
  onRequestDemo: () => void;
}

/* ---------- animated wave divider (edges of the white band) ---------- */

const WAVE_LAYERS = [
  { fill: 'M0 40.0 L24 43.3 L48 46.5 L72 49.4 L96 51.9 L120 53.9 L144 55.2 L168 55.9 L192 55.9 L216 55.2 L240 53.9 L264 51.9 L288 49.4 L312 46.5 L336 43.3 L360 40.0 L384 36.7 L408 33.5 L432 30.6 L456 28.1 L480 26.1 L504 24.8 L528 24.1 L552 24.1 L576 24.8 L600 26.1 L624 28.1 L648 30.6 L672 33.5 L696 36.7 L720 40.0 L744 43.3 L768 46.5 L792 49.4 L816 51.9 L840 53.9 L864 55.2 L888 55.9 L912 55.9 L936 55.2 L960 53.9 L984 51.9 L1008 49.4 L1032 46.5 L1056 43.3 L1080 40.0 L1104 36.7 L1128 33.5 L1152 30.6 L1176 28.1 L1200 26.1 L1224 24.8 L1248 24.1 L1272 24.1 L1296 24.8 L1320 26.1 L1344 28.1 L1368 30.6 L1392 33.5 L1416 36.7 L1440 40.0 L1464 43.3 L1488 46.5 L1512 49.4 L1536 51.9 L1560 53.9 L1584 55.2 L1608 55.9 L1632 55.9 L1656 55.2 L1680 53.9 L1704 51.9 L1728 49.4 L1752 46.5 L1776 43.3 L1800 40.0 L1824 36.7 L1848 33.5 L1872 30.6 L1896 28.1 L1920 26.1 L1944 24.8 L1968 24.1 L1992 24.1 L2016 24.8 L2040 26.1 L2064 28.1 L2088 30.6 L2112 33.5 L2136 36.7 L2160 40.0 L2184 43.3 L2208 46.5 L2232 49.4 L2256 51.9 L2280 53.9 L2304 55.2 L2328 55.9 L2352 55.9 L2376 55.2 L2400 53.9 L2424 51.9 L2448 49.4 L2472 46.5 L2496 43.3 L2520 40.0 L2544 36.7 L2568 33.5 L2592 30.6 L2616 28.1 L2640 26.1 L2664 24.8 L2688 24.1 L2712 24.1 L2736 24.8 L2760 26.1 L2784 28.1 L2808 30.6 L2832 33.5 L2856 36.7 L2880 40.0 L2880 80 L0 80 Z', line: 'M0 40.0 L24 43.3 L48 46.5 L72 49.4 L96 51.9 L120 53.9 L144 55.2 L168 55.9 L192 55.9 L216 55.2 L240 53.9 L264 51.9 L288 49.4 L312 46.5 L336 43.3 L360 40.0 L384 36.7 L408 33.5 L432 30.6 L456 28.1 L480 26.1 L504 24.8 L528 24.1 L552 24.1 L576 24.8 L600 26.1 L624 28.1 L648 30.6 L672 33.5 L696 36.7 L720 40.0 L744 43.3 L768 46.5 L792 49.4 L816 51.9 L840 53.9 L864 55.2 L888 55.9 L912 55.9 L936 55.2 L960 53.9 L984 51.9 L1008 49.4 L1032 46.5 L1056 43.3 L1080 40.0 L1104 36.7 L1128 33.5 L1152 30.6 L1176 28.1 L1200 26.1 L1224 24.8 L1248 24.1 L1272 24.1 L1296 24.8 L1320 26.1 L1344 28.1 L1368 30.6 L1392 33.5 L1416 36.7 L1440 40.0 L1464 43.3 L1488 46.5 L1512 49.4 L1536 51.9 L1560 53.9 L1584 55.2 L1608 55.9 L1632 55.9 L1656 55.2 L1680 53.9 L1704 51.9 L1728 49.4 L1752 46.5 L1776 43.3 L1800 40.0 L1824 36.7 L1848 33.5 L1872 30.6 L1896 28.1 L1920 26.1 L1944 24.8 L1968 24.1 L1992 24.1 L2016 24.8 L2040 26.1 L2064 28.1 L2088 30.6 L2112 33.5 L2136 36.7 L2160 40.0 L2184 43.3 L2208 46.5 L2232 49.4 L2256 51.9 L2280 53.9 L2304 55.2 L2328 55.9 L2352 55.9 L2376 55.2 L2400 53.9 L2424 51.9 L2448 49.4 L2472 46.5 L2496 43.3 L2520 40.0 L2544 36.7 L2568 33.5 L2592 30.6 L2616 28.1 L2640 26.1 L2664 24.8 L2688 24.1 L2712 24.1 L2736 24.8 L2760 26.1 L2784 28.1 L2808 30.6 L2832 33.5 L2856 36.7 L2880 40.0' },
  { fill: 'M0 65.3 L24 65.7 L48 66.0 L72 66.0 L96 65.8 L120 65.4 L144 64.7 L168 63.9 L192 62.9 L216 61.7 L240 60.3 L264 58.7 L288 57.0 L312 55.2 L336 53.3 L360 51.3 L384 49.3 L408 47.2 L432 45.1 L456 43.0 L480 41.0 L504 39.0 L528 37.1 L552 35.3 L576 33.6 L600 32.0 L624 30.6 L648 29.3 L672 28.3 L696 27.4 L720 26.7 L744 26.3 L768 26.0 L792 26.0 L816 26.2 L840 26.6 L864 27.3 L888 28.1 L912 29.1 L936 30.3 L960 31.7 L984 33.3 L1008 35.0 L1032 36.8 L1056 38.7 L1080 40.7 L1104 42.7 L1128 44.8 L1152 46.9 L1176 49.0 L1200 51.0 L1224 53.0 L1248 54.9 L1272 56.7 L1296 58.4 L1320 60.0 L1344 61.4 L1368 62.7 L1392 63.7 L1416 64.6 L1440 65.3 L1464 65.7 L1488 66.0 L1512 66.0 L1536 65.8 L1560 65.4 L1584 64.7 L1608 63.9 L1632 62.9 L1656 61.7 L1680 60.3 L1704 58.7 L1728 57.0 L1752 55.2 L1776 53.3 L1800 51.3 L1824 49.3 L1848 47.2 L1872 45.1 L1896 43.0 L1920 41.0 L1944 39.0 L1968 37.1 L1992 35.3 L2016 33.6 L2040 32.0 L2064 30.6 L2088 29.3 L2112 28.3 L2136 27.4 L2160 26.7 L2184 26.3 L2208 26.0 L2232 26.0 L2256 26.2 L2280 26.6 L2304 27.3 L2328 28.1 L2352 29.1 L2376 30.3 L2400 31.7 L2424 33.3 L2448 35.0 L2472 36.8 L2496 38.7 L2520 40.7 L2544 42.7 L2568 44.8 L2592 46.9 L2616 49.0 L2640 51.0 L2664 53.0 L2688 54.9 L2712 56.7 L2736 58.4 L2760 60.0 L2784 61.4 L2808 62.7 L2832 63.7 L2856 64.6 L2880 65.3 L2880 80 L0 80 Z', line: 'M0 65.3 L24 65.7 L48 66.0 L72 66.0 L96 65.8 L120 65.4 L144 64.7 L168 63.9 L192 62.9 L216 61.7 L240 60.3 L264 58.7 L288 57.0 L312 55.2 L336 53.3 L360 51.3 L384 49.3 L408 47.2 L432 45.1 L456 43.0 L480 41.0 L504 39.0 L528 37.1 L552 35.3 L576 33.6 L600 32.0 L624 30.6 L648 29.3 L672 28.3 L696 27.4 L720 26.7 L744 26.3 L768 26.0 L792 26.0 L816 26.2 L840 26.6 L864 27.3 L888 28.1 L912 29.1 L936 30.3 L960 31.7 L984 33.3 L1008 35.0 L1032 36.8 L1056 38.7 L1080 40.7 L1104 42.7 L1128 44.8 L1152 46.9 L1176 49.0 L1200 51.0 L1224 53.0 L1248 54.9 L1272 56.7 L1296 58.4 L1320 60.0 L1344 61.4 L1368 62.7 L1392 63.7 L1416 64.6 L1440 65.3 L1464 65.7 L1488 66.0 L1512 66.0 L1536 65.8 L1560 65.4 L1584 64.7 L1608 63.9 L1632 62.9 L1656 61.7 L1680 60.3 L1704 58.7 L1728 57.0 L1752 55.2 L1776 53.3 L1800 51.3 L1824 49.3 L1848 47.2 L1872 45.1 L1896 43.0 L1920 41.0 L1944 39.0 L1968 37.1 L1992 35.3 L2016 33.6 L2040 32.0 L2064 30.6 L2088 29.3 L2112 28.3 L2136 27.4 L2160 26.7 L2184 26.3 L2208 26.0 L2232 26.0 L2256 26.2 L2280 26.6 L2304 27.3 L2328 28.1 L2352 29.1 L2376 30.3 L2400 31.7 L2424 33.3 L2448 35.0 L2472 36.8 L2496 38.7 L2520 40.7 L2544 42.7 L2568 44.8 L2592 46.9 L2616 49.0 L2640 51.0 L2664 53.0 L2688 54.9 L2712 56.7 L2736 58.4 L2760 60.0 L2784 61.4 L2808 62.7 L2832 63.7 L2856 64.6 L2880 65.3' },
  { fill: 'M0 65.5 L24 63.3 L48 60.4 L72 57.1 L96 53.7 L120 50.4 L144 47.8 L168 45.9 L192 45.1 L216 45.3 L240 46.5 L264 48.7 L288 51.6 L312 54.9 L336 58.3 L360 61.6 L384 64.2 L408 66.1 L432 66.9 L456 66.7 L480 65.5 L504 63.3 L528 60.4 L552 57.1 L576 53.7 L600 50.4 L624 47.8 L648 45.9 L672 45.1 L696 45.3 L720 46.5 L744 48.7 L768 51.6 L792 54.9 L816 58.3 L840 61.6 L864 64.2 L888 66.1 L912 66.9 L936 66.7 L960 65.5 L984 63.3 L1008 60.4 L1032 57.1 L1056 53.7 L1080 50.4 L1104 47.8 L1128 45.9 L1152 45.1 L1176 45.3 L1200 46.5 L1224 48.7 L1248 51.6 L1272 54.9 L1296 58.3 L1320 61.6 L1344 64.2 L1368 66.1 L1392 66.9 L1416 66.7 L1440 65.5 L1464 63.3 L1488 60.4 L1512 57.1 L1536 53.7 L1560 50.4 L1584 47.8 L1608 45.9 L1632 45.1 L1656 45.3 L1680 46.5 L1704 48.7 L1728 51.6 L1752 54.9 L1776 58.3 L1800 61.6 L1824 64.2 L1848 66.1 L1872 66.9 L1896 66.7 L1920 65.5 L1944 63.3 L1968 60.4 L1992 57.1 L2016 53.7 L2040 50.4 L2064 47.8 L2088 45.9 L2112 45.1 L2136 45.3 L2160 46.5 L2184 48.7 L2208 51.6 L2232 54.9 L2256 58.3 L2280 61.6 L2304 64.2 L2328 66.1 L2352 66.9 L2376 66.7 L2400 65.5 L2424 63.3 L2448 60.4 L2472 57.1 L2496 53.7 L2520 50.4 L2544 47.8 L2568 45.9 L2592 45.1 L2616 45.3 L2640 46.5 L2664 48.7 L2688 51.6 L2712 54.9 L2736 58.3 L2760 61.6 L2784 64.2 L2808 66.1 L2832 66.9 L2856 66.7 L2880 65.5 L2880 80 L0 80 Z', line: 'M0 65.5 L24 63.3 L48 60.4 L72 57.1 L96 53.7 L120 50.4 L144 47.8 L168 45.9 L192 45.1 L216 45.3 L240 46.5 L264 48.7 L288 51.6 L312 54.9 L336 58.3 L360 61.6 L384 64.2 L408 66.1 L432 66.9 L456 66.7 L480 65.5 L504 63.3 L528 60.4 L552 57.1 L576 53.7 L600 50.4 L624 47.8 L648 45.9 L672 45.1 L696 45.3 L720 46.5 L744 48.7 L768 51.6 L792 54.9 L816 58.3 L840 61.6 L864 64.2 L888 66.1 L912 66.9 L936 66.7 L960 65.5 L984 63.3 L1008 60.4 L1032 57.1 L1056 53.7 L1080 50.4 L1104 47.8 L1128 45.9 L1152 45.1 L1176 45.3 L1200 46.5 L1224 48.7 L1248 51.6 L1272 54.9 L1296 58.3 L1320 61.6 L1344 64.2 L1368 66.1 L1392 66.9 L1416 66.7 L1440 65.5 L1464 63.3 L1488 60.4 L1512 57.1 L1536 53.7 L1560 50.4 L1584 47.8 L1608 45.9 L1632 45.1 L1656 45.3 L1680 46.5 L1704 48.7 L1728 51.6 L1752 54.9 L1776 58.3 L1800 61.6 L1824 64.2 L1848 66.1 L1872 66.9 L1896 66.7 L1920 65.5 L1944 63.3 L1968 60.4 L1992 57.1 L2016 53.7 L2040 50.4 L2064 47.8 L2088 45.9 L2112 45.1 L2136 45.3 L2160 46.5 L2184 48.7 L2208 51.6 L2232 54.9 L2256 58.3 L2280 61.6 L2304 64.2 L2328 66.1 L2352 66.9 L2376 66.7 L2400 65.5 L2424 63.3 L2448 60.4 L2472 57.1 L2496 53.7 L2520 50.4 L2544 47.8 L2568 45.9 L2592 45.1 L2616 45.3 L2640 46.5 L2664 48.7 L2688 51.6 L2712 54.9 L2736 58.3 L2760 61.6 L2784 64.2 L2808 66.1 L2832 66.9 L2856 66.7 L2880 65.5' },
];

function WaveDivider({ edge }: { edge: 'top' | 'bottom' }) {
  return (
    <div className={`prod-orbit__wave prod-orbit__wave--${edge}`} aria-hidden="true">
      {WAVE_LAYERS.map((layer, i) => (
        <svg key={i} className={`prod-orbit__wave-layer prod-orbit__wave-layer--${i}`} viewBox="0 0 2880 80" preserveAspectRatio="none">
          <path className="prod-orbit__wave-fill" d={layer.fill} />
          {i === 1 && (
            <>
              <path className="prod-orbit__wave-line" d={layer.line} />
              <path className="prod-orbit__wave-spark" d={layer.line} />
            </>
          )}
        </svg>
      ))}
    </div>
  );
}

function useRevealOnScroll(rootRef: React.RefObject<HTMLElement | null>, isStatic: boolean) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-prod-reveal]'));
    const reduceMotion =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isStatic || reduceMotion || typeof IntersectionObserver === 'undefined') {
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
      { threshold: 0.16, rootMargin: '0px 0px -6% 0px' },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [rootRef, isStatic]);
}

/* ---------- copy ---------- */

const PLATFORM_CARDS = [
  {
    label: 'چیست؟',
    text: 'پایه دیجیتال آزمایشگاه شما؛ از وب‌سایت و درگاه مراجع تا پذیرش و گردش‌کارهای منتخب مدیریتی، در یک بستر قابل پیکربندی.',
  },
  {
    label: 'برای چه کسانی؟',
    text: 'آزمایشگاه‌های بالینی و مراکزی که می‌خواهند حضور دیجیتال و مسیر پذیرش خود را منظم و قابل توسعه کنند.',
  },
  {
    label: 'چرا این محصول؟',
    text: 'به‌جای ابزارهای پراکنده، پایه‌ای منسجم که بر اساس نیاز امروز شما پیکربندی می‌شود و برای دستیارهای هوشمند آماده است.',
  },
];

const PLATFORM_FEATURES = ['درگاه دیجیتال مراجع', 'پذیرش منسجم‌تر', 'پنل مدیریت', 'ماژول‌ها بسته به طرح'];

const AGENT_CARDS = [
  {
    label: 'چیست؟',
    text: 'دستیارهای هوش مصنوعی وظیفه‌محور که هر کدام برای نقشی مشخص در آزمایشگاه طراحی می‌شوند.',
  },
  {
    label: 'برای چه کسانی؟',
    text: 'مراجعان، پذیرش، کارشناسان و مدیران؛ هر جا که کارهای تکراری وقت تیم را می‌گیرد.',
  },
  {
    label: 'چرا این محصول؟',
    text: 'فراتر از پاسخ دادن، در چارچوب دسترسی‌های تعریف‌شده اقدام می‌کنند و تصمیم‌های مهم با تیم شما می‌ماند.',
  },
];

const AGENT_FEATURES = ['اقدام با دسترسی تعریف‌شده', 'تأیید انسانی گام‌های حساس', 'نقش‌ها متناسب با نیاز'];

function InfoCards({ items }: { items: { label: string; text: string }[] }) {
  return (
    <dl className="prod-orbit__cards">
      {items.map((item) => (
        <div key={item.label} className="prod-orbit__card">
          <dt>{item.label}</dt>
          <dd>{item.text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Pills({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="prod-orbit__pills" aria-label={label}>
      {items.map((item) => (
        <li key={item}>
          <Check aria-hidden="true" size={13} strokeWidth={2.8} />
          {item}
        </li>
      ))}
    </ul>
  );
}

export const ProductsPage: React.FC<ProductsPageProps> = ({ theme, isStatic, onExploreProduct, onRequestDemo }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  useRevealOnScroll(rootRef, isStatic);

  return (
    <main
      ref={rootRef}
      className={`prod-orbit ${theme === 'dark' ? 'prod-orbit--dark' : ''} ${isStatic ? 'prod-orbit--static' : ''}`}
      dir="rtl"
    >
      {/* 1 · Hero — glass planet with neon rings */}
      <section className="prod-orbit__hero" aria-labelledby="products-title">
        <div className="prod-orbit__hero-copy prod-reveal" data-prod-reveal>
          <p className="prod-orbit__kicker"><span aria-hidden="true" />محصولات آرویکا</p>
          <h1 id="products-title">
            یک پایه دیجیتال،
            <span>و دستیارهایی که کار را پیش می‌برند</span>
          </h1>
          <p className="prod-orbit__lede">
            پلتفرم دیجیتال آزمایشگاه مرکز این مدار است و دستیارهای هوشمند دور آن کار می‌کنند؛ ساخته‌شده برای کنار هم بودن،
            و هر کدام قابل استفاده به‌تنهایی.
          </p>
          <div className="prod-orbit__actions">
            <button type="button" className="prod-orbit__button" onClick={onRequestDemo}>
              <span>درخواست دمو</span>
              <ArrowLeft aria-hidden="true" size={18} />
            </button>
            <a className="prod-orbit__link" href="#product-platform">
              آشنایی با محصولات <ArrowUpLeft aria-hidden="true" size={17} />
            </a>
          </div>
        </div>

        <figure className="prod-orbit__art prod-orbit__art--hero prod-reveal prod-reveal--zoom" data-prod-reveal>
          <ProductsThinkingOrb isStatic={isStatic}>
            <img
              src={heroArt1300}
              srcSet={`${heroArt800} 800w, ${heroArt1300} 1300w, ${heroArt1676} 1676w`}
              sizes="(max-width: 1023px) 92vw, 62vw"
              width={1676}
              height={979}
              alt="کره‌ای شیشه‌ای به‌عنوان پلتفرم آرویکا با حلقه‌های مداری و سه شخصیت دستیار روی آن‌ها"
              fetchPriority="high"
            />
          </ProductsThinkingOrb>
        </figure>
      </section>

      {/* 2 · Product 01 — the lab on a glass disc */}
      <section id="product-platform" className="prod-orbit__product prod-orbit__product--platform" aria-labelledby="platform-title">
        <div className="prod-orbit__product-copy prod-reveal" data-prod-reveal>
          <span className="prod-orbit__index">محصول ۰۱</span>
          <h2 id="platform-title">پلتفرم دیجیتال آزمایشگاه</h2>
          <InfoCards items={PLATFORM_CARDS} />
          <Pills items={PLATFORM_FEATURES} label="ویژگی‌های کلیدی پلتفرم" />
          <div className="prod-orbit__product-actions">
            <button type="button" className="prod-orbit__ghost" onClick={() => onExploreProduct('arvica-lab')}>
              جزئیات بیشتر <ArrowLeft aria-hidden="true" size={16} />
            </button>
            <a className="prod-orbit__link prod-orbit__link--small" href="/solutions/">
              ویژگی‌ها در صفحه راهکارها <ArrowUpLeft aria-hidden="true" size={15} />
            </a>
          </div>
        </div>

        <figure className="prod-orbit__art prod-orbit__art--platform prod-reveal" data-prod-reveal>
          <img
            src={platformArt1300}
            srcSet={`${platformArt800} 800w, ${platformArt1300} 1300w, ${platformArt1800} 1800w`}
            sizes="(max-width: 1023px) 92vw, 60vw"
            width={1800}
            height={1328}
            alt="سکوی شیشه‌ای پلتفرم با کلینیک، ساختمان‌ها، میکروسکوپ، داشبورد مدیریت، کیوسک پذیرش و دو شخصیت دستیار"
            loading="lazy"
          />
        </figure>
      </section>

      {/* 3 · Product 02 — agents with their own rings around the task platform */}
      <section className="prod-orbit__product prod-orbit__product--agents" aria-labelledby="agents-title">
        <figure className="prod-orbit__art prod-orbit__art--crew prod-reveal" data-prod-reveal>
          <img
            src={crewArt1300}
            srcSet={`${crewArt800} 800w, ${crewArt1300} 1300w, ${crewArt1670} 1670w`}
            sizes="(max-width: 1023px) 92vw, 58vw"
            width={1670}
            height={941}
            alt="چهار دستیار سبز، آبی، بنفش و قرمز آرویکا با حلقه‌های نورانی دور سکوی شیشه‌ای و کارت‌های وظیفه؛ تأیید، بررسی، پیگیری و آزمایش"
            loading="lazy"
          />
          <figcaption>نمونه نمایشی؛ نقش‌ها و اقدام‌ها بر اساس طرح و امکانات فعال انتخاب می‌شوند.</figcaption>
        </figure>

        <div className="prod-orbit__product-copy prod-reveal" data-prod-reveal>
          <span className="prod-orbit__index">محصول ۰۲</span>
          <h2 id="agents-title">دستیارهای هوشمند آزمایشگاه</h2>
          <p className="prod-orbit__tagline">
            فقط گفت‌وگو نمی‌کنند؛ <span>کار را پیش می‌برند</span>
          </p>
          <InfoCards items={AGENT_CARDS} />
          <Pills items={AGENT_FEATURES} label="ویژگی‌های کلیدی دستیارها" />
          <div className="prod-orbit__product-actions">
            <button type="button" className="prod-orbit__ghost" onClick={() => onExploreProduct('ai-agents')}>
              جزئیات بیشتر <ArrowLeft aria-hidden="true" size={16} />
            </button>
            <a className="prod-orbit__link prod-orbit__link--small" href="/solutions/">
              ویژگی‌ها در صفحه راهکارها <ArrowUpLeft aria-hidden="true" size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* 4 · Together or separately — open white band, two orbit diagrams */}
      <section className="prod-orbit__pair" aria-labelledby="pair-title">
        <WaveDivider edge="top" />
        <WaveDivider edge="bottom" />
        <h2 id="pair-title" className="prod-orbit__sr">کنار هم یا جداگانه</h2>
        <div className="prod-orbit__pair-inner">
          <article className="prod-orbit__diagram prod-orbit__diagram--bundle prod-reveal" data-prod-reveal>
            <img className="prod-orbit__mini" src={bundleArt900} srcSet={`${bundleArt480} 480w, ${bundleArt900} 900w, ${bundleArt1200} 1200w`} sizes="(max-width: 1023px) 80vw, 400px" width={1200} height={810} alt="" loading="lazy" />
            <h3>بسته کامل</h3>
            <p>دستیارها روی پلتفرم به گردش‌کارها متصل‌اند و بیشترین امکان اقدام را دارند.</p>
            <ul className="prod-orbit__tags">
              <li>پیشنهاد ما</li>
              <li>اتصال به گردش‌کار</li>
              <li>بیشترین امکان اقدام</li>
            </ul>
          </article>

          <div className="prod-orbit__joiner" aria-hidden="true">
            <img src={plusArrow} alt="" width={520} height={233} loading="lazy" />
            <img className="is-small" src={plusArrow} alt="" width={520} height={233} loading="lazy" />
          </div>

          <article
            className="prod-orbit__diagram prod-orbit__diagram--solo prod-reveal"
            data-prod-reveal
            style={{ '--prod-reveal-delay': '140ms' } as React.CSSProperties}
          >
            <img className="prod-orbit__mini" src={soloArt900} srcSet={`${soloArt480} 480w, ${soloArt900} 900w, ${soloArt1200} 1200w`} sizes="(max-width: 1023px) 80vw, 400px" width={1200} height={835} alt="" loading="lazy" />
            <h3>هر کدام به‌تنهایی</h3>
            <p>پلتفرم به‌تنهایی پایه‌ای کامل است؛ دستیارها هم پس از بررسی تناسب، کنار وب‌سایت فعلی با امکانات محدودتر.</p>
            <ul className="prod-orbit__tags">
              <li>پلتفرم مستقل</li>
              <li>دستیار کنار سایت فعلی</li>
            </ul>
          </article>
        </div>
      </section>

      {/* 5 · On the horizon — intentionally abstract */}
      <section className="prod-orbit__horizon" aria-labelledby="horizon-title">
        <img
          className="prod-orbit__night"
          src={nightBand2400}
          srcSet={`${nightBand1200} 1200w, ${nightBand2400} 2400w, ${nightBand3600} 3600w`}
          sizes="100vw"
          width={3600}
          height={893}
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
        <div className="prod-orbit__horizon-copy prod-reveal" data-prod-reveal>
          <h2 id="horizon-title">در افق آرویکا</h2>
          <p>بعضی ایده‌ها پیش از آن‌که دیده شوند، در سکوت شکل می‌گیرند.</p>
        </div>
      </section>

      {/* 6 · Closing */}
      <section className="prod-orbit__closing prod-reveal" data-prod-reveal aria-label="شروع همکاری">
        <p>کدام ترکیب برای مجموعه شما مناسب است؟ در یک گفت‌وگوی کوتاه با هم بررسی می‌کنیم.</p>
        <div className="prod-orbit__actions">
          <button type="button" className="prod-orbit__button" onClick={onRequestDemo}>
            <span>درخواست دمو</span>
            <Send aria-hidden="true" size={17} />
          </button>
          <a className="prod-orbit__link" href="/contact/?subject=consultation">
            مشاوره رایگان <ArrowUpLeft aria-hidden="true" size={17} />
          </a>
        </div>
      </section>
    </main>
  );
};
