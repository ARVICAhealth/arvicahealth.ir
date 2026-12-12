import { useEffect, useRef, useState } from 'react';
import './ARVICAHealthIRHomepageResponsive.css';
import './ARVICAHealthIRHomepageEnhancements.css';
import './ARVICAHealthIRHomepagePolish.css';
const agents = [{
  key: 'patient',
  name: 'دستیار بیمار',
  role: 'پاسخ‌گویی به پرسش‌های معمول',
  tone: 'mint',
  text: 'پاسخ پیشنهادی بر پایه محتوای تأییدشده آزمایشگاه؛ موارد نامطمئن به کارشناس ارجاع می‌شود.'
}, {
  key: 'reception',
  name: 'دستیار پذیرش',
  role: 'پشتیبانی از بررسی‌های پذیرش',
  tone: 'blue',
  text: 'چک‌لیست مفهومی برای مرور مراحل پذیرش؛ تصمیم نهایی با نیروی انسانی است.'
}, {
  key: 'manager',
  name: 'دستیار مدیر',
  role: 'مرور اطلاعات مدیریتی',
  tone: 'violet',
  text: 'نمایش نمونه‌ای از گزارش عملیاتی؛ اطلاعات این پیش‌نمایش ساختگی و صرفاً نمایشی است.'
}];
function Character({
  index,
  label,
  size = 'normal'
}: {
  index: number;
  label: string;
  size?: string;
}) {
  return <span className={`character character-${index} ${size}`} role="img" aria-label={label}><img src="https://storage.googleapis.com/storage.magicpath.ai/component-assets/482139923051319296/482139923051319297/083d80e7ea3fe9b05b9b2aa19ccd77e30c43647389f0ef350b8b6f08c01af321.png" alt="" /></span>;
}
function Arrow() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg>;
}

