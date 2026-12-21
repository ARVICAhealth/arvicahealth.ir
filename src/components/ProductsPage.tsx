import React, { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowUpLeft,
  BarChart3,
  Bell,
  Check,
  ClipboardCheck,
  MessageCircle,
  MessagesSquare,
  Send,
  Zap,
} from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import type { EcosystemProductId } from '../config/ecosystemConfig';
import planet860 from '../assets/products/lab-orbit/planet-860.webp';
import planet560 from '../assets/products/lab-orbit/planet-560.webp';
import disc970 from '../assets/products/lab-orbit/platform-disc-970.webp';
import disc640 from '../assets/products/lab-orbit/platform-disc-640.webp';
import labBuilding from '../assets/products/lab-orbit/lab-building-420.webp';
import kiosk from '../assets/products/lab-orbit/kiosk-300.webp';
import dashboard from '../assets/products/lab-orbit/dashboard-480.webp';
import agentPatient320 from '../assets/products/lab-orbit/agent-patient-320.webp';
import agentPatient180 from '../assets/products/lab-orbit/agent-patient-180.webp';
import agentReception320 from '../assets/products/lab-orbit/agent-reception-320.webp';
import agentReception180 from '../assets/products/lab-orbit/agent-reception-180.webp';
import agentManager320 from '../assets/products/lab-orbit/agent-manager-320.webp';
import agentManager180 from '../assets/products/lab-orbit/agent-manager-180.webp';
import agentTechnician320 from '../assets/products/lab-orbit/agent-technician-320.webp';
import agentTechnician180 from '../assets/products/lab-orbit/agent-technician-180.webp';
import './ProductsPage.css';

interface ProductsPageProps {
  theme: ThemeMode;
  isStatic: boolean;
  onExploreProduct: (productId: EcosystemProductId) => void;
  onRequestDemo: () => void;
}

/** The four assistant characters. Each is its own transparent layer. */
const AGENTS = [
  {
    id: 'patient',
    role: 'دستیار مراجع',
    small: agentPatient180,
    large: agentPatient320,
    task: 'پاسخ به پرسش و روشن کردن گام بعد',
    icon: MessageCircle,
  },
  {
    id: 'reception',
    role: 'دستیار پذیرش',
    small: agentReception180,
    large: agentReception320,
    task: 'بررسی درخواست و آماده کردن پیش‌نویس پاسخ',
    icon: ClipboardCheck,
  },
  {
    id: 'manager',
    role: 'دستیار مدیر',
    small: agentManager180,
    large: agentManager320,
    task: 'آماده‌سازی گزارش مفهومی برای تصمیم',
    icon: BarChart3,
  },
  {
    id: 'technician',
    role: 'دستیار کارشناس آزمایشگاه',
    small: agentTechnician180,
    large: agentTechnician320,
    task: 'یادآوری و پیگیری کارهای منتخب',
    icon: Bell,
  },
] as const;

const PLATFORM_INFO = [
  {
    label: 'چیست؟',
    text: 'پایه دیجیتال آزمایشگاه شما؛ از وب‌سایت و درگاه مراجع تا پذیرش و گردش‌کارهای منتخب مدیریتی، در یک بستر قابل پیکربندی.',
  },
  {
    label: 'برای چه کسانی؟',
    text: 'آزمایشگاه‌های بالینی و مراکزی که می‌خواهند حضور دیجیتال و مسیر پذیرش خود را منظم و قابل توسعه کنند؛ از مجموعه‌های کوچک تا بزرگ‌تر.',
  },
  {
    label: 'چرا این محصول؟',
    text: 'به‌جای ابزارهای پراکنده، پایه‌ای منسجم که بر اساس نیاز امروز شما پیکربندی می‌شود و برای همراهی دستیارهای هوشمند آماده است.',
  },
];

const PLATFORM_FEATURES = [
  'وب‌سایت و درگاه دیجیتال مراجع',
  'مسیر پذیرش منسجم‌تر',
  'پنل مدیریت و گردش‌کارهای منتخب',
  'ماژول‌ها بسته به امکانات طرح',
];

