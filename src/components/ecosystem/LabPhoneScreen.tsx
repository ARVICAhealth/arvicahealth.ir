import React from 'react';
import { CalendarDays, FileText, FlaskConical } from 'lucide-react';

interface LabPhoneScreenProps {
  isDark: boolean;
}

export const LabPhoneScreen: React.FC<LabPhoneScreenProps> = ({ isDark }) => (
  <div
    data-annotation-part="lab-phone-screen"
    dir="rtl"
    className={`absolute left-[23.5%] right-[22%] top-[7%] bottom-[7%] z-10 flex flex-col overflow-hidden rounded-[14px] px-[6%] py-[10%] ${
      isDark ? 'bg-[#F5F2FF]' : 'bg-[#FBFAFF]'
    }`}
  >
    <div data-annotation-part="lab-phone-header" className="flex items-center justify-between">
      <span className="h-[4px] w-[42%] rounded-full bg-violet-600" />
      <span className="h-[4px] w-[20%] rounded-full bg-violet-200" />
    </div>
    <div data-annotation-part="lab-phone-shortcuts" className="mt-[12%] grid grid-cols-2 gap-[7%]">
      {[CalendarDays, FlaskConical].map((Icon, index) => (
        <div
          data-annotation-part={`lab-phone-shortcut-${index + 1}`}
          key={index}
          className="grid aspect-square place-items-center rounded-md border border-violet-100 bg-white text-violet-700 shadow-sm"
        >
          <Icon className="h-[45%] w-[45%]" />
        </div>
      ))}
    </div>
    <div data-annotation-part="lab-phone-list" className="mt-[12%] flex flex-col gap-[7%]">
      {[0, 1, 2].map((item) => (
        <div data-annotation-part={`lab-phone-item-${item + 1}`} key={item} className="flex items-center gap-[7%]">
          <span className="grid aspect-square w-[17%] place-items-center rounded bg-violet-50 text-violet-600">
            <FileText className="h-[65%] w-[65%]" />
          </span>
          <span className="flex flex-1 flex-col gap-[3px]">
            <span className="h-[3px] w-[78%] rounded-full bg-violet-300" />
            <span className="h-[3px] w-[54%] rounded-full bg-violet-100" />
          </span>
        </div>
      ))}
    </div>
  </div>
);