function InteractiveDemo({ active, agent }: { active: number; agent: (typeof agents)[number] }) {
  const questions = ['برای دریافت پاسخ معتبر از کجا شروع کنم؟', 'چه اطلاعاتی برای پیگیری لازم است؟', 'اگر پاسخ روشن نبود چه کنم؟'];
  const tickets = [{ id: '#A-014', title: 'پرسش درباره پیگیری پذیرش', description: 'اولویت معمول · مراجعه‌کننده نمونه', response: '«برای بررسی دقیق، لطفاً با اطلاعات پذیرش خود به بخش پیگیری مراجعه کنید. اگر نیاز به راهنمایی دارید، همکار پذیرش کمک می‌کند.»' }, { id: '#A-015', title: 'درخواست راهنمایی عمومی', description: 'اولویت معمول · مراجعه‌کننده نمونه', response: '«برای راهنمایی عمومی، لطفاً صفحه رسمی خدمات آزمایشگاه را ببینید یا با پذیرش تماس بگیرید.»' }];
  const [question, setQuestion] = useState(0);
  const [ticket, setTicket] = useState(0);
  const [ticketState, setTicketState] = useState('منتظر بازبینی نیروی انسانی');
  const [period, setPeriod] = useState('ماه');
  const metrics = period === 'هفته' ? ['۱۸', '۶', '۳'] : period === 'سه ماه' ? ['۲۴۶', '۳۸', '۱۱'] : ['۸۴', '۱۶', '۵'];
  if (active === 0) return <div className="interactive-role patient-demo"><div className="demo-meta"><span>نمایش نمونه · بدون اتصال به سامانه</span><span className="demo-state">پاسخ اطلاعاتی</span></div><div className="question-list" role="group" aria-label="پرسش‌های نمونه بیمار">{questions.map((q,i)=><button key={q} className={question===i?'question-chip selected':'question-chip'} aria-pressed={question===i} onClick={()=>setQuestion(i)}>{q}</button>)}</div><div className="conversation"><div className="message user-message"><small>مراجعه‌کننده نمونه</small><p>{questions[question]}</p></div><div className="message agent-message"><Character index={0} label="دستیار بیمار" size="tiny"/><div><small>دستیار بیمار · پاسخ پیشنهادی</small><p>{question===2?'اگر پاسخ در محتوای تأییدشده موجود نباشد، این گفتگو باید به کارشناس آزمایشگاه ارجاع شود.':'این نمونه به اطلاعات رسمی آزمایشگاه متصل نیست. برای پاسخ معتبر، از محتوای رسمی آزمایشگاه یا کارشناس آن استفاده کنید.'}</p></div></div></div><p className="simulation-note">پاسخ آزمایشی؛ مشاوره پزشکی یا دستور آماده‌سازی ارائه نمی‌کند.</p></div>;
  if (active === 1) return <div className="interactive-role reception-demo"><div className="demo-meta"><span>صندوق ورودی · داده کاملاً ساختگی</span><span className="demo-state" aria-live="polite">{ticketState}</span></div><div className="ticket-layout"><div className="ticket-list">{tickets.map((item,index)=><button key={item.id} className={ticket===index?'ticket-row selected':'ticket-row'} aria-pressed={ticket===index} onClick={()=>{setTicket(index);setTicketState('منتظر بازبینی نیروی انسانی');}}><span className="ticket-id">{item.id}</span><b>{item.title}</b><small>{item.description}</small></button>)}</div><div className="ticket-detail"><span className="tag">پیشنهاد دستیار · نیازمند بازبینی</span><h3>پاسخ پیشنهادی</h3><p>{tickets[ticket].response}</p><div className="checklist"><b>پیش از ارسال</b><span>✓ اطلاعات نمونه</span><span>✓ بدون اطلاعات پزشکی حساس</span></div><div className="ticket-actions"><button onClick={()=>setTicketState('بازبینی شد · هنوز ارسال نشده')}>بازبینی</button><button onClick={()=>setTicketState('تأیید نمونه · ثبت محلی')}>تأیید نمونه</button><button onClick={()=>setTicketState('پیشنهاد رد شد · ثبت محلی')}>رد پیشنهاد</button></div></div></div><p className="simulation-note">هیچ پاسخ یا تغییری به سامانه واقعی ارسال نمی‌شود؛ تصمیم با نیروی انسانی است.</p></div>;
  return <div className="interactive-role manager-demo"><div className="demo-meta"><span>داشبورد مدیریتی · داده ساختگی</span><span className="demo-state">صرفاً نمایشی</span></div><div className="manager-toolbar"><h3>نمای کلی عملیات</h3><div role="group" aria-label="بازه گزارش" className="period-switch">{['هفته','ماه','سه ماه'].map(x=><button key={x} aria-pressed={period===x} className={period===x?'selected':''} onClick={()=>setPeriod(x)}>{x}</button>)}</div></div><div className="kpi-grid">{['پذیرش نمونه','تیکت نمونه','نیازمند بازبینی'].map((label,i)=><div className="kpi-tile" key={label}><small>{label}</small><strong>{metrics[i]}</strong><span>داده نمایشی</span></div>)}</div><div className="trend-card"><div><b>روند نمونه</b><small>تغییر بازه، داده نمایشی را عوض می‌کند</small></div><div className="trend-bars" aria-label={`نمودار داده ساختگی برای ${period}`}>{[36,58,44,76,54,68,48].map((h,i)=><i key={i} style={{height:`${period==='هفته'?h*0.78:h}%`}}/>)}</div></div><div className="insight-note"><b>خلاصه آزمایشی</b><p>این فضای نمونه فقط ساختار گزارش را نشان می‌دهد؛ شاخص یا نتیجه واقعی شرکت نیست.</p></div></div>;
}

function WorkflowComparison() {
  const [side, setSide] = useState('arvica');
  const traditional=['تماس‌های تکراری برای پرسش‌های معمول','پیگیری دستی پرونده‌ها و پذیرش','تیکت‌های پراکنده و گزارش‌های جدا'];
  const assisted=['پشتیبانی مفهومی از پاسخ‌گویی اطلاعاتی','جریان دیجیتال برای مرور پذیرش','نمایش منظم‌تر گزارش‌ها و تیکت‌ها'];
  const rows=side==='traditional'?traditional:assisted;
  return <section className="section wrap comparison"><div className="section-heading"><span className="eyebrow">تغییر در شیوه کار</span><h2>از کارهای تکراری تا پشتیبانی منظم‌تر</h2><p>مقایسه کیفیِ جریان‌های مفهومی؛ بدون ادعای نتیجه یا بهبود عددی.</p></div><div className="comparison-story"><div className="comparison-toggle" role="group" aria-label="انتخاب جریان کاری"><button aria-pressed={side==='traditional'} className={side==='traditional'?'selected':''} onClick={()=>setSide('traditional')}>جریان سنتی</button><button aria-pressed={side==='arvica'} className={side==='arvica'?'selected':''} onClick={()=>setSide('arvica')}>جریان دیجیتال + دستیار</button></div><div className="comparison-visual"><div className={`paper-stack ${side}`} aria-hidden="true"><i/><i/><i/></div><div className="comparison-arrow">←</div><div className="flow-list" key={side}>{rows.map((r,i)=><div key={r} className="flow-row"><span>۰{i+1}</span><b>{r}</b><small>{side==='arvica'?'با بازبینی انسانی':'در مسیر نمونه'}</small></div>)}</div></div><p className="simulation-note">انتخاب دکمه‌ها فقط نحوه نمایش این مقایسه را تغییر می‌دهد.</p></div></section>;
}

