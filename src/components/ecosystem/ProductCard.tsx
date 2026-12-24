import React from 'react';
import { Check, FlaskConical, MessageSquare } from 'lucide-react';
import type { ProductCardContent } from '../../config/ecosystemConfig';
import type { ThemeMode } from '../../config/heroConfig';

interface ProductCardProps {
  content: ProductCardContent;
  theme: ThemeMode;
  isStatic: boolean;
  onExplore: (productId: ProductCardContent['id']) => void;
  onHoverChange: (hovered: boolean) => void;
  renderScene: (parallax: { nx: number; ny: number }) => React.ReactNode;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  content,
  theme,
  isStatic,
  onExplore,
  onHoverChange,
  renderScene,
}) => {
  const isDark = theme === 'dark';
  const isAiAgentsCard = content.id === 'ai-agents';
  // Lighting is CSS-only for both cards. Retain the existing platform-only
  // connector/motion callback, so hovering the assistant carousel cannot
  // restart its animation or interrupt a role switch.
  const handleMouseEnter = () => onHoverChange(true);
  const handleMouseLeave = () => onHoverChange(false);

  const isBlueAccent = content.accentColor === 'blue';

  return (
    <div
      className="ecosystem-product-lighting relative grid w-full min-w-0"
      data-glow-theme={theme}
      data-glow-static={isStatic ? '' : undefined}
    >
      <article
        onMouseEnter={isAiAgentsCard ? undefined : handleMouseEnter}
        onMouseLeave={isAiAgentsCard ? undefined : handleMouseLeave}
        data-testid={`product-card-${content.id}`}
        data-annotation-part={`product-card-${content.id}`}
        className={`group ecosystem-product-card relative w-full min-w-0 overflow-hidden rounded-[26px] border ${
          isDark
            ? 'border-indigo-300/35 bg-[#120F32]/96 shadow-[0_20px_44px_-16px_rgba(4,2,18,0.85)]'
            : 'border-white/95 bg-white/96 shadow-[0_22px_44px_-14px_rgba(116,104,214,0.32)]'
        }`}
      >
        {/* Subtle Internal Glass Reflection & Theme Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background: isDark
              ? isBlueAccent
                ? 'radial-gradient(58% 64% at 28% 72%, rgba(59, 130, 246, 0.18), transparent 72%)'
                : 'radial-gradient(58% 64% at 28% 72%, rgba(139, 92, 246, 0.2), transparent 72%)'
              : 'linear-gradient(135deg, rgba(255,255,255,0.48) 0%, rgba(236,233,255,0.22) 100%)',
          }}
        />

        <div aria-hidden="true" className="ecosystem-product-reflection" />

        {/* Inner Two-Zone Composition: Left 3D Scene + Right RTL Product Info */}
        <div
          dir="ltr"
          className="ecosystem-card-layout relative z-10 w-full"
        >
          {/* Artwork reserves its own aspect ratio, independent of the copy height. */}
          <div className="ecosystem-card-media">
            <div className="ecosystem-card-artwork">
              {renderScene({ nx: 0, ny: 0 })}
            </div>
          </div>

          {/* Right Zone: Product Header, Description, Checkmarks & CTA */}
          <div
            dir="rtl"
            className="ecosystem-card-copy relative flex min-w-0 flex-col justify-between p-5 sm:p-6 md:py-5 md:pr-6 md:pl-3 text-right"
          >
            <div>
              {/* Title + Rounded Squircle Icon Badge */}
              <div className="flex items-center justify-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[13px] shadow-sm"
                  style={{
                    background: isBlueAccent
                      ? isDark
                        ? 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)'
                        : '#DFE8FF'
                      : isDark
                      ? 'linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)'
                      : 'linear-gradient(135deg, #9873F8 0%, #7C4DFF 100%)',
                  }}
                >
                  {isBlueAccent ? (
                    <FlaskConical
                      className={`h-[21px] w-[21px] ${isDark ? 'text-white' : 'text-[#2563EB]'}`}
                      strokeWidth={2.2}
                    />
                  ) : (
                    <MessageSquare className="h-[20px] w-[20px] text-white" strokeWidth={2.2} />
                  )}
                </span>
                <h3
                  data-annotation-part={`product-title-${content.id}`}
                  className={`text-[23px] sm:text-[25px] font-extrabold tracking-tight ${
                    isDark ? 'text-white' : 'text-[#110D3C]'
                  }`}
                >
                  {content.title}
                </h3>
              </div>

              {/* Product Description */}
              <p
                data-annotation-part={`product-description-${content.id}`}
                className={`mt-3 text-[14px] sm:text-[14.5px] font-medium leading-[1.68] ${
                  isDark ? 'text-indigo-200/85' : 'text-[#3F3A64]'
                }`}
              >
                {content.description}
              </p>

              {/* 3 Feature Checkmarks */}
              <ul className="mt-3.5 space-y-2">
                {content.features.map((feat) => (
                  <li
                    key={feat.id}
                    data-annotation-part={`product-feature-${feat.id}`}
                    className={`flex items-center gap-2.5 text-[13.5px] sm:text-[14px] font-medium ${
                      isDark ? 'text-indigo-100/90' : 'text-[#2A2552]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full ${
                        isDark
                          ? 'bg-violet-500/35 text-violet-200'
                          : 'bg-[#E5DCFE] text-[#6D28D9]'
                      }`}
                    >
                      <Check className="h-[12px] w-[12px]" strokeWidth={2.8} />
                    </span>
                    <span>{feat.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA Button: بیشتر بدانید */}
            <div className="mt-4 md:mt-3">
              <a
                data-signature-button="secondary"
                data-annotation-part={`product-link-${content.id}`}
                href={content.routeHash}
                onClick={(e) => {
                  e.preventDefault();
                  onExplore(content.id);
                }}
                className={`group/btn inline-flex h-[44px] min-w-[174px] cursor-pointer items-center justify-center gap-2.5 rounded-full px-6 text-[14px] font-bold whitespace-nowrap transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                  isDark
                    ? `text-white shadow-[0_10px_22px_-6px_rgba(124,58,237,0.65)] ${isAiAgentsCard ? '' : 'hover:-translate-y-0.5'}`
                    : `border border-[#4B4573] bg-white/75 text-[#141042] ${isAiAgentsCard ? '' : 'hover:bg-white hover:border-[#6328DF]'}`
                }`}
                style={
                  isDark
                    ? { background: 'linear-gradient(90deg, #7C3AED 0%, #8B5CF6 100%)' }
                    : undefined
                }
              >
                <svg
                  width="15"
                  height="12"
                  viewBox="0 0 15 12"
                  fill="none"
                  aria-hidden="true"
                  className={`shrink-0 transition-transform duration-200 ${isAiAgentsCard ? '' : 'group-hover/btn:translate-x-[3px]'}`}
                >
                  <path
                    d="M1 6H14M14 6L9 1M14 6L9 11"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{content.ctaLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};
