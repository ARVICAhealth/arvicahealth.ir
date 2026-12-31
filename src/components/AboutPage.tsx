import { ABOUT_HERO_IMAGE_SIZES } from "../config/routeHeroImages";
import React, { useLayoutEffect, useRef } from 'react';
import { EnergySectionDivider } from './EnergySectionDivider';
import { ArrowLeft, ArrowUpLeft, Check, FlaskConical, MessagesSquare, ShieldCheck } from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import dishHero1800 from '../assets/about/lab-from-above/dish-hero-1800.webp';
import dishHero1152 from '../assets/about/lab-from-above/dish-hero-1152.webp';
import dishHero640 from '../assets/about/lab-from-above/dish-hero-640.webp';
import dishBiology720 from '../assets/about/lab-from-above/dish-biology-720.webp';
import dishBiology440 from '../assets/about/lab-from-above/dish-biology-440.webp';
import dishTechnology720 from '../assets/about/lab-from-above/dish-technology-720.webp';
import dishTechnology440 from '../assets/about/lab-from-above/dish-technology-440.webp';
import visionDiscovery400 from '../assets/about/lab-from-above/vision-discovery-400.webp';
import visionDiscovery800 from '../assets/about/lab-from-above/vision-discovery-800.webp';
import visionConnection400 from '../assets/about/lab-from-above/vision-connection-400.webp';
import visionConnection800 from '../assets/about/lab-from-above/vision-connection-800.webp';
import visionInfrastructure400 from '../assets/about/lab-from-above/vision-infrastructure-400.webp';
import visionInfrastructure800 from '../assets/about/lab-from-above/vision-infrastructure-800.webp';
import { FOUNDERS } from '../config/founders';
import founderPortraits from '../assets/about/founders.webp';
import './AboutPage.css';

interface AboutPageProps {
  theme: ThemeMode;
  isStatic?: boolean;
  onRequestDemo: () => void;
}

const HERO_FACTS = [
  { icon: FlaskConical, label: 'پلتفرم دیجیتال آزمایشگاه' },
  { icon: MessagesSquare, label: 'دستیارهای هوشمند آزمایشگاه' },
  { icon: ShieldCheck, label: 'در حال استفاده در یک آزمایشگاه فعال' },
];

const VIEWPOINTS = [
  {
    id: 'biology',
    index: '۱ / فهم مسئله',
    title: 'نگاه زیست‌شناسی',
    body:
      'شناخت جهان زنده و نیازهای سلامت، نقطه شروعی برای پرسیدن سؤال‌های درست است. پیش از هر راه‌حل، می‌خواهیم بدانیم در مسیر آزمایشگاه کجا اطلاعات گم می‌شود و کجا مراجع سردرگم می‌ماند.',
    points: ['شناخت گردش‌کار واقعی هر مجموعه', 'دیدن مسیر از نگاه مراجع و کارکنان'],
    src: dishBiology720,
    srcSet: `${dishBiology440} 440w, ${dishBiology720} 720w`,
    alt: 'نمای بالا از یک ظرف آزمایشگاهی با سلول‌ها، قطره‌ها و رشته DNA و شخصیت سبز آرویکا',
  },
  {
    id: 'technology',
    index: '۲ / ساخت راه‌حل',
    title: 'نگاه فناوری و هوش مصنوعی',
    body:
      'فناوری می‌تواند راه‌های تازه‌ای برای پیوند دادن اطلاعات، فرایندها و تصمیم‌های انسانی باز کند. دستیارهای ما برای نقش و وظیفه‌ای مشخص طراحی می‌شوند و تصمیم‌های حساس همچنان با انسان می‌ماند.',
    points: ['درگاه دیجیتال و پذیرش منسجم‌تر', 'دستیار هوشمند متناسب با امکانات فعال'],
    src: dishTechnology720,
    srcSet: `${dishTechnology440} 440w, ${dishTechnology720} 720w`,
    alt: 'نمای بالا از یک ظرف آزمایشگاهی با صفحه‌کلید شیشه‌ای، تراشه‌ها و شخصیت بنفش آرویکا',
  },
];

