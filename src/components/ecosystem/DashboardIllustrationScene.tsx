import React from 'react';
import { LayoutGrid, FlaskConical, Stethoscope, UserRound, ClipboardList, FileText, ChartColumn, CirclePlus, type LucideIcon } from 'lucide-react';
import { AGENT_ARTWORK_WIDTH, AGENT_ARTWORK_HEIGHT } from '../../config/ecosystemConfig';
import { PLATFORM_PANEL_ROLES, PLATFORM_PANEL_SAMPLE_LABEL, type PlatformPanel, type PlatformPanelId } from '../../config/platformPanelConfig';
import type { ThemeMode } from '../../config/heroConfig';
import { useArtworkCarousel } from './useArtworkCarousel';
import { SlidingHighlight } from '../SlidingHighlight';
import './PlatformPanelCarousel.css';

const PANEL_ICONS = { admin: LayoutGrid, lab: FlaskConical, doctor: Stethoscope, patient: UserRound } satisfies Record<PlatformPanelId, LucideIcon>;
const NAV_ICONS = [LayoutGrid, ClipboardList, FileText, ChartColumn];
const PERSIAN_NUMBERS = ['۱', '۲', '۳', '۴'];

interface DashboardIllustrationSceneProps {
  theme: ThemeMode;
  isStatic: boolean;
  isInView: boolean;
}

/** All screen contents below are illustrative and deliberately not interactive. */
function ScreenTopbar() {
  return (
    <div className="lc-topbar">
      <span className="lc-brand"><i aria-hidden="true">✦</i> ARVICA</span>
      <span className="lc-sample">{PLATFORM_PANEL_SAMPLE_LABEL}</span>
    </div>
  );
}