function EcosystemInteraction() {
  const [node,setNode] = useState('platform');
  const details:Record<string,string>={platform:'وب‌سایت آزمایشگاه، نقطه ورود دیجیتال برای مراجعه‌کنندگان است؛ این طرح اتصال واقعی را نشان نمی‌دهد.',panels:'پنل‌های بیمار و همکار، سطوح مفهومی مرتبط با گردش کار آزمایشگاه هستند؛ اتصال و قابلیت‌های واقعی باید تأیید شوند.',patient:'دستیار بیمار برای پرسش‌های عمومی نمونه است؛ در اطلاعات نامطمئن باید ارجاع دهد.',reception:'دستیار پذیرش فقط پیش‌نویس پیشنهاد می‌کند؛ بررسی و تأیید با نیروی انسانی است.',manager:'دستیار مدیر، ساختار گزارش داده‌های نمونه را نشان می‌دهد؛ به داده واقعی متصل نیست.',staff:'نیروی انسانی مرجع بازبینی نهایی در تصمیم‌های حساس و ارسال پاسخ است.'};
  return <section className="section wrap ecosystem"><div className="section-heading"><span className="eyebrow">یک اکوسیستم مفهومی</span><h2>ارتباط روشن، دسترسی متناسب</h2><p>گره‌ها را انتخاب کنید تا نقش هر بخش را ببینید؛ این نمودار اتصال فنی را نمایش نمی‌دهد.</p></div><div className="ecosystem-map"><svg className="eco-svg" viewBox="0 0 900 330" preserveAspectRatio="none" aria-hidden="true"><path className="eco-desktop-path" d="M85 135 C220 45 330 55 440 145 S655 210 815 100"/><path className="eco-desktop-path" d="M85 185 C220 275 330 260 440 165 S655 70 815 180"/><path className="eco-desktop-path" d="M85 160 C220 160 330 160 440 155 S655 150 815 145"/><path className="eco-mobile-path" d="M75 70 C75 130 225 125 225 190 C225 250 75 255 75 320 C75 380 150 395 150 450 C150 500 150 530 150 560"/><circle cx="445" cy="155" r="5"/><circle cx="230" cy="160" r="4"/><circle cx="685" cy="145" r="4"/></svg><div className="eco-platform-stack"><button className={`eco-node platform-node ${node==='platform'?'active':''}`} onClick={()=>setNode('platform')} aria-pressed={node==='platform'}><span>01</span><b>وب‌سایت آزمایشگاه</b><small>نقطه ورود دیجیتال</small></button><button className={`eco-node panel-node ${node==='panels'?'active':''}`} onClick={()=>setNode('panels')} aria-pressed={node==='panels'}><span>02</span><b>پنل‌های آزمایشگاه</b><small>بیمار و همکار</small></button></div><div className="eco-agents">{agents.map((a,i)=><button key={a.key} className={`eco-agent ${a.tone} ${node===a.key?'active':''}`} onClick={()=>setNode(a.key)} aria-pressed={node===a.key}><Character index={i} label={a.name} size="small"/><b>{a.name}</b><small>نمایش مفهومی</small></button>)}</div><button className={`eco-center ${node==='staff'?'active':''}`} onClick={()=>setNode('staff')} aria-pressed={node==='staff'}><span className="brand-mark"><i/><i/><i/></span><b>بازبینی انسانی</b><small>در نقاط مهم</small></button><div className="eco-detail" aria-live="polite">{details[node]}</div><span className="concept-label">نمودار مفهومی · بدون اتصال زنده</span></div></section>;
}

