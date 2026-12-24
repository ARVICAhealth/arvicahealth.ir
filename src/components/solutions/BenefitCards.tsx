import React from 'react';
import { BarChart3, Clock, Layers, Users } from 'lucide-react';
import {
  SOLUTIONS_ANIMATION_CONFIG,
  type BenefitIconKey,
  type SolutionBenefitCard,
} from '../../config/solutionsConfig';
import type { ThemeMode } from '../../config/heroConfig';

interface BenefitCardsProps {
  benefits: SolutionBenefitCard[];
  theme: ThemeMode;
  isStatic: boolean;
  isVisible: boolean;
}

const BENEFIT_ICONS: Record<
  BenefitIconKey,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  layers: Layers,
  users: Users,
  clock: Clock,
  chart: BarChart3,
};

export const BenefitCards: React.FC<BenefitCardsProps> = ({
  benefits,
  theme,
  isStatic,
  isVisible,
}) => {
  const isDark = theme === 'dark';

  return (
    <div
      dir="rtl"
      data-testid="solutions-benefit-cards"
      className="relative z-20 grid w-full grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5"
    >
      {benefits.map((card, idx) => {
        const Icon = BENEFIT_ICONS[card.icon];
        return (
          <div
            key={card.id}
            className={`group flex min-h-[88px] sm:min-h-[100px] items-center justify-between gap-3 rounded-[24px] border px-4 py-3.5 sm:px-6 ${
              isStatic ? '' : 'transition-all duration-300 ease-out hover:-translate-y-0.5'
            } ${
              isVisible || isStatic ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-1'
            } ${
              isDark
                ? 'border-indigo-300/22 bg-[#141136]/82 shadow-[0_14px_30px_-10px_rgba(4,2,18,0.75)] hover:border-violet-400/50'
                : 'border-white/95 bg-white/80 shadow-[0_16px_34px_-10px_rgba(116,104,214,0.26)] hover:border-violet-300/75 hover:bg-white/94'
            }`}
            style={{
              backdropFilter: 'blur(var(--arvica-glass-blur, 16px))',
              WebkitBackdropFilter: 'blur(var(--arvica-glass-blur, 16px))',
              transitionDelay: isStatic
                ? '0ms'
                : `${240 + idx * SOLUTIONS_ANIMATION_CONFIG.benefitStaggerMs}ms`,
            }}
          >
            {/* Left/Right in RTL: Icon Square + Qualitative Outcome */}
            <div className="flex h-[44px] w-[44px] sm:h-[52px] sm:w-[52px] shrink-0 items-center justify-center rounded-[15px] transition-transform duration-200 group-hover:scale-105"
              style={{
                background: isDark
                  ? 'linear-gradient(135deg, rgba(124, 58, 237, 0.25) 0%, rgba(99, 102, 241, 0.16) 100%)'
                  : 'linear-gradient(135deg, #F1ECFF 0%, #E7E1FE 100%)',
              }}
            >
              <Icon
                className={`h-[22px] w-[22px] sm:h-[26px] sm:w-[26px] ${
                  isDark ? 'text-violet-300' : 'text-[#6528E0]'
                }`}
                strokeWidth={1.9}
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col text-right">
              {/* Optional verified metric slot; otherwise clean qualitative kicker matching purple hierarchy */}
              {card.verifiedMetric ? (
                <span
                  dir="ltr"
                  className={`font-latin text-[19px] sm:text-[22px] font-extrabold tabular-nums leading-tight ${
                    isDark ? 'text-violet-300' : 'text-[#6328DF]'
                  }`}
                >
                  {card.verifiedMetric}
                </span>
              ) : (
                <span
                  className={`text-[12.5px] sm:text-[15.5px] font-extrabold tracking-tight ${
                    isDark ? 'text-violet-300' : 'text-[#6328DF]'
                  }`}
                >
                  {card.kicker}
                </span>
              )}
              <span
                className={`mt-1 text-[12.5px] sm:text-[14.5px] font-bold leading-[1.45] ${
                  isDark ? 'text-indigo-50' : 'text-[#141042]'
                }`}
              >
                {card.title}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