function PatientPanel() {
  return (
    <div className="lc-screen">
      <ScreenTopbar />
      <div className="lc-patient">
        <div className="lc-phone">
          <div className="lc-phone__head">پنل مراجعان <small aria-hidden="true">☰</small></div>
          <div className="lc-phone__banner">
            درگاه دیجیتال آزمایشگاه
            <span>همراه شما در مسیر پذیرش</span>
          </div>
          <div className="lc-phone__quick">
            <span><CirclePlus aria-hidden="true" /> پذیرش جدید</span>
            <span><FileText aria-hidden="true" /> جواب آزمایش</span>
          </div>
          <div className="lc-phone__status">
            <strong>درخواست اخیر</strong>
            <span>نمونه ۰۱ </span><span className="lc-status blue">در حال بررسی</span>
          </div>
          <div className="lc-phone__nav" aria-hidden="true"><span>خانه</span><span>درخواست‌ها</span><span>پروفایل</span></div>
        </div>
        <div className="lc-patient__aside">
          <h4>درگاه مراجعان</h4>
          <p>پذیرش و پیگیری از تلفن همراه</p>
          {['ثبت درخواست', 'پیگیری وضعیت', 'دریافت جواب'].map(feature => (
            <div className="lc-patient__feature" key={feature}><b aria-hidden="true">✓</b>{feature}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdmissionTrend({ gradientId }: { gradientId: string }) {
  return (
    <>
      <svg className="lc-chart" viewBox="0 0 260 65" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#9174ef" stopOpacity=".35" />
            <stop offset="1" stopColor="#9174ef" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="lc-chart-grid" d="M0 12H260 M0 32H260 M0 52H260" />
        <path d="M0 49 C16 42 21 51 35 40 S60 26 78 35 S105 48 124 29 S144 31 164 21 S187 37 200 15 S231 20 260 7 L260 65H0Z" fill={`url(#${gradientId})`} />
        <path className="lc-chart-line" d="M0 49 C16 42 21 51 35 40 S60 26 78 35 S105 48 124 29 S144 31 164 21 S187 37 200 15 S231 20 260 7" />
      </svg>
      <div className="lc-chart-labels" aria-hidden="true"><span>شنبه</span><span>دوشنبه</span><span>چهارشنبه</span><span>جمعه</span></div>
    </>
  );
}

function DesktopPanel({ role, gradientId }: { role: Exclude<PlatformPanel, { id: 'patient' }>; gradientId: string }) {
  return (
    <div className="lc-screen">
      <ScreenTopbar />
      <div className="lc-main">
        <div className="lc-nav" aria-hidden="true">
          {NAV_ICONS.map((Icon, index) => <span key={index}><Icon /></span>)}
        </div>
        <div className="lc-body">
          <div className="lc-heading">
            <h4>{role.title}</h4>
            <small className={role.id === 'admin' ? undefined : 'lc-primary'}>{role.action}</small>
          </div>
          <div className="lc-kpis">
            {role.kpis.map(kpi => (
              <div className="lc-kpi" key={kpi.label}><span>{kpi.label}</span><strong>{kpi.value}</strong></div>
            ))}
          </div>
          <div className="lc-detail">
            <div className="lc-detail-head">{role.detail}<small>نمونه</small></div>
            {role.id === 'admin' && <AdmissionTrend gradientId={gradientId} />}
            {role.id === 'lab' && role.rows.map(row => (
              <div className="lc-row" key={row.code}>
                <span>{row.code}</span><small>{row.count}</small><span className={`lc-status ${row.tone}`}>{row.status}</span>
              </div>
            ))}
            {role.id === 'doctor' && (
              <div className="lc-doctor-chart">
                <div className="lc-donut" aria-hidden="true"><b>۲۴</b></div>
                <div className="lc-legend"><span><i />۱۸ تکمیل‌شده</span><span><i />۶ پذیرش فعال</span></div>
              </div>
            )}
          </div>
          {'strip' in role && <div className="lc-strip"><span>{role.strip.label}</span><b>{role.strip.value}</b></div>}
        </div>
      </div>
    </div>
  );
}

export const DashboardIllustrationScene: React.FC<DashboardIllustrationSceneProps> = ({ theme, isStatic, isInView }) => {
  const {
    selected, setSelected, sceneScale, frameRef, tabRefs, id, panelId,
    onTabKeyDown, onTouchStart, onTouchEnd, onTouchCancel,
  } = useArtworkCarousel(PLATFORM_PANEL_ROLES.length);
  const tabsRef = React.useRef<HTMLDivElement>(null);
  const role = PLATFORM_PANEL_ROLES[selected];
  const animate = !isStatic && isInView;

  return (
    <div ref={frameRef} data-testid="lab-platform-scene" className="relative h-full w-full overflow-visible select-none">
      <div
        className="ecosystem-agent-artboard"
        style={{ width: AGENT_ARTWORK_WIDTH, height: AGENT_ARTWORK_HEIGHT, transform: `scale(${sceneScale})`, '--artwork-scale': Math.max(sceneScale, 0.01) } as React.CSSProperties}
      >
        <div
          className={`lab-carousel${theme === 'dark' ? ' lab-carousel--dark' : ''}${animate ? ' lab-carousel--animated' : ''}`}
          data-role={role.id}
          aria-label="نمونه پنل‌های پلتفرم دیجیتال"
        >
          <div className="lab-carousel__header">
            <strong>{role.label}</strong>
            <span className="lab-carousel__sample" dir="rtl">{PERSIAN_NUMBERS[selected]} از ۴</span>
          </div>
          <div
            className="lab-carousel__window"
            id={panelId}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${role.id}`}
            aria-describedby={`${id}-caption`}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            onTouchCancel={onTouchCancel}
            data-annotation-part="lab-platform-artwork"
          >
            {role.id === 'patient'
              ? <PatientPanel key={role.id} />
              : <DesktopPanel key={role.id} role={role} gradientId={`${id}-gradient`} />}
          </div>
          <div className="lab-carousel__caption" id={`${id}-caption`}>{role.caption}</div>
          <div className="lab-carousel__tabs" ref={tabsRef} role="tablist" aria-label="انتخاب پنل" onKeyDown={onTabKeyDown}>
            <SlidingHighlight containerRef={tabsRef} activeKey={selected} motion={animate} />
            {PLATFORM_PANEL_ROLES.map((item, index) => {
              const Icon = PANEL_ICONS[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${item.id}`}
                  aria-controls={panelId}
                  aria-selected={selected === index}
                  data-highlight-current={selected === index}
                  aria-label={item.label}
                  tabIndex={selected === index ? 0 : -1}
                  data-role={item.id}
                  className="lab-carousel__tab"
                  ref={el => { tabRefs.current[index] = el; }}
                  onClick={() => setSelected(index)}
                >
                  <Icon aria-hidden="true" />
                  <span>{item.short}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
