import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Activity, ArrowLeft, Bell, CalendarDays, Check, ChevronDown, ClipboardList, Clock3, FileText, LayoutDashboard, Package, Search, Settings, UsersRound } from 'lucide-react';
import brandMark from '../assets/brand/arvica-mark-48.png';
import {
  PLATFORM_DETAIL_ADMISSIONS,
  PLATFORM_DETAIL_COUNTS,
  PLATFORM_DETAIL_DISCLAIMER,
  PLATFORM_DETAIL_SHIPMENTS,
  PLATFORM_DETAIL_STATUSES,
  PLATFORM_DETAIL_TABS,
  resolvePlatformDetailTab,
  type PlatformDetailTab,
} from '../config/platformDetailConfig';
import './PlatformDetailPreview.css';
import { SlidingHighlight } from './SlidingHighlight';

const number = (n: number) => n.toLocaleString('fa-IR');
const metrics = [
  { key: 'total', label: 'کل پذیرش‌ها', icon: ClipboardList, tone: '' },
  { key: 'waiting', label: 'در انتظار بررسی', icon: Clock3, tone: 'amber' },
  { key: 'active', label: 'در حال انجام', icon: Activity, tone: 'blue' },
  { key: 'done', label: 'تکمیل‌شده', icon: Check, tone: 'green' },
] as const;
const statusKeys = ['done', 'active', 'waiting'] as const;

function StatusBadge({ status }: { status: keyof typeof PLATFORM_DETAIL_STATUSES }) {
  return <span className={`detail-tag detail-tag--${status}`}>{PLATFORM_DETAIL_STATUSES[status].label}</span>;
}

function PreviewTable({ rows, title, partner = false }: {
  rows: typeof PLATFORM_DETAIL_ADMISSIONS;
  title: string;
  partner?: boolean;
}) {
  return <div className="detail-table">
    <div className="detail-widget-title"><b>{title}</b><span className="detail-all">نمونه‌ای از فهرست <ArrowLeft size={12} aria-hidden="true" /></span></div>
    <table>
      <thead><tr><th scope="col">{partner ? 'شناسه محموله' : 'شناسه پذیرش'}</th><th scope="col">{partner ? 'پذیرش‌ها' : 'مسیر پذیرش'}</th><th scope="col">وضعیت</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.code}><td><bdi dir="ltr">{row.code}</bdi></td><td>{row.route}</td><td><StatusBadge status={row.status} /></td></tr>)}</tbody>
    </table>
  </div>;
}

function TrendChart() {
  const gradient = useId();
  return <div className="detail-widget">
    <div className="detail-widget-title"><b>روند پذیرش‌ها</b><span><i className="detail-legend-dot" /> پذیرش</span></div>
    <div className="detail-chart" role="img" aria-label="نمودار فرضی روند پذیرش در هفت روز">
      <div className="detail-grid" />
      <svg viewBox="0 0 420 118" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8e6bf5" stopOpacity=".33"/><stop offset="1" stopColor="#8e6bf5" stopOpacity=".02"/></linearGradient></defs>
        <path d="M0 80 C28 76 43 49 70 58 S117 82 140 70 S185 24 210 34 S256 59 280 45 S325 12 350 23 S395 30 420 4 L420 118 L0 118Z" fill={`url(#${gradient})`}/>
        <path d="M0 80 C28 76 43 49 70 58 S117 82 140 70 S185 24 210 34 S256 59 280 45 S325 12 350 23 S395 30 420 4" fill="none" stroke="#8864e7" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
        <circle cx="280" cy="45" r="4" fill="#fff" stroke="#8864e7" strokeWidth="2"/>
      </svg>
      <div className="detail-days" aria-hidden="true">{['شنبه','۱شنبه','۲شنبه','۳شنبه','۴شنبه','۵شنبه','جمعه'].map(day => <span key={day}>{day}</span>)}</div>
    </div>
  </div>;
}

