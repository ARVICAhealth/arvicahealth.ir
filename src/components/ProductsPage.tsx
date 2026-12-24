import { PRODUCT_HERO_IMAGE_SIZES } from "../config/routeHeroImages";
import React, { useEffect, useRef } from 'react';
import { EnergySectionDivider } from './EnergySectionDivider';
import { createRafBatch } from '../hooks/rafBatch';
import { retryArtworkImage } from '../hooks/useImageRecovery';
import {
  ArrowLeft,
  ArrowUpLeft,
  Check,
  Send,
} from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import { LAB_PLATFORM_CONTENT, AI_AGENTS_CONTENT, type ProductCardContent } from '../config/ecosystemConfig';
import './ProductsPage.css';
import { ProductsThinkingOrb } from './ProductsThinkingOrb';
import { PurpleAssistantOrbit } from './PurpleAssistantOrbit';
import { ProductOptionsComparison } from './ProductOptionsComparison';
import { PlatformDetailPreview } from './PlatformDetailPreview';
import { SlidingHighlight } from './SlidingHighlight';
import heroArt800 from '../assets/products/lab-orbit/orbit-hero-800.webp';
import heroArt1300 from '../assets/products/lab-orbit/orbit-hero-1300.webp';
import heroArt1676 from '../assets/products/lab-orbit/orbit-hero-1676.webp';
import crewArt800 from '../assets/products/lab-orbit/assistant-crew-800.webp';
import crewArt1300 from '../assets/products/lab-orbit/assistant-crew-1300.webp';
import crewArt1670 from '../assets/products/lab-orbit/assistant-crew-1670.webp';
import nightBand1200 from '../assets/products/lab-orbit/night-band-1200.webp';
import nightBand2400 from '../assets/products/lab-orbit/night-band-2400.webp';
import nightBand3600 from '../assets/products/lab-orbit/night-band-3600.webp';