const MILESTONES = [
  {
    number: '۰۱',
    image: visionDiscovery800,
    srcSet: `${visionDiscovery400} 400w, ${visionDiscovery800} 800w`,
    title: 'فهم نیازهای سلامت',
    body: 'گوش دادن به آزمایشگاه‌ها و کلینیک‌ها و شناخت گره‌های پذیرش و دسترسی.',
  },
  {
    number: '۰۲',
    image: visionConnection800,
    srcSet: `${visionConnection400} 400w, ${visionConnection800} 800w`,
    title: 'پیوند دانش و فناوری',
    body: 'کنار هم گذاشتن زیست‌شناسی، داده و هوش مصنوعی در یک مسیر منسجم.',
  },
  {
    number: '۰۳',
    image: visionInfrastructure800,
    srcSet: `${visionInfrastructure400} 400w, ${visionInfrastructure800} 800w`,
    title: 'ساخت زیرساخت آینده',
    body: 'پایه‌ای ماژولار که از مجموعه‌های کوچک تا بزرگ‌تر، همراه نیازها رشد کند.',
  },
];

/** Adds `is-visible` to every `[data-about-reveal]` element once it scrolls into view. */
function useRevealOnScroll(rootRef: React.RefObject<HTMLElement | null>, isStatic: boolean) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-about-reveal]'));
    const reduceMotion =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isStatic || reduceMotion || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    root.dataset.aboutRevealEnabled = 'true';
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -6% 0px' },
    );
    targets.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      delete root.dataset.aboutRevealEnabled;
    };
  }, [rootRef, isStatic]);
}

