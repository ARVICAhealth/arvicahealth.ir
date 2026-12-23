import { useId, type CSSProperties } from 'react';
import brandMark from '../assets/brand/arvica-mark-256.webp';
import './ProductOptionsComparison.css';

/** Illustrative workflow schematic. Connections and assistant roles depend on the selected plan. */
export function ProductOptionsComparison() {
  const gradientId = useId();
  return (
    <>
      <header className="bundle-intro">
        <p><span aria-hidden="true"></span> نحوه استفاده از محصولات <span aria-hidden="true"></span></p>
        <h2 id="pair-title">کنار هم، <strong>یا جداگانه</strong></h2>
        <div>ترکیب محصولات آرویکا با توجه به نیاز و زیرساخت مجموعه شما انتخاب می‌شود.</div>
      </header>
      <div className="bundle-grid">
        <article className="bundle-card bundle-card--connected">
          <header className="bundle-card-head">
            <div><small>پلتفرم + دستیارهای هوشمند</small><h3>بسته کامل</h3></div>
            <span className="bundle-badge"><svg focusable="false" aria-hidden="true" viewBox="0 0 24 24"><path d="m12 3 2.4 5 5.6.8-4 3.9.9 5.5L12 15.6l-4.9 2.6.9-5.5-4-3.9 5.6-.8Z"/></svg> پیشنهاد ما</span>
          </header>
          <div className="bundle-scene" role="img" aria-label="نمای شماتیک پلتفرم آرویکا با اتصال قابل‌پیکربندی دستیارهای مراجعان، پذیرش، کارشناسان و مدیریت؛ بر اساس طرح و امکانات فعال">
            <svg focusable="false" className="bundle-connectors" aria-hidden="true" viewBox="0 0 500 253" preserveAspectRatio="none" style={{'--bundle-stroke': `url(#${gradientId})`} as CSSProperties}>
             <defs><linearGradient id={gradientId}><stop stopColor="#8364e7"/><stop offset="1" stopColor="#79d4c6"/></linearGradient></defs>
             <path d="M91 34 H128 Q140 34 140 46 V72 Q140 80 160 80 H204" />
             <path d="M409 34 H372 Q360 34 360 46 V72 Q360 80 340 80 H296"/>
             <path d="M91 218 H128 Q140 218 140 205 V175 Q140 165 160 165 H205"/>
             <path d="M409 218 H372 Q360 218 360 205 V175 Q360 165 340 165 H296"/>
             <g><circle cx="140" cy="60" r="3.5"/><circle cx="360" cy="58" r="3.5"/><circle cx="140" cy="187" r="3.5"/><circle cx="360" cy="189" r="3.5"/></g>
            </svg>
            <div className="bundle-role patient"><i><svg focusable="false" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg></i><span>مراجع</span></div>
            <div className="bundle-role reception"><i><svg focusable="false" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 3v6m8-6v6M4 11h16m-12 4h2m4 0h2"/></svg></i><span>پذیرش</span></div>
            <div className="bundle-role laboratory"><i><svg focusable="false" viewBox="0 0 24 24"><path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3m-6 12h8"/></svg></i><span>کارشناسان</span></div>
            <div className="bundle-role manager"><i><svg focusable="false" viewBox="0 0 24 24"><path d="M4 5v15h16M9 15v-3m4 3V9m4 6V5"/></svg></i><span>مدیریت</span></div>
            <div className="bundle-base"></div>
            <div className="bundle-mini-app">
              <div className="bundle-mini-top"><img src={brandMark} width={14} height={14} alt="" loading="lazy" /> <span>پلتفرم آرویکا</span><b>•••</b></div>
              <div className="bundle-mini-body">
                <div className="bundle-mini-sidebar"><i></i><i></i><i></i><i></i></div>
                <div className="bundle-mini-main">
                 <div className="bundle-mini-title">گردش‌کارهای آزمایشگاه</div>
                 <div className="bundle-mini-metrics"><span>پذیرش</span><span>پیگیری</span><span>مدیریت</span></div>
                 <div className="bundle-mini-table"><div><b></b><i></i><em></em></div><div><b></b><i></i><em></em></div><div><b></b><i></i><em></em></div></div>
                 <div className="bundle-mini-caption"><i></i> اتصال ماژول‌های فعال</div>
                </div>
              </div>
            </div>
          </div>
          <p className="bundle-diagram-note">نمای شماتیک؛ نقش‌ها و اتصال‌ها بر اساس طرح انتخابی فعال می‌شوند.</p>
          <p className="bundle-desc">دستیارها روی پلتفرم به گردش‌کارها متصل‌اند و بیشترین امکان اقدام را دارند.</p>
          <ul className="bundle-tags"><li>اتصال به گردش‌کار</li><li>بیشترین امکان اقدام</li></ul>
        </article>
        <article className="bundle-card bundle-card--separate">
          <header className="bundle-card-head"><div><small>یک محصول به انتخاب شما</small><h3>هر کدام به‌تنهایی</h3></div><span className="bundle-badge muted">انتخاب مستقل</span></header>
          <div className="bundle-options">
            <div className="bundle-option">
             <div className="bundle-option-graphic" aria-hidden="true"><div className="option-screen"><span></span><i></i><i></i><i></i><b></b></div><div className="option-screen-stand"></div></div>
             <div className="bundle-option-copy"><div><b>پلتفرم مستقل</b><span aria-hidden="true">۰۱</span></div><p>پایه دیجیتال آزمایشگاه، بدون نیاز به دستیار هوشمند.</p></div>
            </div>
            <div className="bundle-or"><span></span> یا <span></span></div>
            <div className="bundle-option">
              <div className="bundle-option-graphic option-assistant" aria-hidden="true"><div className="option-site"><span></span><i></i><i></i></div><div className="option-bubble"><svg focusable="false" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8m-8 3h5"/></svg></div></div>
              <div className="bundle-option-copy"><div><b>دستیار کنار سایت فعلی</b><span aria-hidden="true">۰۲</span></div><p>پس از بررسی تناسب؛ با دامنه امکانات محدودتر.</p></div>
            </div>
          </div>
          <p className="bundle-diagram-note">نیازی به انتخاب هر دو محصول نیست.</p>
          <p className="bundle-desc">پلتفرم به‌تنهایی پایه‌ای کامل است؛ دستیارها هم پس از بررسی تناسب، کنار وب‌سایت فعلی با امکانات محدودتر.</p>
          <ul className="bundle-tags"><li>پلتفرم مستقل</li><li>دستیار کنار سایت فعلی</li></ul>
        </article>
      </div>
    </>
  );
}
