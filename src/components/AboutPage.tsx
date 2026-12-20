import React from 'react';
import { ArrowLeft, ArrowUpLeft } from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import aboutHeroArt from '../assets/about/about-hero-brand.webp';
import disciplinesArt from '../assets/about/about-fields-brand.webp';
import visionArt from '../assets/about/about-vision-brand.webp';
import './AboutPage.css';

interface AboutPageProps {
  theme: ThemeMode;
  onRequestDemo: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ theme, onRequestDemo }) => (
  <main className={`about-page ${theme === 'dark' ? 'about-page--dark' : ''}`} dir="rtl">
    <div className="about-page__inner">
      <section className="about-hero" aria-labelledby="about-title">
        <div className="about-hero__copy">
          <p className="about-kicker"><span aria-hidden="true" /> درباره ما</p>
          <h1 id="about-title">
            دو دانشجو،<br />
            <span>یک افق برای آینده سلامت</span>
          </h1>
          <p className="about-hero__lede">
            ما دو دانشجو هستیم که دانش و علاقه‌مان به فناوری و هوش مصنوعی را با زیست‌شناسی پیوند می‌دهیم؛
            با این باور که کنار هم قرار گرفتن این دو نگاه، می‌تواند پایه‌ای برای زیرساخت دیجیتال آینده سلامت باشد.
          </p>
          <div className="about-hero__actions">
            <button type="button" className="about-button" onClick={onRequestDemo}>
              <span>درخواست دمو</span>
              <ArrowLeft aria-hidden="true" size={18} />
            </button>
            <a className="about-text-link" href="/products/">
              آشنایی با محصولات <ArrowUpLeft aria-hidden="true" size={17} />
            </a>
          </div>
          <p className="about-hero__signature"><span>فناوری</span><i aria-hidden="true">×</i><span>زیست‌شناسی</span><i aria-hidden="true">→</i><span>سلامت آینده</span></p>
        </div>
        <figure className="about-art about-hero__art">
          <img src={aboutHeroArt} alt="سه شخصیت آرویکا در حال همکاری کنار یک نمونه آزمایشگاهی و پنل شفاف" />
        </figure>
      </section>

      <section className="about-fields" aria-labelledby="about-fields-title">
        <div className="about-section-heading">
          <p className="about-kicker">دو زاویه دید</p>
          <h2 id="about-fields-title">از دو مسیر،<br className="about-mobile-break" /> به یک پرسش مشترک</h2>
          <p>چطور می‌توانیم فناوری را معنادارتر به کار بگیریم تا کارهای حوزه سلامت برای آینده آماده‌تر شوند؟</p>
        </div>
        <figure className="about-art about-fields__art">
          <img src={disciplinesArt} alt="شخصیت سبز آرویکا کنار نمونه آزمایشگاهی و شخصیت بنفش کنار پنل گردش‌کار" loading="lazy" />
        </figure>
        <div className="about-fields__notes">
          <article>
            <span className="about-index">۱ / فهم مسئله</span>
            <h3>نگاه زیست‌شناسی</h3>
            <p>شناخت جهان زنده و نیازهای سلامت، نقطه شروعی برای پرسیدن سؤال‌های درست است.</p>
          </article>
          <article>
            <span className="about-index">۲ / ساخت راه‌حل</span>
            <h3>نگاه فناوری و هوش مصنوعی</h3>
            <p>فناوری می‌تواند راه‌های تازه‌ای برای پیوند دادن اطلاعات، فرایندها و تصمیم‌های انسانی باز کند.</p>
          </article>
        </div>
      </section>

      <section className="about-vision" aria-labelledby="about-vision-title">
        <div className="about-vision__copy">
          <p className="about-kicker">چشم‌انداز ما</p>
          <h2 id="about-vision-title">زیرساختی که<br />با نیازهای فردا <span>رشد کند</span></h2>
          <p>
            هدف ما ساخت پایه‌ای هوشمند برای آینده خدمات سلامت است؛ زیرساختی که بتواند در گذر زمان،
            به نیازهای متفاوت آزمایشگاه‌ها، کلینیک‌ها و دیگر مجموعه‌های سلامت پاسخ دهد.
          </p>
          <p className="about-vision__closing">از مجموعه‌های کوچک تا سازمان‌های بزرگ‌تر، آینده را با نگاه باز و قدم‌های سنجیده می‌سازیم.</p>
          <a className="about-button about-button--light" href="/contact/">
            <span>با ما در تماس باشید</span>
            <ArrowLeft aria-hidden="true" size={18} />
          </a>
        </div>
        <figure className="about-art about-vision__art">
          <img src={visionArt} alt="شخصیت آبی آرویکا کنار سکوی دیجیتال چندبخشی با سه جایگاه به‌هم‌پیوسته" loading="lazy" />
        </figure>
        <div className="about-vision__steps" aria-label="مراحل چشم‌انداز آرویکا">
          <div><span>۰۱</span><b>فهم نیازهای سلامت</b></div>
          <i aria-hidden="true" />
          <div><span>۰۲</span><b>پیوند دانش و فناوری</b></div>
          <i aria-hidden="true" />
          <div><span>۰۳</span><b>ساخت زیرساخت آینده</b></div>
        </div>
      </section>
    </div>
  </main>
);