export const AboutPage: React.FC<AboutPageProps> = ({ theme, isStatic = false, onRequestDemo }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  useRevealOnScroll(rootRef, isStatic);

  return (
    <main ref={rootRef} className={`about-lab ${theme === 'dark' ? 'about-lab--dark' : ''}`} dir="rtl">
      {/* 1 · Hero: the lab seen from above */}
      <section className="about-lab__hero" aria-labelledby="about-title">
        <div className="about-lab__hero-copy about-reveal" data-about-reveal>
          <p className="about-lab__kicker"><span aria-hidden="true" />درباره آرویکا</p>
          <h1 id="about-title" className="signature-heading">
            <span className="signature-heading-lead signature-phrase">سلامت هوشمند آرویکا؛</span>
            <span className="signature-accent-line signature-phrase">
              <span className="signature-underline"><span className="signature-aurora" data-aurora-text>از دل آزمایشگاه، برای آینده سلامت</span></span>
            </span>
          </h1>
          <p className="about-lab__lede">
            آرویکا گردش‌کارهای دیجیتال برای آزمایشگاه‌های بالینی می‌سازد و دستیارهای هوشمند وظیفه‌محور را در همان
            مسیر به کار می‌گیرد؛ از نخستین پرسش مراجع تا پذیرش و پیگیری، تا هر قدم روشن‌تر و منسجم‌تر باشد.
          </p>
          <p className="about-lab__lede about-lab__lede--soft">
            ما دو دانشجو هستیم که دانش و علاقه‌مان به فناوری و هوش مصنوعی را با زیست‌شناسی پیوند می‌دهیم؛ با این
            باور که کنار هم قرار گرفتن این دو نگاه، می‌تواند پایه‌ای برای زیرساخت دیجیتال آینده سلامت باشد.
          </p>
          <ul className="about-lab__facts" aria-label="آرویکا در یک نگاه">
            {HERO_FACTS.map(({ icon: Icon, label }) => (
              <li key={label}>
                <Icon aria-hidden="true" size={16} strokeWidth={2.2} />
                <span>{label}</span>
              </li>
            ))}
          </ul>
          <div className="about-lab__actions">
            <button type="button" className="about-lab__button" onClick={onRequestDemo}>
              <span>درخواست دمو</span>
              <ArrowLeft aria-hidden="true" size={18} />
            </button>
            <a className="about-lab__link" href="/products/">
              آشنایی با محصولات <ArrowUpLeft aria-hidden="true" size={17} />
            </a>
          </div>
        </div>

        <figure className="about-lab__dish about-lab__dish--hero about-reveal about-reveal--zoom" data-about-reveal>
          <span className="about-lab__orbit" aria-hidden="true" />
          <span className="about-lab__orbit about-lab__orbit--outer" aria-hidden="true" />
          <span className="about-lab__bubble about-lab__bubble--a" aria-hidden="true" />
          <span className="about-lab__bubble about-lab__bubble--b" aria-hidden="true" />
          <span className="about-lab__bubble about-lab__bubble--c" aria-hidden="true" />
          <img
            src={dishHero1800}
            srcSet={`${dishHero640} 639w, ${dishHero1152} 1152w, ${dishHero1800} 1800w`}
            sizes={ABOUT_HERO_IMAGE_SIZES}
            width={1000}
            height={1000}
            alt="نمای بالا از یک ظرف آزمایشگاهی بزرگ؛ سه شخصیت آرویکا کنار پنل شیشه‌ای، لوله‌های آزمایش و میکروسکوپ"
            fetchPriority="high"
          />
        </figure>
      </section>

      {/* Meet the founders, without changing the existing About journey. */}
      <EnergySectionDivider isStatic={isStatic} />
      <section className="about-founders" aria-labelledby="about-founders-title">
        <header className="about-lab__heading about-reveal" data-about-reveal>
          <p className="about-lab__kicker about-lab__kicker--center">آشنایی با تیم آرویکا</p>
          <h2 id="about-founders-title">دو بنیان‌گذار، <span>یک هدف مشترک</span></h2>
          <p>
            آرویکا از همکاری دو دانشجو شکل گرفت؛ پیوند دانش علوم آزمایشگاهی و میکروبیولوژی با فناوری و هوش مصنوعی،
            با تمرکز بر ساخت راهکارهای دیجیتال برای آزمایشگاه‌ها.
          </p>
        </header>
        <div className="about-founders__grid">
          {FOUNDERS.map((founder) => (
            <article key={founder.id} className={`about-founders__card about-founders__card--${founder.id} about-reveal`} data-about-reveal>
              <div className="about-founders__orbit" aria-hidden="true">
                <div className="about-founders__portrait">
                  <img src={founderPortraits} alt="" width={1200} height={472} loading="lazy" decoding="async" />
                </div>
              </div>
              <div className="about-founders__content">
                <span className="about-founders__role">{founder.role}</span>
                <h3>{founder.name}</h3>
                <span className="about-founders__english" dir="ltr">{founder.englishName}</span>
                <p className="about-founders__education">تحصیلات: {founder.education}</p>
                <p>{founder.bio}</p>
                <ul className="about-founders__tags">
                  {founder.interests.map((interest) => <li key={interest}>{interest}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <div className="about-founders__shared about-reveal" data-about-reveal>
          <span className="about-founders__shared-icon" aria-hidden="true">✦</span>
          <div>
            <h3>تخصص‌های متفاوت، مسئولیت مشترک</h3>
            <p>با شناخت گردش‌کار آزمایشگاه، انتخاب امکانات و دسترسی‌ها و راه‌اندازی مرحله‌ای شروع می‌کنیم. شیوه بازبینی و پشتیبانی بر اساس نیاز هر مجموعه در گفت‌وگوی نیازسنجی مشخص می‌شود.</p>
            <div className="about-founders__links">
              <a className="about-lab__link" href="/solutions/">شیوه همکاری و راه‌اندازی <ArrowUpLeft aria-hidden="true" size={16} /></a>
              <a className="about-lab__link" href="/contact/">گفت‌وگو با تیم آرویکا <ArrowLeft aria-hidden="true" size={16} /></a>
            </div>
          </div>
        </div>
      </section>

      {/* 2 · Two viewpoints */}
      <EnergySectionDivider isStatic={isStatic} />
      <section className="about-lab__views" aria-labelledby="about-views-title">
        <header className="about-lab__heading about-reveal" data-about-reveal>
          <p className="about-lab__kicker about-lab__kicker--center">دو زاویه دید</p>
          <h2 id="about-views-title">از دو مسیر، <span>به یک پرسش مشترک</span></h2>
          <p>
            چطور می‌توانیم فناوری را معنادارتر به کار بگیریم تا کارهای حوزه سلامت برای آینده آماده‌تر شوند؟ پاسخ ما
            از کنار هم گذاشتن دو نگاه شکل می‌گیرد؛ نگاهی که مسئله را در جهان زنده می‌فهمد و نگاهی که برای آن ابزار
            می‌سازد.
          </p>
        </header>

        <div className="about-lab__views-grid" data-about-reveal>
          <svg
            className="about-lab__connector"
            viewBox="0 0 400 140"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <linearGradient id="about-dish-connection">
                <stop stopColor="#55bfa9" />
                <stop offset=".5" stopColor="#849ae9" />
                <stop offset="1" stopColor="#9e7bfa" />
              </linearGradient>
            </defs>
            <path className="about-lab__connector-base" d="M 8 26 C 140 26, 160 116, 392 116" pathLength={1} />
            <path
              className="about-lab__connector-pulse"
              d="M 8 26 C 140 26, 160 116, 392 116"
              pathLength={1}
            />
          </svg>
          {VIEWPOINTS.map((view, i) => (
            <article
              key={view.id}
              className={`about-lab__view about-lab__view--${view.id} about-reveal`}
              style={{ '--about-delay': `${i * 140}ms` } as React.CSSProperties}
              data-about-reveal
            >
              <figure className="about-lab__dish about-lab__dish--small">
                <span className="about-lab__orbit about-lab__orbit--dotted" aria-hidden="true" />
                <img
                  src={view.src}
                  srcSet={view.srcSet}
                  sizes="(min-width: 7680px) and (min-height: 2160px) 680px, (min-width: 5120px) and (min-height: 1800px) 595px, (min-width: 3840px) and (min-height: 1400px) 510px, (min-width: 3200px) and (min-height: 1200px) 442px, (min-width: 2560px) and (min-height: 900px) 391px, (max-width: 767px) min(72vw, 300px), 340px"
                  width={720}
                  height={720}
                  alt={view.alt}
                  loading="lazy"
                />
              </figure>
              <div className="about-lab__view-copy">
                <span className="about-lab__index">{view.index}</span>
                <h3>{view.title}</h3>
                <p>{view.body}</p>
                <ul>
                  {view.points.map((point) => (
                    <li key={point}>
                      <Check aria-hidden="true" size={14} strokeWidth={2.6} />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3 · Vision: three glass research stations */}
      <EnergySectionDivider isStatic={isStatic} />
      <section className="about-lab__vision" aria-labelledby="about-vision-title">
        <header className="about-lab__heading about-reveal" data-about-reveal>
          <p className="about-lab__kicker about-lab__kicker--center">چشم‌انداز ما</p>
          <h2 id="about-vision-title">زیرساختی که با نیازهای فردا <span>رشد کند</span></h2>
          <p>
            هدف ما ساخت پایه‌ای هوشمند برای آینده خدمات سلامت است؛ زیرساختی که بتواند در گذر زمان، به نیازهای متفاوت
            آزمایشگاه‌ها، کلینیک‌ها و دیگر مجموعه‌های سلامت پاسخ دهد.
          </p>
        </header>

        <div className="about-lab__bench" data-about-reveal>
          <svg
            className="about-vision-flow"
            viewBox="0 0 1000 120"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <linearGradient id="about-vision-flow-gradient">
                <stop stopColor="#5695e8" />
                <stop offset=".5" stopColor="#9e7bfa" />
                <stop offset="1" stopColor="#55bfa9" />
              </linearGradient>
            </defs>
            <path
              d="M 0 28 C 175 28, 320 88, 500 88 S 825 28,1000 28"
              stroke="url(#about-vision-flow-gradient)"
            />
          </svg>
          <ol className="about-lab__milestones" aria-label="مراحل چشم‌انداز آرویکا">
            {MILESTONES.map((milestone, i) => (
              <li
                key={milestone.number}
                className="about-lab__milestone about-reveal"
                data-about-reveal
                style={{ '--about-delay': `${i * 80}ms` } as React.CSSProperties}
              >
                <figure className="about-vision-module" aria-hidden="true">
                  <img
                    src={milestone.image}
                    srcSet={milestone.srcSet}
                    sizes="(min-width: 7680px) and (min-height: 2160px) 760px, (min-width: 5120px) and (min-height: 1800px) 665px, (min-width: 3840px) and (min-height: 1400px) 570px, (min-width: 3200px) and (min-height: 1200px) 494px, (min-width: 2560px) and (min-height: 900px) 437px, (max-width: 767px) 43vw, (max-width: 1279px) 30vw, 380px"
                    width={800}
                    height={533}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
                <span className="about-vision-step">مرحله {milestone.number}</span>
                <div className="about-lab__milestone-copy">
                  <h3>{milestone.title}</h3>
                  <p>{milestone.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="about-lab__closing about-reveal" data-about-reveal>
          <p>از مجموعه‌های کوچک تا سازمان‌های بزرگ‌تر، آینده را با نگاه باز و قدم‌های سنجیده می‌سازیم.</p>
          <a className="about-lab__button about-lab__button--light" href="/contact/">
            <span>با ما در تماس باشید</span>
            <ArrowLeft aria-hidden="true" size={18} />
          </a>
        </div>
      </section>
    </main>
  );
};

