import React, { useRef } from 'react';
import type { ThemeMode } from '../../config/heroConfig';
import {
  FAQ_ITEMS,
  stepFaqItemByKey,
  type FaqItemId,
} from '../../config/faqConfig';
import { FAQItem } from './FAQItem';

interface FAQAccordionProps {
  activeFaqId: FaqItemId | null;
  onToggleFaq: (id: FaqItemId) => void;
  theme: ThemeMode;
  isStatic: boolean;
  isInView: boolean;
  isVisible: boolean;
  layoutMode: 'desktop' | 'tablet' | 'mobile';
  onRequestDemo?: () => void;
  onFreeAdvice?: () => void;
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({
  activeFaqId,
  onToggleFaq,
  theme,
  isStatic,
  isInView,
  isVisible,
  layoutMode,
  onRequestDemo,
  onFreeAdvice,
}) => {
  const triggerRefs = useRef<Partial<Record<FaqItemId, HTMLButtonElement | null>>>({});

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    currentId: FaqItemId
  ) => {
    const nextId = stepFaqItemByKey(currentId, e.key);
    if (nextId) {
      e.preventDefault();
      triggerRefs.current[nextId]?.focus();
    }
  };

  return (
    <div
      className="relative z-20 flex w-full flex-col gap-[10px]"
      data-testid="faq-accordion"
    >
      {FAQ_ITEMS.map((item, idx) => (
        <FAQItem
          key={item.id}
          item={item}
          index={idx}
          isOpen={activeFaqId === item.id}
          onToggle={onToggleFaq}
          onKeyDown={handleKeyDown}
          buttonRef={(el) => {
            triggerRefs.current[item.id] = el;
          }}
          theme={theme}
          isStatic={isStatic}
          isInView={isInView}
          isVisible={isVisible}
          layoutMode={layoutMode}
          onRequestDemo={onRequestDemo}
          onFreeAdvice={onFreeAdvice}
        />
      ))}
    </div>
  );
};
