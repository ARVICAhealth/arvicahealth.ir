import React, { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  Check,
  ClipboardCheck,
  FlaskConical,
  Plus,
  ScanSearch,
  Send,
  SquareCheckBig,
} from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import type { EcosystemProductId } from '../config/ecosystemConfig';
import clinic from '../assets/products/lab-orbit/clinic-380.webp';
import towers from '../assets/products/lab-orbit/towers-360.webp';
import labBuilding from '../assets/products/lab-orbit/lab-building-420.webp';
import microscope from '../assets/products/lab-orbit/microscope-220.webp';
import dashboard from '../assets/products/lab-orbit/dashboard-480.webp';
import terminal from '../assets/products/lab-orbit/terminal-220.webp';
import kiosk from '../assets/products/lab-orbit/kiosk-300.webp';
import plant from '../assets/products/lab-orbit/plant-140.webp';
import agentPatient180 from '../assets/products/lab-orbit/agent-patient-180.webp';
import agentPatient320 from '../assets/products/lab-orbit/agent-patient-320.webp';
import agentReception180 from '../assets/products/lab-orbit/agent-reception-180.webp';
import agentReception320 from '../assets/products/lab-orbit/agent-reception-320.webp';
import agentManager180 from '../assets/products/lab-orbit/agent-manager-180.webp';
import agentManager320 from '../assets/products/lab-orbit/agent-manager-320.webp';
import agentTechnician180 from '../assets/products/lab-orbit/agent-technician-180.webp';
import agentTechnician320 from '../assets/products/lab-orbit/agent-technician-320.webp';
import './ProductsPage.css';

interface ProductsPageProps {
  theme: ThemeMode;
  isStatic: boolean;
  onExploreProduct: (productId: EcosystemProductId) => void;
  onRequestDemo: () => void;
}

/* ---------- hero orbit geometry (SVG viewBox 1000 × 800) ---------- */

const ORBIT_CENTER = { x: 520, y: 400 };
const RINGS = [
  { rx: 620, ry: 235, rot: -17 },
  { rx: 560, ry: 165, rot: -9 },
  { rx: 590, ry: 300, rot: -25 },
];

/** Things riding the rings: four agents and five glass beads. `theta` in degrees. */
const RIDERS: { kind: 'agent' | 'bead'; ring: number; theta: number; speed: number; src?: string; size?: number }[] = [
  { kind: 'agent', ring: 0, theta: 214, speed: 4.2, src: agentPatient180 },
  { kind: 'agent', ring: 1, theta: 300, speed: 5.0, src: agentReception180 },
  { kind: 'agent', ring: 2, theta: 150, speed: 3.6, src: agentManager180 },
  { kind: 'agent', ring: 0, theta: 28, speed: 4.2, src: agentTechnician180 },
  { kind: 'bead', ring: 1, theta: 236, speed: 5.0, size: 6 },
  { kind: 'bead', ring: 0, theta: 92, speed: 4.2, size: 8.5 },
  { kind: 'bead', ring: 2, theta: 352, speed: 3.6, size: 5.5 },
  { kind: 'bead', ring: 1, theta: 66, speed: 5.0, size: 3.6 },
  { kind: 'bead', ring: 2, theta: 112, speed: 3.6, size: 4.6 },
];

function ringPoint(ring: number, thetaDeg: number) {
  const { rx, ry, rot } = RINGS[ring];
  const t = (thetaDeg * Math.PI) / 180;
  const p = (rot * Math.PI) / 180;
  const lx = rx * Math.cos(t);
  const ly = ry * Math.sin(t);
  return {
    x: ((ORBIT_CENTER.x + lx * Math.cos(p) - ly * Math.sin(p)) / 1000) * 100,
    y: ((ORBIT_CENTER.y + lx * Math.sin(p) + ly * Math.cos(p)) / 800) * 100,
    front: Math.sin(t) > 0,
    depth: Math.sin(t),
  };
}

function placeRider(el: HTMLElement, ring: number, theta: number) {
  const pt = ringPoint(ring, theta);
  el.style.left = `${pt.x}%`;
  el.style.top = `${pt.y}%`;
  el.style.zIndex = pt.front ? '5' : '1';
  el.style.setProperty('--po-depth', `${0.96 + pt.depth * 0.06}`);
}

