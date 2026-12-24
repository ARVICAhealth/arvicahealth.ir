import React from 'react';
import { Calendar, ChevronDown, Coins, Cpu, Layers, ArrowUpLeft } from 'lucide-react';
import type { ThemeMode } from '../../config/heroConfig';
import {
  FAQ_ANIMATION_CONFIG,
  type FaqIconKey,
  type FaqItemConfig,
  type FaqItemId,
} from '../../config/faqConfig';

interface FAQItemProps {
  item: FaqItemConfig;
  isOpen: boolean;
  onToggle: (id: FaqItemId) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>, id: FaqItemId) => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
  theme: ThemeMode;
  isStatic: boolean;
  isInView: boolean;
  isVisible: boolean;
  index: number;
  layoutMode: 'desktop' | 'tablet' | 'mobile';
  onRequestDemo?: () => void;
  onFreeAdvice?: () => void;
}

const QUESTION_ICONS: Record<
  FaqIconKey,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  layers: Layers,
  cpu: Cpu,
  coins: Coins,
  calendar: Calendar,
};

export const FAQItem: React.FC<FAQItemProps> = ({
  item,
  isOpen,
  onToggle,
  onKeyDown,
  buttonRef,
  theme,
  isStatic,
  isInView,
  isVisible,
  index,
  layoutMode,
  onRequestDemo,
  onFreeAdvice,
}) => {
  const isDark = theme === 'dark';
  const Icon = QUESTION_ICONS[item.icon];
  const isMobile = layoutMode === 'mobile';

  return (
    <div
      dir="rtl"
      data-testid={`faq-item-${item.id}`}
      data-open={isOpen ? 'true' : 'false'}
      className={`relative w-full rounded-[18px] ${
        isStatic ? '' : 'transition-[border-color,box-shadow,background-color] duration-200 ease-out'
      } ${isVisible || isStatic ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-1'} ${
        ''
      }`}
      style={{
        transitionDelay: isStatic ? '0ms' : `${index * 65}ms`,
        zIndex: isOpen ? 25 : 15,
      }}
    >
      {/* Card Glass Surface (NO overflow-hidden on outer wrapper so exterior robotic hand emerges cleanly) */}
      <div
        className={`relative rounded-[18px] border ${
          isStatic ? '' : 'transition-[border-color,box-shadow,background-color] duration-200 ease-out'
        } ${
          isOpen
            ? isDark
              ? 'border-[#A78BFA]/85 shadow-[0_14px_34px_-8px_rgba(4,2,28,0.88),0_0_24px_rgba(139,92,246,0.34)]'
              : 'border-[#9D6BFF] shadow-[0_14px_32px_-10px_rgba(109,40,217,0.28)]'
            : isDark
            ? 'border-indigo-300/20 shadow-[0_10px_24px_-10px_rgba(2,2,20,0.8)] hover:border-violet-400/45'
            : 'border-white/95 shadow-[0_10px_26px_-10px_rgba(116,104,214,0.24)] hover:border-[#C4B5FD]'
        }`}
        style={{
          background: isOpen
            ? isDark
              ? 'linear-gradient(135deg, rgba(46, 33, 102, 0.84) 0%, rgba(22, 20, 62, 0.90) 100%)'
              : 'linear-gradient(135deg, rgba(248, 244, 255, 0.92) 0%, rgba(233, 224, 255, 0.88) 100%)'
            : isDark
            ? 'rgba(22, 20, 60, 0.78)'
            : 'rgba(255, 255, 255, 0.82)',
          backdropFilter: 'blur(var(--arvica-glass-blur, 16px))',
          WebkitBackdropFilter: 'blur(var(--arvica-glass-blur, 16px))',
        }}
      >
        {/* Semantic Accordion Trigger Header */}
        <h3 className="m-0">
          <button
            ref={buttonRef}
            id={`faq-trigger-${item.id}`}
            type="button"
            aria-expanded={isOpen}
            aria-controls={`faq-panel-${item.id}`}
            data-signature-button="toggle"
            data-testid={`faq-trigger-${item.id}`}
            style={{ minHeight: 'max(48px, calc(44px / var(--faq-layout-scale, 1)))' }}
            onClick={() => onToggle(item.id)}
            onKeyDown={(e) => onKeyDown(e, item.id)}
            className="group flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-[18px] px-4 sm:px-5 py-2.5 text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            {/* Right side (RTL start): Question Icon + Text */}
            <span className="flex min-w-0 items-center gap-3">
              <span
                className={`flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-lg ${
                  isStatic
                    ? ''
                    : 'transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3'
                } ${
                  isOpen
                    ? isDark
                      ? 'text-[#C4B5FD]'
                      : 'text-[#6D28D9]'
                    : isDark
                    ? 'text-[#A78BFA]'
                    : 'text-[#6D28D9]'
                }`}
              >
                <Icon className="h-[20px] w-[20px]" strokeWidth={1.9} />
              </span>

              <span
                className={`text-[14.5px] sm:text-[15.5px] font-extrabold leading-[1.45] ${
                  isDark ? 'text-white' : 'text-[#141042]'
                }`}
              >
                {item.question}
              </span>
            </span>

            {/* Left side (RTL end): Circular Chevron */}
            <span
              aria-hidden="true"
              className={`flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full ${
                isStatic ? '' : 'transition-[background-color,color] duration-200'
              } ${
                isOpen
                  ? isDark
                    ? 'bg-violet-500/30 text-white'
                    : 'bg-white/90 text-[#6D28D9] shadow-2xs'
                  : isDark
                  ? 'bg-[#25235A] text-indigo-100'
                  : 'bg-[#EEF0FE] text-[#1E1B4B]'
              }`}
            >
              <ChevronDown
                className={`h-4 w-4 ${
                  isStatic ? '' : 'transition-transform duration-300'
                } ${isOpen ? 'rotate-180' : 'rotate-0'}`}
                strokeWidth={2.4}
              />
            </span>
          </button>
        </h3>

        {/* Internal Clipped Accordion Answer Body (smooth grid-rows expansion) */}
        <div
          id={`faq-panel-${item.id}`}
          role="region"
          aria-labelledby={`faq-trigger-${item.id}`}
          aria-hidden={!isOpen}
          inert={!isOpen}
          className={`grid overflow-hidden ${
            isStatic ? '' : 'transition-[grid-template-rows,opacity] ease-[cubic-bezier(.2,.8,.2,1)]'
          } ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
          style={{
            transitionDuration: isStatic ? '0ms' : `${FAQ_ANIMATION_CONFIG.accordionDurationMs}ms`,
          }}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="px-5 sm:px-6 pb-4 pt-1">
              <p
                className={`max-w-[660px] text-[13.5px] sm:text-[14.2px] font-medium leading-[1.78] ${
                  isDark ? 'text-indigo-100/88' : 'text-[#3B3662]'
                }`}
              >
                {item.answer}
              </p>

              {item.actionLabel && (onRequestDemo || onFreeAdvice) && (
                <div className="mt-2.5 flex justify-start">
                  <button
                    type="button"
                    data-signature-button="secondary"
                    style={{ minHeight: 'calc(44px / var(--faq-layout-scale, 1))' }}
                    onClick={item.id === 'pricing' ? (onFreeAdvice ?? onRequestDemo) : onRequestDemo}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                      isDark
                        ? 'bg-violet-500/25 text-violet-200 hover:bg-violet-500/40'
                        : 'bg-[#6D28D9]/10 text-[#5B21B6] hover:bg-[#6D28D9]/18'
                    }`}
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowUpLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