const AGENTS_INFO = [
  {
    label: 'چیست؟',
    text: 'دستیارهای هوش مصنوعی وظیفه‌محور که هر کدام برای نقشی مشخص در آزمایشگاه طراحی می‌شوند.',
  },
  {
    label: 'برای چه کسانی؟',
    text: 'مراجعان، کارکنان پذیرش، کارشناسان و مدیران؛ هر جا که کارهای تکراری وقت تیم را می‌گیرد.',
  },
  {
    label: 'چرا این محصول؟',
    text: 'فراتر از پاسخ دادن، در چارچوب دسترسی‌های تعریف‌شده اقدام می‌کنند و تصمیم‌های مهم همچنان با تیم شما می‌ماند.',
  },
];

const AGENTS_FEATURES = [
  'اقدام در چارچوب دسترسی‌های تعریف‌شده',
  'تأیید انسانی برای گام‌های حساس',
  'نقش‌ها متناسب با نیاز مجموعه',
  'اقدام‌ها بسته به امکانات فعال',
];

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

function InfoList({ items }: { items: { label: string; text: string }[] }) {
  return (
    <dl className="prod-orbit__info">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.text}</dd>
        </div>
      ))}
    </dl>
  );
}

function FeatureChips({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="prod-orbit__chips" aria-label={label}>
      {items.map((item) => (
        <li key={item}>
          <Check aria-hidden="true" size={14} strokeWidth={2.6} />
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
      {/* 1 · Hero: the platform planet with four assistants in orbit */}
      <section className="prod-orbit__hero" aria-labelledby="products-title">
        <div className="prod-orbit__hero-copy prod-reveal" data-prod-reveal>
          <p className="prod-orbit__kicker"><span aria-hidden="true" />محصولات آرویکا</p>
          <h1 id="products-title">
            یک پایه دیجیتال،
            <span>و دستیارهایی که کار را پیش می‌برند</span>
          </h1>
          <p className="prod-orbit__lede">
            پلتفرم دیجیتال آزمایشگاه، مرکز این مدار است و دستیارهای هوشمند دور آن کار می‌کنند. هر دو برای کنار هم بودن
            ساخته شده‌اند و هر کدام را می‌توان جداگانه هم به کار گرفت.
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

        <div
          className="prod-orbit__system prod-reveal prod-reveal--zoom"
          data-prod-reveal
          role="img"
          aria-label="کره‌ای شیشه‌ای به‌عنوان پلتفرم آرویکا و چهار شخصیت دستیار که در مدارهایی دور آن می‌چرخند"
        >
          <span className="prod-orbit__ring prod-orbit__ring--back" aria-hidden="true" />
          <span className="prod-orbit__ring prod-orbit__ring--back prod-orbit__ring--wide" aria-hidden="true" />
          <img
            className="prod-orbit__planet"
            src={planet860}
            srcSet={`${planet560} 560w, ${planet860} 860w`}
            sizes="(max-width: 767px) 62vw, 400px"
            width={860}
            height={860}
            alt=""
            fetchPriority="high"
          />
          <span className="prod-orbit__ring prod-orbit__ring--front" aria-hidden="true" />
          <span className="prod-orbit__ring prod-orbit__ring--front prod-orbit__ring--wide" aria-hidden="true" />
          <span className="prod-orbit__bead prod-orbit__bead--a" aria-hidden="true" />
          <span className="prod-orbit__bead prod-orbit__bead--b" aria-hidden="true" />
          <span className="prod-orbit__bead prod-orbit__bead--c" aria-hidden="true" />
          {AGENTS.map((agent, i) => (
            <span key={agent.id} className={`prod-orbit__orbiter prod-orbit__orbiter--${i + 1}`} aria-hidden="true">
              <span className="prod-orbit__orbiter-x">
                <img src={agent.small} alt="" width={180} height={180} />
              </span>
            </span>
          ))}
        </div>
      </section>

      {/* 2 · Product 01: Digital Lab Platform */}
      <section id="product-platform" className="prod-orbit__product" aria-labelledby="platform-title">
        <div className="prod-orbit__product-copy prod-reveal" data-prod-reveal>
          <span className="prod-orbit__index">محصول ۰۱</span>
          <h2 id="platform-title">پلتفرم دیجیتال آزمایشگاه</h2>
          <p className="prod-orbit__tagline">زیرساختی که آزمایشگاه شما را وارد مسیر دیجیتال می‌کند</p>
          <InfoList items={PLATFORM_INFO} />
          <FeatureChips items={PLATFORM_FEATURES} label="ویژگی‌های کلیدی پلتفرم" />
          <div className="prod-orbit__product-actions">
            <button type="button" className="prod-orbit__ghost" onClick={() => onExploreProduct('arvica-lab')}>
              جزئیات بیشتر <ArrowLeft aria-hidden="true" size={16} />
            </button>
            <a className="prod-orbit__link prod-orbit__link--small" href="/solutions/">
              ویژگی‌ها در صفحه راهکارها <ArrowUpLeft aria-hidden="true" size={15} />
            </a>
          </div>
        </div>

        <div
          className="prod-orbit__stage prod-reveal prod-reveal--zoom"
          data-prod-reveal
          role="img"
          aria-label="سکوی شیشه‌ای پلتفرم با ساختمان آزمایشگاه، کیوسک پذیرش، داشبورد مدیریت و شخصیت دستیار مراجع"
        >
          <span className="prod-orbit__stage-glow" aria-hidden="true" />
          <img
            className="prod-orbit__disc"
            src={disc970}
            srcSet={`${disc640} 640w, ${disc970} 970w`}
            sizes="(max-width: 767px) 92vw, 560px"
            width={970}
            height={716}
            alt=""
            loading="lazy"
          />
          <img className="prod-orbit__prop prod-orbit__prop--building" src={labBuilding} alt="" width={420} height={458} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--dashboard" src={dashboard} alt="" width={480} height={484} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--kiosk" src={kiosk} alt="" width={300} height={564} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--agent" src={agentPatient180} alt="" width={180} height={222} loading="lazy" />
          <span className="prod-orbit__pin prod-orbit__pin--web" aria-hidden="true">درگاه مراجع</span>
          <span className="prod-orbit__pin prod-orbit__pin--admission" aria-hidden="true">پذیرش</span>
          <span className="prod-orbit__pin prod-orbit__pin--admin" aria-hidden="true">پنل مدیریت</span>
        </div>
      </section>

      {/* 3 · Product 02: AI assistants that act */}
      <section className="prod-orbit__product prod-orbit__product--agents" aria-labelledby="agents-title">
        <div className="prod-orbit__product-copy prod-reveal" data-prod-reveal>
          <span className="prod-orbit__index">محصول ۰۲</span>
          <h2 id="agents-title">دستیارهای هوشمند آزمایشگاه</h2>
          <p className="prod-orbit__tagline prod-orbit__tagline--strong">
            فقط گفت‌وگو نمی‌کنند؛ <span>کار را پیش می‌برند</span>
          </p>
          <div className="prod-orbit__contrast" aria-label="تفاوت پاسخ دادن و اقدام کردن">
            <div>
              <MessagesSquare aria-hidden="true" size={18} />
              <b>یک چت‌بات معمولی</b>
              <span>پاسخ می‌دهد و همان‌جا می‌ماند.</span>
            </div>
            <div className="is-ours">
              <Zap aria-hidden="true" size={18} />
              <b>دستیار آرویکا</b>
              <span>پاسخ می‌دهد و کار را یک قدم جلو می‌برد.</span>
            </div>
          </div>
          <InfoList items={AGENTS_INFO} />
          <FeatureChips items={AGENTS_FEATURES} label="ویژگی‌های کلیدی دستیارها" />
          <div className="prod-orbit__product-actions">
            <button type="button" className="prod-orbit__ghost" onClick={() => onExploreProduct('ai-agents')}>
              جزئیات بیشتر <ArrowLeft aria-hidden="true" size={16} />
            </button>
            <a className="prod-orbit__link prod-orbit__link--small" href="/solutions/">
              ویژگی‌ها در صفحه راهکارها <ArrowUpLeft aria-hidden="true" size={15} />
            </a>
          </div>
        </div>

        <div className="prod-orbit__crew prod-reveal" data-prod-reveal>
          <span className="prod-orbit__crew-hub" aria-hidden="true">
            <img src={planet560} alt="" width={560} height={560} loading="lazy" />
          </span>
          <ul className="prod-orbit__agents" aria-label="نمونه‌ای از کارهایی که دستیارها انجام می‌دهند">
            {AGENTS.map((agent, i) => {
              const Icon = agent.icon;
              return (
                <li
                  key={agent.id}
                  className={`prod-orbit__agent prod-orbit__agent--${agent.id}`}
                  style={{ '--prod-delay': `${i * 160}ms` } as React.CSSProperties}
                >
                  <img src={agent.large} alt="" width={320} height={320} loading="lazy" />
                  <div className="prod-orbit__task">
                    <span className="prod-orbit__task-role">{agent.role}</span>
                    <span className="prod-orbit__task-text">
                      <Icon aria-hidden="true" size={15} />
                      {agent.task}
                    </span>
                    <span className="prod-orbit__task-done">
                      <Check aria-hidden="true" size={12} strokeWidth={3} /> انجام شد
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="prod-orbit__crew-note">
            نمونه نمایشی؛ نقش‌ها و اقدام‌های هر دستیار بر اساس طرح و امکانات فعال مجموعه انتخاب می‌شود.
          </p>
        </div>
      </section>

      {/* 4 · Together or separately */}
      <section className="prod-orbit__pair" aria-labelledby="pair-title">
        <header className="prod-orbit__heading prod-reveal" data-prod-reveal>
          <p className="prod-orbit__kicker prod-orbit__kicker--center">کنار هم یا جداگانه</p>
          <h2 id="pair-title">با هم <span>کامل‌ترند</span>، جدا هم کار می‌کنند</h2>
        </header>
        <div className="prod-orbit__pair-grid">
          <article className="prod-orbit__pair-card is-bundle prod-reveal" data-prod-reveal>
            <div className="prod-orbit__mini" aria-hidden="true">
              <span className="prod-orbit__mini-ring" />
              <img className="prod-orbit__mini-planet" src={planet560} alt="" width={560} height={560} loading="lazy" />
              {AGENTS.map((agent, i) => (
                <img key={agent.id} className={`prod-orbit__mini-agent prod-orbit__mini-agent--${i + 1}`} src={agent.small} alt="" width={180} height={180} loading="lazy" />
              ))}
            </div>
            <span className="prod-orbit__badge">پیشنهاد ما</span>
            <h3>بسته کامل</h3>
            <p>
              دستیارها روی پلتفرم آرویکا به گردش‌کارها متصل‌اند؛ برای همین بیشترین امکان اقدام را دارند و هر دو محصول
              یکدیگر را کامل می‌کنند.
            </p>
          </article>
          <span className="prod-orbit__plus" aria-hidden="true">+</span>
          <article
            className="prod-orbit__pair-card prod-reveal"
            data-prod-reveal
            style={{ '--prod-delay': '140ms' } as React.CSSProperties}
          >
            <div className="prod-orbit__mini prod-orbit__mini--split" aria-hidden="true">
              <img className="prod-orbit__mini-planet prod-orbit__mini-planet--alone" src={planet560} alt="" width={560} height={560} loading="lazy" />
              <span className="prod-orbit__mini-site">
                <img src={agentReception180} alt="" width={180} height={149} loading="lazy" />
              </span>
            </div>
            <h3>هر کدام به‌تنهایی</h3>
            <p>
              پلتفرم به‌تنهایی پایه‌ای کامل است. دستیارها هم پس از بررسی تناسب، کنار وب‌سایت فعلی شما با امکانات
              محدودتری به کار می‌آیند.
            </p>
          </article>
        </div>
      </section>

      {/* 5 · On the horizon (intentionally abstract) */}
      <section className="prod-orbit__horizon" aria-labelledby="horizon-title">
        <div className="prod-orbit__eclipse-wrap" aria-hidden="true">
          <span className="prod-orbit__stars" />
          <span className="prod-orbit__eclipse" />
          <span className="prod-orbit__hill" />
          <span className="prod-orbit__watchers">
            {AGENTS.map((agent) => (
              <img key={agent.id} src={agent.small} alt="" width={180} height={180} loading="lazy" />
            ))}
          </span>
        </div>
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