function StatusDonut({ tab }: { tab: Exclude<PlatformDetailTab, 'patient'> }) {
  const counts = PLATFORM_DETAIL_COUNTS[tab];
  const doneAngle = counts.done / counts.total * 360;
  const activeAngle = (counts.done + counts.active) / counts.total * 360;
  return <div className="detail-widget">
    <div className="detail-widget-title"><b>{tab === 'partner' ? 'وضعیت محموله' : 'وضعیت پذیرش'}</b><span>{number(counts.total)} مورد</span></div>
    <div className="detail-donut-row">
      <div className="detail-donut" aria-hidden="true" style={{ background: `conic-gradient(#936cec 0deg ${doneAngle}deg, #62c4b0 ${doneAngle}deg ${activeAngle}deg, #e7bb86 ${activeAngle}deg 360deg)` }}><div><b>{number(counts.total)}</b><small>{tab === 'partner' ? 'محموله' : 'پذیرش'}</small></div></div>
      <div className="detail-legend">{statusKeys.map(key => <span key={key}><i style={{ background: PLATFORM_DETAIL_STATUSES[key].color }} />{PLATFORM_DETAIL_STATUSES[key].label} <b>{number(counts[key])}</b></span>)}</div>
    </div>
  </div>;
}

function PatientView() {
  return <div className="detail-patient">
    <div className="detail-patient-intro"><div className="detail-patient-icon"><UsersRound aria-hidden="true" size={27}/></div><div><h4>خدمات دیجیتال آزمایشگاه</h4><p>پذیرش و پیگیری درخواست، در یک مسیر روشن</p></div></div>
    <div className="detail-patient-paths">
      {[{ title:'درخواست پذیرش', text:'شروع مسیر ثبت درخواست', Icon: ClipboardList }, { title:'پیگیری پذیرش', text:'مشاهده وضعیت درخواست‌ها', Icon:Clock3 }, { title:'دریافت جواب', text:'دسترسی به نتایج منتشرشده', Icon:FileText }].map(({ title, text, Icon }) =>
        <div key={title}><Icon aria-hidden="true" size={22}/><b>{title}</b><span>{text}</span></div>)}
    </div>
    <div className="detail-widget detail-patient-result"><div className="detail-widget-title"><b>درخواست نمونه</b><StatusBadge status="done" /></div><p><bdi dir="ltr">AR-0001</bdi> · مراجعه مستقیم</p><span>این نما فقط نمونه‌ای از مسیر مراجع است و هیچ اطلاعات واقعی مراجعان نمایش داده نمی‌شود.</span></div>
  </div>;
}

