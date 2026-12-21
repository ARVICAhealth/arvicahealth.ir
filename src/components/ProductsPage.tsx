import React, { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowUpLeft,
  Check,
  Send,
} from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import type { EcosystemProductId } from '../config/ecosystemConfig';
import heroArt1000 from '../assets/products/lab-orbit/orbit-hero-1000.webp';
import heroArt640 from '../assets/products/lab-orbit/orbit-hero-640.webp';
import platformArt1000 from '../assets/products/lab-orbit/lab-platform-1000.webp';
import platformArt640 from '../assets/products/lab-orbit/lab-platform-640.webp';
import crewArt1000 from '../assets/products/lab-orbit/assistant-crew-1000.webp';
import crewArt640 from '../assets/products/lab-orbit/assistant-crew-640.webp';
import soloArt700 from '../assets/products/lab-orbit/orbit-solo-700.webp';
import soloArt420 from '../assets/products/lab-orbit/orbit-solo-420.webp';
import bundleArt700 from '../assets/products/lab-orbit/orbit-bundle-700.webp';
import bundleArt420 from '../assets/products/lab-orbit/orbit-bundle-420.webp';
import plusArrow from '../assets/products/lab-orbit/plus-arrow-260.webp';
import nightBand2000 from '../assets/products/lab-orbit/night-band-2000.webp';
import nightBand1200 from '../assets/products/lab-orbit/night-band-1200.webp';
import './ProductsPage.css';

interface ProductsPageProps {
  theme: ThemeMode;
  isStatic: boolean;
  onExploreProduct: (productId: EcosystemProductId) => void;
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
          <img
            src={heroArt1000}
            srcSet={`${heroArt640} 640w, ${heroArt1000} 1000w`}
            sizes="(max-width: 1023px) 92vw, 62vw"
            width={1000}
            height={666}
            alt="کره‌ای شیشه‌ای به‌عنوان پلتفرم آرویکا با حلقه‌های مداری و چهار شخصیت دستیار روی آن‌ها"
            fetchPriority="high"
          />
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
            src={platformArt1000}
            srcSet={`${platformArt640} 640w, ${platformArt1000} 1000w`}
            sizes="(max-width: 1023px) 92vw, 60vw"
            width={1000}
            height={1009}
            alt="سکوی شیشه‌ای پلتفرم با کلینیک، ساختمان‌ها، میکروسکوپ، داشبورد مدیریت، کیوسک پذیرش و دو شخصیت دستیار"
            loading="lazy"
          />
        </figure>
      </section>

      {/* 3 · Product 02 — agents with their own rings around the task platform */}
      <section className="prod-orbit__product prod-orbit__product--agents" aria-labelledby="agents-title">
        <figure className="prod-orbit__art prod-orbit__art--crew prod-reveal" data-prod-reveal>
          <img
            src={crewArt1000}
            srcSet={`${crewArt640} 640w, ${crewArt1000} 1000w`}
            sizes="(max-width: 1023px) 92vw, 58vw"
            width={1000}
            height={804}
            alt="چهار دستیار هوشمند آرویکا با حلقه‌های نورانی دور یک سکوی شیشه‌ای و کارت‌های وظیفه؛ تأیید، بررسی، پیگیری و آزمایش"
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
        <h2 id="pair-title" className="prod-orbit__sr">کنار هم یا جداگانه</h2>
        <div className="prod-orbit__pair-inner">
          <article className="prod-orbit__diagram prod-orbit__diagram--bundle prod-reveal" data-prod-reveal>
            <img className="prod-orbit__mini" src={bundleArt700} srcSet={`${bundleArt420} 420w, ${bundleArt700} 700w`} sizes="(max-width: 1023px) 80vw, 400px" width={700} height={489} alt="" loading="lazy" />
            <h3>بسته کامل</h3>
            <p>دستیارها روی پلتفرم به گردش‌کارها متصل‌اند و بیشترین امکان اقدام را دارند.</p>
            <ul className="prod-orbit__tags">
              <li>پیشنهاد ما</li>
              <li>اتصال به گردش‌کار</li>
              <li>بیشترین امکان اقدام</li>
            </ul>
          </article>

          <div className="prod-orbit__joiner" aria-hidden="true">
            <img src={plusArrow} alt="" width={260} height={106} loading="lazy" />
            <img className="is-small" src={plusArrow} alt="" width={260} height={106} loading="lazy" />
          </div>

          <article
            className="prod-orbit__diagram prod-orbit__diagram--solo prod-reveal"
            data-prod-reveal
            style={{ '--prod-reveal-delay': '140ms' } as React.CSSProperties}
          >
            <img className="prod-orbit__mini" src={soloArt700} srcSet={`${soloArt420} 420w, ${soloArt700} 700w`} sizes="(max-width: 1023px) 80vw, 400px" width={700} height={477} alt="" loading="lazy" />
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
          src={nightBand2000}
          srcSet={`${nightBand1200} 1200w, ${nightBand2000} 2000w`}
          sizes="100vw"
          width={2000}
          height={496}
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