function DemoRequestModal({ open, onClose }: { open:boolean; onClose:()=>void }) {
  const firstInput=useRef<HTMLInputElement>(null); const dialogRef=useRef<HTMLElement>(null); const previousFocus=useRef<HTMLElement|null>(null); const [submitted,setSubmitted]=useState(false);
  useEffect(()=>{if(!open){previousFocus.current?.focus();previousFocus.current=null;setSubmitted(false);return;} previousFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null; firstInput.current?.focus(); const handle=(e:KeyboardEvent)=>{if(e.key==='Escape'){onClose();return;} if(e.key==='Tab'&&dialogRef.current){const items=Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled])'));const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}; window.addEventListener('keydown',handle); return()=>window.removeEventListener('keydown',handle);},[open,onClose]);
  if(!open)return null;
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><section ref={dialogRef} className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={onClose} aria-label="بستن فرم">×</button>{submitted?<div className="form-success" role="status"><span>✓</span><h2 id="modal-title">پیش‌نمایش فرم کامل شد</h2><p>فرم نمایشی بود؛ اطلاعاتی ذخیره یا ارسال نشد.</p><button className="button button-dark" onClick={onClose}>بستن</button></div>:<><span className="eyebrow">درخواست دمو · پیش‌نمایش</span><h2 id="modal-title">با ما درباره راهکارها گفتگو کنید</h2><p>این فرم فقط تعامل نمونه را نشان می‌دهد و به جایی متصل نیست.</p><form onSubmit={e=>{e.preventDefault();setSubmitted(true);}}><label>نام<input ref={firstInput} name="name" autoComplete="name" required maxLength={80}/></label><label>نام سازمان<input name="organization" autoComplete="organization" required maxLength={120}/></label><label>شماره تماس<input name="phone" type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9۰-۹+()\-\s]{8,20}" required/></label><div className="modal-actions"><button className="button button-dark" type="submit">آزمایش ارسال محلی <Arrow/></button><button className="button button-light" type="button" onClick={onClose}>انصراف</button></div><small className="simulation-note">داده‌ها در مرورگر ذخیره نمی‌شوند و از این prototype خارج نمی‌شوند.</small></form></>}</section></div>;
}
export function ARVICAHealthIRHomepageResponsive() {
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const current = agents[active];
  return <main dir="rtl" lang="fa" className="arvica-site">
    <header className="topbar wrap">
      <a className="brand" href="#top" aria-label="ARVICA Health، ابتدای صفحه"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span><b>ARVICA</b><small>HEALTH</small></span></a>
      <button className="menu-toggle" aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'بستن' : 'فهرست'}</button>
      <nav id="main-nav" className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="ناوبری اصلی">
        <a href="#products" onClick={() => setMenuOpen(false)}>محصولات</a><a href="#agents" onClick={() => setMenuOpen(false)}>دستیارها</a><a href="#workflow" onClick={() => setMenuOpen(false)}>نحوه عملکرد</a><a href="#about" onClick={() => setMenuOpen(false)}>درباره ما</a>
      </nav>
      <button className="button button-dark header-cta" aria-haspopup="dialog" onClick={()=>setModalOpen(true)}>درخواست دمو <Arrow /></button>
    </header>

    <section id="top" className="hero wrap">
      <div className="hero-copy"><span className="eyebrow"><i /> راهکارهای دیجیتال برای آزمایشگاه‌ها</span>
        <h1>دو راهکار، یک<br /><em>آزمایشگاه هوشمند</em></h1>
        <p>یک پلتفرم دیجیتال برای تجربه بهتر آزمایشگاه، در کنار دستیارهای هوشمند برای پشتیبانی از کارهای روزمره.</p>
        <div className="hero-actions"><button className="button button-dark" aria-haspopup="dialog" onClick={()=>setModalOpen(true)}>درخواست دمو <Arrow /></button><a className="button button-light" href="#products">آشنایی با راهکارها</a></div>
        <div className="hero-note"><span className="note-dot" /> پیش‌نمایش مفهومی؛ جزئیات محصول نیازمند تأیید است</div>
      </div>
      <div className="hero-art" aria-label="تصویر مفهومی پلتفرم و سه دستیار">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" />
        <div className="lab-hub"><span className="hub-logo">A</span><b>ARVICA</b><small>مرکز دیجیتال آزمایشگاه</small><div className="lab-window"><i/><i/><i/><span>＋</span></div><div className="lab-bench"><i/><i/><i/></div></div>
        <div className="device-card actual-device"><div className="device-bar"><i/><i/><i/><span>پنل آزمایشگاه همکار</span></div><div className="device-screen-wrap"><img src="/assets/lab-panel-desktop.png" alt="نمونه داشبورد آزمایشگاه همکار با داده‌های ساختگی"/></div><div className="device-title">تصویر رابط واقعی · داده نمایشی</div></div>
        <Character index={0} label="دستیار بیمار سبز" size="hero-char patient-char" /><Character index={1} label="دستیار پذیرش آبی" size="hero-char reception-char" /><Character index={2} label="دستیار مدیر بنفش" size="hero-char manager-char" />
        <span className="float-label label-patient">بیمار</span><span className="float-label label-reception">پذیرش</span><span className="float-label label-manager">مدیر</span>
        <span className="float-tile chat-tile" aria-hidden="true">؟ <i>پرسش</i></span><span className="float-tile ticket-tile" aria-hidden="true">▤ <i>تیکت</i></span><span className="float-tile barcode-tile" aria-hidden="true">▥ <i>بررسی</i></span><span className="float-tile chart-tile" aria-hidden="true">▂▅▇ <i>KPI</i></span>
      </div>
    </section>

    <section id="products" className="section wrap"><div className="section-heading"><span className="eyebrow">دو بخش مکمل</span><h2>از تجربه دیجیتال تا پشتیبانی هوشمند</h2><p>هر محصول نقشی روشن دارد؛ جزئیات قابلیت‌ها در این طرح، نمونه مفهومی هستند.</p></div>
      <div className="product-grid">
        <article className="product-card product-platform"><div className="product-top"><span className="product-icon">01</span><span className="tag">وب‌سایت و پنل‌های دیجیتال</span></div><h3>پلتفرم دیجیتال آزمایشگاه</h3><p>در مراجع پروژه محلی، فهرست خدمات و تست‌ها، FAQ، مسیر تماس، رابط نتایج بیمار، و پنل همکار آزمایشگاه دیده می‌شود؛ ارتباط این قابلیت‌ها با محصول تجاری ARVICA هنوز تأیید نشده است.</p><div className="confirmed-surface-list"><span>خدمات و کاتالوگ تست</span><span>FAQ و تماس</span><span>رابط نتایج بیمار*</span><span>داشبورد همکار</span></div><small className="product-source-note">*اتصال نتایج به API و استقرار وابسته است. پنل تصویرشده، نمونه پروژه مشتری با داده‌های ساختگی است.</small><div className="mini-screen"><div className="mini-side"><b>ARVICA</b><i/><i/><i/></div><div className="mini-main"><small>نمایش مفهومی</small><strong>وب‌سایت و فضای دیجیتال</strong><div className="mini-tiles"><span>خدمات</span><span>نتایج*</span><span>پنل همکار</span></div></div></div><figure className="real-product-shot"><div className="real-shot desktop-shot"><img src="/assets/lab-panel-desktop.png" alt="نمونه تصویری از داشبورد آزمایشگاه همکار، با داده‌های ساختگی"/></div><div className="real-shot mobile-shot"><img src="/assets/lab-panel-mobile.png" alt="نمای موبایل از داشبورد آزمایشگاه همکار با داده‌های ساختگی"/></div><figcaption>نمونه رابط پنل همکار · داده‌های نمایشی</figcaption></figure><a href="#workflow" className="text-link">دیدن تجربه‌های نمونه <Arrow/></a></article>
        <article className="product-card product-ai"><div className="product-top"><span className="product-icon">02</span><span className="tag">سه دستیار تخصصی</span></div><h3>دستیارهای هوشمند آزمایشگاه</h3><p>سه نقش مفهومی برای کمک به پرسش‌های معمول، بررسی‌های پذیرش و مرور گزارش‌ها.</p><div className="product-characters"><Character index={0} label="دستیار بیمار" /><Character index={1} label="دستیار پذیرش" /><Character index={2} label="دستیار مدیر" /></div><a href="#agents" className="text-link">آشنایی با دستیارها <Arrow /></a></article>
      </div>
    </section>

    <section id="agents" className="section wrap agents-section"><div className="section-heading"><span className="eyebrow">همراه هر نقش</span><h2>سه دستیار، با مرزهای روشن</h2><p>نمونه نقش‌ها برای نمایش مسیر تجربه؛ امکانات نهایی باید با محصول تأیید شوند.</p></div>
      <div className="agent-grid">{agents.map((a, i) => <article className={`agent-card ${a.tone}`} key={a.key}><div className="agent-figure"><Character index={i} label={a.name} /></div><span className="agent-index">۰{i + 1}</span><h3>{a.name}</h3><b>{a.role}</b><p>{a.text}</p><a href="#workflow" aria-label={`دیدن نمونه ${a.name}`}><Arrow /></a></article>)}</div>
    </section>

    <section id="workflow" className="section wrap demo-section"><div className="section-heading"><span className="eyebrow">نمایش تعاملی</span><h2>یک نگاه به تجربه هر نقش</h2><p>نمونه‌های تعاملی با داده ساختگی؛ به هیچ سامانه واقعی متصل نیستند.</p></div><div className="demo-shell"><div className="demo-tabs" role="tablist" aria-label="انتخاب تجربه نمونه"><span>انتخاب نقش</span>{agents.map((a,i)=><button key={a.key} id={`demo-tab-${a.key}`} role="tab" aria-controls="demo-panel" aria-selected={active===i} tabIndex={active===i?0:-1} className={active===i?'tab active':'tab'} onKeyDown={e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?agents.length-1:(i+(e.key==='ArrowRight'?1:-1)+agents.length)%agents.length;setActive(next);requestAnimationFrame(()=>document.getElementById(`demo-tab-${agents[next].key}`)?.focus());}}} onClick={()=>setActive(i)}>{a.name.replace('دستیار ','')}</button>)}</div><div id="demo-panel" className="demo-content" role="tabpanel" aria-labelledby={`demo-tab-${current.key}`}><InteractiveDemo active={active} agent={current}/></div></div></section>

    <EcosystemInteraction/>

    <WorkflowComparison/>

    <section id="about" className="section wrap benefits"><div className="benefit-intro"><span className="eyebrow">هدف طراحی</span><h2>فناوری در خدمت تجربه‌ای روشن‌تر</h2><p>نمونه‌ای از مزایای مورد انتظار؛ میزان تحقق آن‌ها به محصول نهایی و شیوه استفاده وابسته است.</p></div><div className="benefit-list"><div><span>01</span><b>کاهش تکرار کارهای روزمره</b></div><div><span>02</span><b>ارتباط منظم‌تر با مراجعه‌کننده</b></div><div><span>03</span><b>مرور ساختاریافته‌تر امور پذیرش</b></div><div><span>04</span><b>دید بهتر برای بررسی مدیریتی</b></div></div></section>

    <section id="contact" className="final-cta wrap"><div className="cta-art"><Character index={0} label="دستیار بیمار"/><Character index={1} label="دستیار پذیرش"/><Character index={2} label="دستیار مدیر"/></div><div><span className="eyebrow">گام بعدی</span><h2>برای آشنایی با راهکارها گفتگو کنیم</h2><p>فرم دمو در این prototype فقط به‌صورت محلی اجرا می‌شود.</p></div><button className="button button-dark" aria-haspopup="dialog" onClick={()=>setModalOpen(true)}>درخواست دمو <Arrow/></button></section>
    <footer className="footer wrap"><a className="brand" href="#top"><span className="brand-mark" aria-hidden="true"><i/><i/><i/></span><span><b>ARVICA</b><small>HEALTH</small></span></a><nav aria-label="پیوندهای پایین صفحه"><a href="#products">محصولات</a><a href="#agents">دستیارها</a><a href="#workflow">نمایش تعاملی</a></nav><p>ARVICA Health IR · پیش‌نمایش مفهومی</p><a href="#top">ابتدای صفحه ↑</a></footer>
    <DemoRequestModal open={modalOpen} onClose={()=>setModalOpen(false)}/>
  </main>;
}
export default ARVICAHealthIRHomepageResponsive;