function Workspace({ tab }: { tab: PlatformDetailTab }) {
  const selected = PLATFORM_DETAIL_TABS.find(entry => entry.id === tab)!;
  const partner = tab === 'partner';
  const nav = partner
    ? [[LayoutDashboard,'نمای کلی'],[Package,'محموله‌ها'],[ClipboardList,'پذیرش‌ها'],[FileText,'نتایج']] as const
    : tab === 'patient'
      ? [[LayoutDashboard,'نمای کلی'],[ClipboardList,'درخواست‌ها'],[FileText,'نتایج']] as const
      : [[LayoutDashboard,tab === 'admission' ? 'پذیرش‌ها' : 'نمای کلی'],[ClipboardList,tab === 'admission' ? 'درخواست‌های اخیر' : 'پذیرش‌ها'],[Activity,'گردش کار'],[CalendarDays,'گزارش‌ها']] as const;
  return <div className="detail-body">
    <aside className="detail-menu" aria-hidden="true">
      <small>فضای کار</small>{nav.map(([Icon,label],i) => <span key={label} className={i===0?'selected':undefined}><Icon size={14} aria-hidden="true"/>{label}</span>)}
      {tab==='manager' && <><small>پیکربندی</small><span><Settings aria-hidden="true" size={14}/>تنظیمات</span></>}
    </aside>
    <div className="detail-main">
      <div className="detail-main-heading"><div><h3>{selected.title}</h3><p>{selected.subtitle}</p></div>{tab!=='patient' && <span className="detail-date">{tab === 'manager' ? '۷ روز اخیر' : 'نمونه نمای کلی'} <ChevronDown aria-hidden="true" size={12}/></span>}</div>
      {tab === 'patient' ? <PatientView /> : <>
        <div className="detail-kpis">{metrics.map(({ key, label, icon: Icon, tone }) => <div key={key}>
          <small>{key==='total' && partner ? 'کل محموله‌ها' : label}</small><strong>{number(PLATFORM_DETAIL_COUNTS[tab][key])}</strong>
          <span className={`detail-kpi-icon ${tone}`}><Icon size={16} aria-hidden="true"/></span>
        </div>)}</div>
        <div className="detail-analytics">
          {tab === 'manager' ? <TrendChart/> : <div className="detail-widget detail-flow">
            <div className="detail-widget-title"><b>{partner ? 'مراحل محموله‌های نمونه' : 'وضعیت درخواست‌ها'}</b><span>{number(PLATFORM_DETAIL_COUNTS[tab].total)} مورد</span></div>
            {(['waiting','active','done'] as const).map(key=><div key={key} className="detail-flow-row"><span>{PLATFORM_DETAIL_STATUSES[key].label}</span><div aria-hidden="true"><i style={{width:`${PLATFORM_DETAIL_COUNTS[tab][key]/PLATFORM_DETAIL_COUNTS[tab].total*100}%`,background:PLATFORM_DETAIL_STATUSES[key].color}} /></div><b>{number(PLATFORM_DETAIL_COUNTS[tab][key])}</b></div>)}
          </div>}
          <StatusDonut tab={tab}/>
        </div>
        <PreviewTable rows={partner ? PLATFORM_DETAIL_SHIPMENTS:PLATFORM_DETAIL_ADMISSIONS} partner={partner} title={partner ? 'محموله‌های اخیر' : 'پذیرش‌های اخیر'}/>
      </>}
    </div>
  </div>;
}

export function PlatformDetailPreview() {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  function onKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = resolvePlatformDetailTab(index,event.key);
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  }
  return <>
    <div className="detail-heading">
      <div><span className="prod-orbit__index">محصول ۰۱</span><h2 id="platform-title">پلتفرم دیجیتال آزمایشگاه</h2><p>پایه‌ای منسجم برای پذیرش، ارتباط با مراجعان و مدیریت فرایندهای منتخب.</p></div>
      <span className="detail-badge"><i aria-hidden="true"/> پیش‌نمایش محیط کاربری • داده‌های نمونه</span>
    </div>
    <div className="detail-shell">
      <div className="detail-top"><div className="detail-brand"><img src={brandMark} width={28} height={28} alt=""/><b dir="ltr">ARVICA <span>Health</span></b><span className="detail-slash">/</span><span className="detail-workspace">فضای کار آزمایشگاه</span></div><div className="detail-top-actions" aria-hidden="true"><Search size={15}/><Bell size={15}/><i>م</i></div></div>
      <div role="tablist" aria-label="نماهای نمونه پلتفرم دیجیتال" className="detail-tabs" ref={tabsRef}>
        <SlidingHighlight containerRef={tabsRef} activeKey={active} />
        {PLATFORM_DETAIL_TABS.map((tab,index)=><button type="button" role="tab" key={tab.id} id={`${id}-tab-${tab.id}`} aria-controls={`${id}-panel-${tab.id}`} aria-selected={active===index} data-highlight-current={active===index} tabIndex={active===index?0:-1} ref={el=>{refs.current[index]=el}} onClick={()=>setActive(index)} onKeyDown={e=>onKey(e,index)}>{tab.label}</button>)}
      </div>
      {PLATFORM_DETAIL_TABS.map((tab,index)=><div role="tabpanel" key={tab.id} id={`${id}-panel-${tab.id}`} aria-labelledby={`${id}-tab-${tab.id}`} hidden={index!==active} tabIndex={0}>{index===active && <Workspace tab={tab.id}/>}</div>)}
    </div>
    <div className="detail-caption"><span>{PLATFORM_DETAIL_DISCLAIMER}</span><span>با انتخاب هر نما، محیط مرتبط آن را ببینید. <ArrowLeft size={12} aria-hidden="true"/></span></div>
  </>;
}