/** Moves riders along the rings with requestAnimationFrame while the hero is on screen. */
function useOrbit(systemRef: React.RefObject<HTMLDivElement | null>, isStatic: boolean) {
  useEffect(() => {
    const system = systemRef.current;
    if (!system) return;
    const riders = Array.from(system.querySelectorAll<HTMLElement>('[data-rider]'));
    riders.forEach((el, i) => placeRider(el, RIDERS[i].ring, RIDERS[i].theta));

    const reduceMotion =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isStatic || reduceMotion) return;

    let frame = 0;
    let running = false;
    let last = 0;
    let elapsed = 0;
    const tick = (now: number) => {
      if (!running) return;
      if (last) elapsed += Math.min(now - last, 64) / 1000;
      last = now;
      riders.forEach((el, i) => {
        const r = RIDERS[i];
        placeRider(el, r.ring, r.theta + elapsed * r.speed);
      });
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (running) return;
      running = true;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    if (typeof IntersectionObserver === 'undefined') {
      start();
      return stop;
    }
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    observer.observe(system);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [systemRef, isStatic]);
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

/** Section 3: each agent with its own ring, next to the task tile it is working on. */
const CREW = [
  { id: 'patient', role: 'دستیار مراجع', task: 'پاسخ و راهنمایی گام بعد', src: agentPatient320, icon: SquareCheckBig },
  { id: 'manager', role: 'دستیار مدیر', task: 'گزارش مفهومی', src: agentManager320, icon: ScanSearch },
  { id: 'reception', role: 'دستیار پذیرش', task: 'بررسی درخواست', src: agentReception320, icon: ClipboardCheck },
  { id: 'technician', role: 'دستیار کارشناس آزمایشگاه', task: 'پیگیری کارهای منتخب', src: agentTechnician320, icon: FlaskConical },
] as const;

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

function RingSvg({ part }: { part: 'back' | 'front' }) {
  const clipId = `po-ring-clip-${part}`;
  return (
    <svg className={`prod-orbit__rings prod-orbit__rings--${part}`} viewBox="0 0 1000 800" aria-hidden="true">
      <defs>
        <linearGradient id={`po-ring-grad-${part}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c7a8ff" />
          <stop offset="0.5" stopColor="#9a6cf3" />
          <stop offset="1" stopColor="#b48cff" />
        </linearGradient>
        <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
          {part === 'back' ? <rect x="-400" y="-400" width="1800" height="800" /> : <rect x="-400" y="400" width="1800" height="800" />}
        </clipPath>
        <filter id={`po-ring-glow-${part}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {RINGS.map((ring, i) => (
        <g key={i} transform={`rotate(${ring.rot} ${ORBIT_CENTER.x} ${ORBIT_CENTER.y})`}>
          <g clipPath={`url(#${clipId})`}>
            <ellipse
              cx={ORBIT_CENTER.x}
              cy={ORBIT_CENTER.y}
              rx={ring.rx}
              ry={ring.ry}
              fill="none"
              stroke="#a27bff"
              strokeOpacity="0.45"
              strokeWidth="14"
              filter={`url(#po-ring-glow-${part})`}
            />
            <ellipse
              cx={ORBIT_CENTER.x}
              cy={ORBIT_CENTER.y}
              rx={ring.rx}
              ry={ring.ry}
              fill="none"
              stroke={`url(#po-ring-grad-${part})`}
              strokeWidth="7"
            />
            <ellipse
              cx={ORBIT_CENTER.x}
              cy={ORBIT_CENTER.y - 1.5}
              rx={ring.rx}
              ry={ring.ry}
              fill="none"
              stroke="#fff"
              strokeOpacity="0.55"
              strokeWidth="1.6"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

export const ProductsPage: React.FC<ProductsPageProps> = ({ theme, isStatic, onExploreProduct, onRequestDemo }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const systemRef = useRef<HTMLDivElement | null>(null);
  useRevealOnScroll(rootRef, isStatic);
  useOrbit(systemRef, isStatic);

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

        <div
          ref={systemRef}
          className="prod-orbit__system prod-reveal prod-reveal--zoom"
          data-prod-reveal
          role="img"
          aria-label="کره‌ای شیشه‌ای به‌عنوان پلتفرم آرویکا با حلقه‌های مداری و چهار شخصیت دستیار که دور آن می‌چرخند"
        >
          <RingSvg part="back" />
          <span className="prod-orbit__planet" aria-hidden="true" />
          <RingSvg part="front" />
          {RIDERS.map((rider, i) =>
            rider.kind === 'agent' ? (
              <span key={i} className="prod-orbit__rider prod-orbit__rider--agent" data-rider aria-hidden="true">
                <img src={rider.src} alt="" width={180} height={180} />
              </span>
            ) : (
              <span
                key={i}
                className="prod-orbit__rider prod-orbit__rider--bead"
                data-rider
                aria-hidden="true"
                style={{ '--po-bead': `${rider.size}%` } as React.CSSProperties}
              />
            ),
          )}
        </div>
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

        <div
          className="prod-orbit__stage prod-reveal"
          data-prod-reveal
          role="img"
          aria-label="سکوی شیشه‌ای پلتفرم با کلینیک، ساختمان‌ها، میکروسکوپ، داشبورد مدیریت، کیوسک پذیرش و شخصیت‌های دستیار"
        >
          <span className="prod-orbit__disc" aria-hidden="true">
            <span className="prod-orbit__disc-inner" />
          </span>
          <img className="prod-orbit__prop prod-orbit__prop--clinic" src={clinic} alt="" width={380} height={424} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--towers" src={towers} alt="" width={360} height={426} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--building" src={labBuilding} alt="" width={420} height={458} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--microscope" src={microscope} alt="" width={220} height={362} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--dashboard" src={dashboard} alt="" width={480} height={484} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--terminal" src={terminal} alt="" width={220} height={327} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--kiosk" src={kiosk} alt="" width={300} height={564} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--plant-a" src={plant} alt="" width={140} height={154} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--plant-b" src={plant} alt="" width={140} height={154} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--agent-a" src={agentPatient180} alt="" width={180} height={222} loading="lazy" />
          <img className="prod-orbit__prop prod-orbit__prop--agent-b" src={agentTechnician180} alt="" width={180} height={211} loading="lazy" />
          <span className="prod-orbit__orb prod-orbit__orb--a" aria-hidden="true" />
          <span className="prod-orbit__orb prod-orbit__orb--b" aria-hidden="true" />
          <span className="prod-orbit__orb prod-orbit__orb--c" aria-hidden="true" />
          <span className="prod-orbit__orb prod-orbit__orb--d" aria-hidden="true" />
          <span className="prod-orbit__orb prod-orbit__orb--e" aria-hidden="true" />
        </div>
      </section>

      {/* 3 · Product 02 — agents with their own rings around the task platform */}
      <section className="prod-orbit__product prod-orbit__product--agents" aria-labelledby="agents-title">
        <div className="prod-orbit__crew prod-reveal" data-prod-reveal>
          <span className="prod-orbit__deck" aria-hidden="true">
            <span className="prod-orbit__deck-inner" />
          </span>
          {CREW.map((agent, i) => {
            const Icon = agent.icon;
            return (
              <React.Fragment key={agent.id}>
                <span
                  className={`prod-orbit__tile prod-orbit__tile--${agent.id}`}
                  style={{ '--prod-delay': `${i * 420}ms` } as React.CSSProperties}
                  aria-hidden="true"
                >
                  <span className="prod-orbit__tile-card">
                    <Icon size={30} strokeWidth={1.9} />
                    <span className="prod-orbit__tile-done">
                      <Check size={11} strokeWidth={3.2} />
                    </span>
                  </span>
                  <span className="prod-orbit__tile-base">
                    <Check size={12} strokeWidth={3} />
                  </span>
                </span>
                <figure className={`prod-orbit__crew-agent prod-orbit__crew-agent--${agent.id}`}>
                  <span className="prod-orbit__halo prod-orbit__halo--back" aria-hidden="true" />
                  <img src={agent.src} alt="" width={320} height={320} loading="lazy" />
                  <span className="prod-orbit__halo prod-orbit__halo--front" aria-hidden="true" />
                  <figcaption>
                    <b>{agent.role}</b>
                    <span>{agent.task}</span>
                  </figcaption>
                </figure>
              </React.Fragment>
            );
          })}
          <p className="prod-orbit__crew-note">نمونه نمایشی؛ نقش‌ها و اقدام‌ها بر اساس طرح و امکانات فعال انتخاب می‌شوند.</p>
        </div>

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
            <div className="prod-orbit__mini prod-orbit__mini--bundle" aria-hidden="true">
              <span className="prod-orbit__mini-ring prod-orbit__mini-ring--a" />
              <span className="prod-orbit__mini-ring prod-orbit__mini-ring--b" />
              <span className="prod-orbit__mini-planet" />
              <span className="prod-orbit__mini-bead prod-orbit__mini-bead--a" />
              <span className="prod-orbit__mini-bead prod-orbit__mini-bead--b" />
              <span className="prod-orbit__mini-bead prod-orbit__mini-bead--c" />
              <span className="prod-orbit__mini-bead prod-orbit__mini-bead--d" />
              <img className="prod-orbit__mini-agent prod-orbit__mini-agent--a" src={agentPatient180} alt="" width={180} height={222} loading="lazy" />
              <img className="prod-orbit__mini-agent prod-orbit__mini-agent--b" src={agentReception180} alt="" width={180} height={149} loading="lazy" />
              <img className="prod-orbit__mini-agent prod-orbit__mini-agent--c" src={agentManager180} alt="" width={180} height={169} loading="lazy" />
              <img className="prod-orbit__mini-agent prod-orbit__mini-agent--d" src={agentTechnician180} alt="" width={180} height={211} loading="lazy" />
            </div>
            <h3>بسته کامل</h3>
            <p>دستیارها روی پلتفرم به گردش‌کارها متصل‌اند و بیشترین امکان اقدام را دارند.</p>
            <ul className="prod-orbit__tags">
              <li>پیشنهاد ما</li>
              <li>اتصال به گردش‌کار</li>
              <li>بیشترین امکان اقدام</li>
            </ul>
          </article>

          <div className="prod-orbit__joiner" aria-hidden="true">
            <span><Plus size={40} strokeWidth={3.4} /><ArrowRight size={40} strokeWidth={3.4} /></span>
            <span className="is-small"><Plus size={26} strokeWidth={3.4} /><ArrowRight size={26} strokeWidth={3.4} /></span>
          </div>

          <article
            className="prod-orbit__diagram prod-orbit__diagram--solo prod-reveal"
            data-prod-reveal
            style={{ '--prod-reveal-delay': '140ms' } as React.CSSProperties}
          >
            <div className="prod-orbit__mini prod-orbit__mini--solo" aria-hidden="true">
              <span className="prod-orbit__mini-ring prod-orbit__mini-ring--a" />
              <span className="prod-orbit__mini-ring prod-orbit__mini-ring--b" />
              <span className="prod-orbit__mini-planet" />
              <img className="prod-orbit__mini-agent prod-orbit__mini-agent--a" src={agentPatient180} alt="" width={180} height={222} loading="lazy" />
              <img className="prod-orbit__mini-agent prod-orbit__mini-agent--b" src={agentReception180} alt="" width={180} height={149} loading="lazy" />
              <img className="prod-orbit__mini-agent prod-orbit__mini-agent--c" src={agentManager180} alt="" width={180} height={169} loading="lazy" />
            </div>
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
        <div className="prod-orbit__horizon-scene" aria-hidden="true">
          <span className="prod-orbit__stars" />
          <span className="prod-orbit__eclipse" />
          <span className="prod-orbit__hill" />
          <span className="prod-orbit__watchers">
            {[agentPatient180, agentReception180, agentManager180, agentTechnician180].map((src) => (
              <span key={src} className="prod-orbit__watcher">
                <img src={src} alt="" width={180} height={180} loading="lazy" />
                <img className="is-reflection" src={src} alt="" width={180} height={180} loading="lazy" />
              </span>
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