interface ProductsPageProps {
  theme: ThemeMode;
  isStatic: boolean;
  onRequestDemo: () => void;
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

const PRODUCT_NAV_ITEMS = [
  { id: 'product-platform', label: 'پلتفرم دیجیتال', short: 'پلتفرم' },
  { id: 'product-assistants', label: 'دستیارهای هوشمند', short: 'دستیارها' },
  { id: 'product-options', label: 'ترکیب محصولات', short: 'ترکیب' },
  { id: 'product-horizon', label: 'در افق آرویکا', short: 'افق آرویکا' },
] as const;

type ProductSectionId = typeof PRODUCT_NAV_ITEMS[number]['id'];

/** Keep section coordinates cached until layout changes. During scrolling only
 * the sticky bar's live edge is needed, which also handles its containing block. */
function ProductSectionNav({ rootRef }: { rootRef: React.RefObject<HTMLElement | null> }) {
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = React.useState<ProductSectionId>(PRODUCT_NAV_ITEMS[0].id);
  useEffect(() => {
    const root = rootRef.current;
    const nav = navRef.current;
    if (!root || !nav) return;
    const sections = PRODUCT_NAV_ITEMS.map(item => root.querySelector<HTMLElement>(`#${item.id}`));
    let sectionTops = sections.map(() => Number.POSITIVE_INFINITY);
    let dirty = true;
    let current: ProductSectionId = PRODUCT_NAV_ITEMS[0].id;
    const update = () => {
      const scrollY = window.scrollY;
      if (dirty) {
        sectionTops = sections.map(section => section ? section.getBoundingClientRect().top + scrollY : Number.POSITIVE_INFINITY);
        dirty = false;
      }
      const line = Math.min(window.innerHeight * .35, Math.max(64, nav.getBoundingClientRect().bottom) + 24);
      let next: ProductSectionId = PRODUCT_NAV_ITEMS[0].id;
      sectionTops.forEach((top, index) => {
        if (top <= scrollY + line) next = PRODUCT_NAV_ITEMS[index].id;
      });
      if (next !== current) {
        current = next;
        setActive(next);
      }
    };
    const batch = createRafBatch(update);
    const invalidate = () => { dirty = true; batch.schedule(); };
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(invalidate) : null;
    // The height of the hero/dividers can move every later section even if
    // its own size remains unchanged; observe the complete set of siblings.
    resize?.observe(root);
    Array.from(root.children).forEach(child => resize?.observe(child));
    const onScroll = () => {
      if (!resize) dirty = true;
      batch.schedule();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    window.addEventListener('hashchange', invalidate);
    window.addEventListener('scrollend', invalidate, { passive: true });
    batch.schedule();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('hashchange', invalidate);
      window.removeEventListener('scrollend', invalidate);
      resize?.disconnect();
      batch.cancel();
    };
  }, [rootRef]);

  return (
    <nav ref={navRef} className="prod-orbit__section-nav" aria-label="بخش‌های محصولات">
      <SlidingHighlight containerRef={navRef} activeKey={active} />
      {PRODUCT_NAV_ITEMS.map(item => (
        <a key={item.id} href={`#${item.id}`} aria-label={item.label} data-highlight-current={active === item.id} aria-current={active === item.id ? 'location' : undefined}>
          <span className="prod-orbit__section-nav-full">{item.label}</span>
          <span className="prod-orbit__section-nav-short" aria-hidden="true">{item.short}</span>
        </a>
      ))}
    </nav>
  );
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

/** Keep the previous detailed copy available without a modal or scroll lock. */
function ProductDetails({ product, onRequestDemo }: { product: ProductCardContent; onRequestDemo: () => void }) {
  return (
    <details className="prod-orbit__details">
      <summary className="prod-orbit__ghost">
        جزئیات بیشتر <ArrowLeft aria-hidden="true" size={16} />
      </summary>
      <div className="prod-orbit__details-panel">
        <h3>{product.subtitle}</h3>
        <p>{product.description}</p>
        <dl className="prod-orbit__details-highlights">
          {product.highlights.map(item => (
            <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>
          ))}
        </dl>
        <Pills items={product.features.map(feature => feature.text)} label="ویژگی‌های محصول" />
        <button type="button" className="prod-orbit__button" onClick={onRequestDemo}>
          درخواست دمو <ArrowLeft aria-hidden="true" size={16} />
        </button>
      </div>
    </details>
  );
}

export const ProductsPage: React.FC<ProductsPageProps> = ({ theme, isStatic, onRequestDemo }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const [crewReady, setCrewReady] = React.useState(false);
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
          <h1 id="products-title" className="signature-heading">
            <span className="signature-heading-lead signature-phrase">یک پایه دیجیتال،</span>
            <span className="signature-accent-line signature-phrase">
              <span className="signature-underline"><span className="signature-aurora" data-aurora-text>و دستیارهایی که کار را پیش می‌برند</span></span>
            </span>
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
              sizes={PRODUCT_HERO_IMAGE_SIZES}
              width={1676}
              height={979}
              alt="کره‌ای شیشه‌ای به‌عنوان پلتفرم آرویکا با حلقه‌های مداری و سه شخصیت دستیار روی آن‌ها"
              fetchPriority="high"
            />
          </ProductsThinkingOrb>
        </figure>
      </section>

      <ProductSectionNav rootRef={rootRef} />

      {/* 2 · Product 01 — interactive fictional workspace preview */}
      <EnergySectionDivider isStatic={isStatic} />
      <section id="product-platform" className="prod-orbit__product prod-orbit__product--platform platform-detail" aria-labelledby="platform-title">
        <PlatformDetailPreview />
        <div className="detail-bottom">
          <InfoCards items={PLATFORM_CARDS} />
          <Pills items={PLATFORM_FEATURES} label="ویژگی‌های کلیدی پلتفرم" />
          <div className="prod-orbit__product-actions">
            <ProductDetails product={LAB_PLATFORM_CONTENT} onRequestDemo={onRequestDemo} />
            <a className="prod-orbit__link prod-orbit__link--small" href="/solutions/">
              ویژگی‌ها در صفحه راهکارها <ArrowUpLeft aria-hidden="true" size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* 3 · Product 02 — agents with their own rings around the task platform */}
      <EnergySectionDivider isStatic={isStatic} />
      <section id="product-assistants" className="prod-orbit__product prod-orbit__product--agents" aria-labelledby="agents-title">
        <figure className="prod-orbit__art prod-orbit__art--crew prod-reveal" data-prod-reveal>
          <div className="crew-ring-composite">
            {crewReady && <PurpleAssistantOrbit />}
            <img
              src={crewArt1300}
              srcSet={`${crewArt800} 800w, ${crewArt1300} 1300w, ${crewArt1670} 1670w`}
              sizes="(min-width: 7680px) and (min-height: 2160px) 1368px, (min-width: 5120px) and (min-height: 1800px) 1197px, (min-width: 3840px) and (min-height: 1400px) 1026px, (min-width: 3200px) and (min-height: 1200px) 890px, (min-width: 2560px) and (min-height: 900px) 787px, (max-width: 1023px) min(92vw, 720px), min(58vw, 684px)"
              width={1670}
              height={941}
              alt="چهار دستیار سبز، آبی، بنفش و قرمز آرویکا با حلقه‌های نورانی دور سکوی شیشه‌ای و کارت‌های وظیفه؛ تأیید، بررسی، پیگیری و آزمایش"
              onLoad={() => setCrewReady(true)}
              onError={(event) => { if (!retryArtworkImage(event.currentTarget)) setCrewReady(false); }}
              loading="lazy"
            />
          </div>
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
            <ProductDetails product={AI_AGENTS_CONTENT} onRequestDemo={onRequestDemo} />
            <a className="prod-orbit__link prod-orbit__link--small" href="/solutions/">
              ویژگی‌ها در صفحه راهکارها <ArrowUpLeft aria-hidden="true" size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* 4 · Together or separately — connected bundle vs independent product options */}
      <EnergySectionDivider isStatic={isStatic} />
      <section id="product-options" className="prod-orbit__pair bundle-choice-band" aria-labelledby="pair-title">
        <ProductOptionsComparison />
      </section>

      {/* 5 · On the horizon — intentionally abstract */}
      <EnergySectionDivider isStatic={isStatic} />
      <section id="product-horizon" className="prod-orbit__horizon" aria-labelledby="horizon-title">
        <div className="prod-orbit__horizon-copy">
          <h2 id="horizon-title">در افق آرویکا</h2>
          <p>بعضی ایده‌ها پیش از آن‌که دیده شوند، در سکوت شکل می‌گیرند.</p>
        </div>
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
      </section>

      {/* 6 · Closing */}
      <EnergySectionDivider isStatic={isStatic} />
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
