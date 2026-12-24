import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen, Building2, CheckCircle2, ChevronLeft, Layers3, Linkedin, Mail, Send, X,
} from 'lucide-react';
import type { ThemeMode } from '../../config/heroConfig';
import type { SitePageId } from '../../config/sitePages';
import { getProductPath } from '../../config/routeParams';
import flask from '../../assets/team/flask.webp';
import { ArvicaLogoMark } from '../Navbar';
import './SiteFooter.css';

interface FooterLink {
  label: string;
  href?: string;
}

const groups: { title: string; icon: typeof BookOpen; links: FooterLink[] }[] = [
  {
    title: 'در صفحه اصلی', icon: BookOpen,
    links: [
      { label: 'پلتفرم و دستیارهای هوشمند', href: '/#ecosystem' },
      { label: 'راهکارهای آزمایشگاه و مراکز درمانی', href: '/#solutions' },
      { label: 'پایه هوشمند برای آینده', href: '/#character-team' },
      { label: 'پرسش‌های متداول', href: '/#faq' },
    ],
  },
  {
    title: 'صفحات سایت', icon: Building2,
    links: [
      { label: 'محصولات', href: '/products/' },
      { label: 'راهکارها', href: '/solutions/' },
      { label: 'درباره آرویکا', href: '/about/' },
      { label: 'تماس با ما', href: '/contact/' },
    ],
  },
  {
    title: 'محصولات', icon: Layers3,
    links: [
      { label: 'پلتفرم آزمایشگاهی', href: getProductPath('arvica-lab') },
      { label: 'دستیاران هوشمند', href: getProductPath('ai-agents') },
    ],
  },
];

const socials = [
  { label: 'لینکدین', icon: Linkedin, href: 'https://www.linkedin.com/company/arvicahealth', external: true },
  { label: 'ایمیل', icon: Mail, href: '/contact/', external: false },
];
const policies: { label: string; href: string; page: SitePageId }[] = [
  { label: 'حریم خصوصی', href: '/privacy/', page: 'privacy' },
  { label: 'شرایط استفاده', href: '/terms/', page: 'terms' },
  { label: 'سیاست کوکی‌ها', href: '/cookies/', page: 'cookies' },
];

function FooterDecoration() {
  return (
    <div className="site-footer__decoration" aria-hidden="true">
      <svg className="site-footer__waves" viewBox="0 0 1774 440" preserveAspectRatio="none">
        <defs>
          <linearGradient id="footer-wave-top" x2="0" y2="1">
            <stop stopColor="var(--footer-wave)" />
            <stop offset="1" stopColor="var(--footer-wave)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="footer-wave-bottom" x2="0" y2="1">
            <stop stopColor="var(--footer-wave)" />
            <stop offset="1" stopColor="var(--footer-wave)" stopOpacity=".15" />
          </linearGradient>
          <linearGradient id="footer-wave-shine">
            <stop stopColor="var(--footer-dna)" stopOpacity="0" />
            <stop offset=".11" stopColor="var(--footer-dna)" />
            <stop offset=".29" stopColor="var(--footer-dna)" stopOpacity="0" />
            <stop offset=".46" stopColor="var(--footer-dna)" stopOpacity=".72" />
            <stop offset=".56" stopColor="var(--footer-dna)" stopOpacity="0" />
            <stop offset=".92" stopColor="var(--footer-dna)" />
            <stop offset="1" stopColor="var(--footer-dna)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 124C93 24 170-9 273 18c91 24 126 76 244 66 137-11 213-77 303-51 106 31 127 93 266 76 145-17 261 7 405-20 95-18 122-89 283-55V0H0Z" />
        <path d="M0 350c120-53 229 31 382 39 258 13 689-38 978-16 161 12 276-36 414-120v187H0Z" />
      </svg>
      <img className="site-footer__flask" src={flask} alt="" width="79" height="99" loading="lazy" />
      <svg className="site-footer__dna" viewBox="0 0 120 300" fill="none">
        <path d="M22 18 95 0M13 39l86-23M15 60l81-22M25 78l57-16m-43 32 25-7m-36 48 45-12m-57 34 71-19m-77 42 86-24m-85 46 87-24m-79 44 73-21m-56 38 41-11" stroke="currentColor" strokeWidth="4" />
        <path d="M37-14C-53 87 142 119 93 214c-16 33-41 52-70 80M87-18C162 68-32 117 18 216c14 27 37 48 61 69" stroke="currentColor" strokeWidth="6" />
      </svg>
    </div>
  );
}

// The newsletter form stays hidden until a verified sending address exists.
const NEWSLETTER_LIVE = false;

