import React from 'react';
import {
  Activity,
  CalendarDays,
  FileText,
  FlaskConical,
  Grid2X2,
  Home,
  Settings,
  TestTube2,
} from 'lucide-react';

interface LabDashboardScreenProps {
  isDark: boolean;
  className?: string;
}

const navItems = [Home, FlaskConical, Grid2X2, FileText, Settings];

export const LabDashboardScreen: React.FC<LabDashboardScreenProps> = ({ isDark, className = '' }) => (
  <div
    data-annotation-part="lab-dashboard-screen"
    dir="rtl"
    className={`absolute overflow-hidden rounded-[9px] border shadow-inner ${
      isDark ? 'border-indigo-200/30 bg-[#F2F0FF]' : 'border-white/90 bg-[#FBFAFF]'
    } ${className}`}
  >
    <div className="flex h-full min-h-0">
      <aside
        data-annotation-part="lab-dashboard-sidebar"
        className="flex w-[8%] shrink-0 flex-col items-center gap-[5%] bg-gradient-to-b from-[#7957DE] to-[#5137AE] py-[3%] text-white"
      >
        {navItems.map((Icon, index) => (
          <span
            data-annotation-part={`lab-dashboard-nav-${index + 1}`}
            key={index}
            className={`grid aspect-square w-[65%] place-items-center rounded-md ${index === 0 ? 'bg-white/20' : 'opacity-75'}`}
          >
            <Icon className="h-[62%] w-[62%]" strokeWidth={2.1} />
          </span>
        ))}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-[4%] px-[2.4%] py-[2%]">
        <header
          data-annotation-part="lab-dashboard-header"
          className="flex h-[14%] shrink-0 items-center justify-between text-[#28215C]"
        >
          <div className="flex items-center gap-[5px]">
            <span className="grid aspect-square h-[75%] place-items-center rounded-md bg-violet-100 text-violet-700">
              <Activity className="h-[60%] w-[60%]" />
            </span>
            <div className="leading-tight">
              <div className="text-[clamp(5px,0.52vw,9px)] font-extrabold">نمای کلی آزمایشگاه</div>
              <div className="mt-[2px] text-[clamp(4px,0.38vw,7px)] text-violet-700">پیش‌نمایش مفهومی</div>
            </div>
          </div>
          <span className="rounded-full bg-violet-50 px-2 py-1 text-[clamp(4px,0.35vw,6px)] font-bold text-violet-700">
            داده ساختگی
          </span>
        </header>

        <div data-annotation-part="lab-dashboard-summary-cards" className="grid min-h-0 flex-1 grid-cols-3 gap-[2%]">
          {[
            { icon: CalendarDays, label: 'پذیرش‌ها' },
            { icon: TestTube2, label: 'نمونه‌ها' },
            { icon: FileText, label: 'گزارش‌ها' },
          ].map(({ icon: Icon, label }, index) => (
            <div
              data-annotation-part={`lab-dashboard-summary-${index + 1}`}
              key={label}
              className="flex min-w-0 flex-col justify-between rounded-md border border-violet-100 bg-white px-[7%] py-[6%] shadow-sm"
            >
              <span className="grid aspect-square w-[22%] place-items-center rounded-md bg-violet-50 text-violet-700">
                <Icon className="h-[70%] w-[70%]" />
              </span>
              <span className="text-[clamp(4px,0.4vw,7px)] font-bold text-[#494269]">{label}</span>
              <span className="h-[3px] w-[64%] rounded-full bg-violet-200" />
            </div>
          ))}
        </div>

        <div className="grid min-h-0 flex-[1.25] grid-cols-[1.1fr_0.9fr] gap-[2%]">
          <div
            data-annotation-part="lab-dashboard-sample-list"
            className="flex min-h-0 flex-col rounded-md border border-violet-100 bg-white p-[2.5%]"
          >
            <div className="mb-[3%] flex items-center justify-between text-[clamp(4px,0.39vw,7px)] font-bold text-[#494269]">
              <span>جریان کار</span>
              <span className="h-[3px] w-[22%] rounded-full bg-violet-200" />
            </div>
            {[0, 1, 2].map((item) => (
              <div
                data-annotation-part={`lab-dashboard-row-${item + 1}`}
                key={item}
                className="flex min-h-0 flex-1 items-center gap-[4%] border-t border-violet-50"
              >
                <span className="grid aspect-square h-[50%] place-items-center rounded bg-violet-50 text-violet-600">
                  <TestTube2 className="h-[62%] w-[62%]" />
                </span>
                <span className="flex flex-1 flex-col gap-[3px]">
                  <span className="h-[3px] w-[70%] rounded-full bg-violet-300" />
                  <span className="h-[3px] w-[48%] rounded-full bg-violet-100" />
                </span>
                <span className="h-[6px] w-[16%] rounded-full bg-emerald-100" />
              </div>
            ))}
          </div>

          <div
            data-annotation-part="lab-dashboard-chart"
            className="flex min-h-0 flex-col rounded-md border border-violet-100 bg-white p-[3%]"
          >
            <span className="h-[4px] w-[45%] rounded-full bg-violet-200" />
            <svg className="mt-[2%] min-h-0 flex-1 w-full" viewBox="0 0 180 82" role="img" aria-label="نمودار نمایشی">
              <defs>
                <linearGradient id="lab-chart-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#9C7CF8" stopOpacity="0.34" />
                  <stop offset="1" stopColor="#9C7CF8" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[20, 40, 60].map((y) => <path key={y} d={`M0 ${y}H180`} stroke="#EEEAFE" strokeWidth="1" />)}
              <path d="M4 65 C24 59 30 47 49 52 S78 61 96 42 S127 47 143 29 S164 24 176 11 V80 H4Z" fill="url(#lab-chart-fill)" />
              <path d="M4 65 C24 59 30 47 49 52 S78 61 96 42 S127 47 143 29 S164 24 176 11" fill="none" stroke="#7549E8" strokeWidth="3" strokeLinecap="round" />
              {[49, 96, 143, 176].map((x, index) => (
                <circle key={x} cx={x} cy={[52, 42, 29, 11][index]} r="3.5" fill="white" stroke="#7549E8" strokeWidth="2" />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
);