function FooterLinks({ links }: { links: { label: string; href?: string }[] }) {
  return (
    <ul>
      {links.map(({ label, href }) => (
        <li key={label}>
          {href ? (
            <a href={href}><ChevronLeft aria-hidden="true" />{label}</a>
          ) : (
            <span aria-disabled="true"><ChevronLeft aria-hidden="true" />{label}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SiteFooter({ theme, onNavigatePage }: { theme: ThemeMode; onNavigatePage: (page: SitePageId) => void }) {
  const isDark = theme === 'dark';
  const [newsletterConfirmationOpen, setNewsletterConfirmationOpen] = useState(false);
  // On small phones the link groups fold into tappable sections to keep the footer short.
  const [compactGroups, setCompactGroups] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 560px)');
    const sync = () => setCompactGroups(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  const newsletterDialogRef = useRef<HTMLElement>(null);

  const handleNewsletterSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNewsletterConfirmationOpen(true);
    event.currentTarget.reset();
  };

  useEffect(() => {
    if (!newsletterConfirmationOpen) return undefined;

    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusFrame = window.requestAnimationFrame(() => {
      newsletterDialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setNewsletterConfirmationOpen(false);
        return;
      }
      if (event.key !== 'Tab' || !newsletterDialogRef.current) return;
      const focusable = Array.from(newsletterDialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        newsletterDialogRef.current.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !newsletterDialogRef.current.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !newsletterDialogRef.current.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [newsletterConfirmationOpen]);

  return (
    <footer id="site-footer" className="site-footer" dir="rtl" data-theme={theme}>
      <FooterDecoration />
      <div className="site-footer__inner">
        <div className="site-footer__grid">
          <div className="site-footer__newsletter">
            <h2>آینده آزمایشگاه را با هم بسازیم</h2>
            {NEWSLETTER_LIVE ? (
              <>
            <p>بخش خبرنامه هنوز فعال نیست؛ این فرم در نسخه فعلی فقط یک پیش‌نمایش است.</p>
            <form method="post" autoComplete="off" aria-label="پیش‌نمایش خبرنامه آرویکا" onSubmit={handleNewsletterSubmit}>
              <div className="site-footer__email">
                <input type="email" autoComplete="off" aria-label="آدرس ایمیل برای پیش‌نمایش خبرنامه" placeholder="آدرس ایمیل شما ..." required />
                <button type="submit" aria-label="بررسی پیش‌نمایش خبرنامه"><Send size={22} aria-hidden="true" /></button>
              </div>
            </form>
              </>
            ) : (
              <>
                <p>برای گفت‌وگو درباره نیاز مجموعه‌تان، از صفحه تماس با ما در ارتباط باشید.</p>
                <a
                  className="site-footer__cta"
                  href="/contact/"
                  onClick={(event) => {
                    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    onNavigatePage('contact');
                  }}
                >
                  تماس با ما
                  <ChevronLeft aria-hidden="true" />
                </a>
              </>
            )}
          </div>
          {groups.map(({ title, icon: Icon, links }) => (
            <nav className={`site-footer__group${compactGroups ? ' is-compact' : ''}`} aria-label={title} key={title}>
              {compactGroups ? (
                <details>
                  <summary><h2><Icon aria-hidden="true" />{title}<ChevronLeft className="site-footer__fold" aria-hidden="true" /></h2></summary>
                  <FooterLinks links={links} />
                </details>
              ) : (
                <>
              <h2><Icon aria-hidden="true" />{title}</h2>
              <FooterLinks links={links} />
                </>
              )}
            </nav>
          ))}
          <div className="site-footer__brand">
            <a href="/" className="site-footer__wordmark" aria-label="ARVICA Health" lang="en" dir="ltr">
              <ArvicaLogoMark />
              <span aria-hidden="true">ARVICA<small>Health</small></span>
            </a>
            <p>زیرساخت دیجیتال و دستیارهای هوشمند،<br />متناسب با مسیر هر مجموعه.</p>
            <div className="site-footer__social" dir="ltr">
              {socials.map(({ label, icon: Icon, href, external }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={external ? 'آرویکا در لینکدین' : 'فرم تماس با آرویکا'}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                >
                  <Icon size={20} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="site-footer__bottom">
          <svg className="site-footer__bottom-line" viewBox="0 0 1516 56" preserveAspectRatio="none" aria-hidden="true">
            <path d="M1 35Q24 2 59 2H656C705 2 700 42 738 42H778C816 42 811 2 860 2H1457Q1492 2 1515 35" vectorEffect="non-scaling-stroke" />
          </svg>
          <ul className="site-footer__policies" aria-label="سیاست‌ها">
            {policies.map(({ label, href, page }) => (
              <li key={label}>
                <a href={href} onClick={(event) => { if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onNavigatePage(page); }}>{label}</a>
              </li>
            ))}
          </ul>
          <a href="/" className="site-footer__bottom-mark" aria-label="ARVICA Health"><ArvicaLogoMark /></a>
          <p className="site-footer__copyright">© سلامت هوشمند آرویکا. تمامی حقوق محفوظ است.</p>
        </div>
      </div>
      {newsletterConfirmationOpen && createPortal(
        <div className="site-footer__modal-backdrop" data-theme={theme} onMouseDown={(event) => {
          if (event.target === event.currentTarget) setNewsletterConfirmationOpen(false);
        }}>
          <section
            ref={newsletterDialogRef}
            aria-labelledby="footer-newsletter-title"
            aria-describedby="footer-newsletter-message"
            aria-modal="true"
            role="dialog"
            className="site-footer__modal"
            dir="rtl"
          >
            <button data-autofocus className="site-footer__modal-close" data-signature-icon="true" type="button" onClick={() => setNewsletterConfirmationOpen(false)} aria-label="بستن پیام">
              <X aria-hidden="true" />
            </button>
            <CheckCircle2 className="site-footer__modal-icon" aria-hidden="true" />
            <h2 id="footer-newsletter-title">از همراهی شما سپاسگزاریم</h2>
            <p id="footer-newsletter-message">خبرنامه هنوز فعال نیست؛ ایمیل شما ارسال یا ذخیره نشد.</p>
            <button className="site-footer__modal-confirm" data-signature-button="primary" type="button" onClick={() => setNewsletterConfirmationOpen(false)}>متوجه شدم</button>
          </section>
        </div>,
        document.body
      )}
    </footer>
  );
}
