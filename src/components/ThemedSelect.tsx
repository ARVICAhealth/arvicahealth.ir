import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { getThemedSelectPosition, type MenuPosition } from '../config/themedSelectGeometry';
import { createRafBatch } from '../hooks/rafBatch';
import './ThemedSelect.css';

export interface ThemedSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface ThemedSelectProps {
  id: string;
  name: string;
  value: string;
  options: readonly ThemedSelectOption[];
  placeholder: string;
  isDark: boolean;
  portalRoot: HTMLElement | null;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
}

export const ThemedSelect: React.FC<ThemedSelectProps> = ({
  id,
  name,
  value,
  options,
  placeholder,
  isDark,
  portalRoot,
  onChange,
  required,
  disabled,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  'aria-labelledby': ariaLabelledBy,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuIsVisible, setMenuIsVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const bounds = trigger.getBoundingClientRect();
    const view = window.visualViewport;
    const viewport = {
      left: view?.offsetLeft ?? 0,
      top: view?.offsetTop ?? 0,
      width: view?.width ?? window.innerWidth,
      height: view?.height ?? window.innerHeight,
    };
    const rowScale = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--large-display-scale')) || 1;
    const position = getThemedSelectPosition(bounds, viewport, options.length, rowScale);
    setMenuPosition((current) =>
      current && Object.entries(position).every(([key, value]) => current[key as keyof MenuPosition] === value)
        ? current
        : position,
    );
  }, [options.length]);

  useEffect(() => {
    if (!isOpen) return undefined;

    updateMenuPosition();
    const frame = window.requestAnimationFrame(() => setMenuIsVisible(true));
    const positionBatch = createRafBatch(updateMenuPosition);
    const handleViewportChange = (event?: Event) => {
      if (event?.target instanceof Node && menuRef.current?.contains(event.target)) return;
      positionBatch.schedule();
    };
    const handleOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setIsOpen(false);
      setMenuIsVisible(false);
    };

    window.addEventListener('resize', handleViewportChange, { passive: true });
    window.visualViewport?.addEventListener('resize', handleViewportChange, { passive: true });
    window.visualViewport?.addEventListener('scroll', handleViewportChange, { passive: true });
    document.addEventListener('scroll', handleViewportChange, { capture: true, passive: true });
    document.addEventListener('pointerdown', handleOutsidePointer);

    return () => {
      window.cancelAnimationFrame(frame);
      positionBatch.cancel();
      window.removeEventListener('resize', handleViewportChange);
      window.visualViewport?.removeEventListener('resize', handleViewportChange);
      window.visualViewport?.removeEventListener('scroll', handleViewportChange);
      document.removeEventListener('scroll', handleViewportChange, true);
      document.removeEventListener('pointerdown', handleOutsidePointer);
    };
  }, [isOpen, updateMenuPosition]);

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    const menu = menuRef.current;
    const activeOption = menu?.querySelector<HTMLElement>(`#${id}-option-${activeIndex}`);
    if (!menu || !activeOption) return;
    const menuBox = menu.getBoundingClientRect();
    const optionBox = activeOption.getBoundingClientRect();
    if (optionBox.top < menuBox.top) menu.scrollTop += optionBox.top - menuBox.top;
    else if (optionBox.bottom > menuBox.bottom) menu.scrollTop += optionBox.bottom - menuBox.bottom;
  }, [activeIndex, id, isOpen, menuPosition]);

  const getEnabledIndex = (startIndex: number, direction: 1 | -1) => {
    if (options.length === 0) return -1;
    for (let step = 0; step < options.length; step += 1) {
      const candidate = (startIndex + options.length + (step * direction)) % options.length;
      if (!options[candidate]?.disabled) return candidate;
    }
    return -1;
  };

  const openMenu = (direction: 1 | -1 = 1) => {
    const selectedIndex = options.findIndex((option) => option.value === value && !option.disabled);
    const initialIndex = selectedIndex >= 0
      ? selectedIndex
      : direction === 1
        ? getEnabledIndex(0, 1)
        : getEnabledIndex(options.length - 1, -1);

    setActiveIndex(initialIndex);
    setMenuIsVisible(false);
    setIsOpen(true);
  };

  const closeMenu = (restoreFocus = false) => {
    setIsOpen(false);
    setMenuIsVisible(false);
    // The existing trigger does not unmount. Restore focus now so an Escape
    // cannot enqueue a delayed focus steal from a newly opened dialog.
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  };

  const selectIndex = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    closeMenu(true);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      if (!isOpen) {
        openMenu(direction);
      } else {
        setActiveIndex((current) => getEnabledIndex(current + direction, direction));
      }
      return;
    }

    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const direction = event.key === 'Home' ? 1 : -1;
      const index = direction === 1
        ? getEnabledIndex(0, 1)
        : getEnabledIndex(options.length - 1, -1);
      setActiveIndex(index);
      if (!isOpen) {
        setMenuIsVisible(false);
        setIsOpen(true);
      }
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (isOpen) selectIndex(activeIndex >= 0 ? activeIndex : getEnabledIndex(0, 1));
      else openMenu();
      return;
    }

    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }

    if (event.key === 'Tab' && isOpen) closeMenu();
  };

  const selectedOption = options.find((option) => option.value === value);
  const invalid = ariaInvalid === true || ariaInvalid === 'true';
  const triggerClass = `themed-select__trigger flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3.5 text-sm outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-violet-500/30 motion-reduce:transition-none ${
    disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
  } ${
    invalid
      ? 'border-rose-500 focus-visible:border-rose-500 focus-visible:ring-rose-500/20'
      : isDark
        ? isOpen
          ? 'border-violet-300/65 bg-gradient-to-l from-violet-400/15 to-[#171438] text-white shadow-[0_0_0_1px_rgba(167,139,250,0.08)]'
          : 'border-white/15 bg-gradient-to-l from-[#211C4B] to-[#171438] text-white hover:border-violet-300/45 hover:shadow-[0_8px_24px_-18px_rgba(167,139,250,0.75)]'
        : isOpen
          ? 'border-violet-400 bg-gradient-to-l from-violet-50 to-white text-[#110D3C] shadow-[0_0_0_1px_rgba(139,92,246,0.12)]'
          : 'border-indigo-200 bg-gradient-to-l from-white to-violet-50/45 text-[#110D3C] hover:border-violet-300 hover:shadow-[0_8px_24px_-18px_rgba(99,40,223,0.55)]'
  }`;
  const menuSurface = isDark
    ? 'border-violet-300/25 bg-[linear-gradient(160deg,rgba(35,29,82,0.99),rgba(18,16,47,0.99))] text-indigo-50 shadow-[0_24px_56px_-24px_rgba(5,3,24,0.92),0_8px_24px_-14px_rgba(124,92,255,0.45)]'
    : 'border-violet-200/90 bg-[linear-gradient(160deg,rgba(255,255,255,0.99),rgba(247,244,255,0.99))] text-[#17123F] shadow-[0_24px_56px_-24px_rgba(45,24,110,0.4),0_8px_24px_-14px_rgba(99,40,223,0.32)]';

  const dropdown = (
    <div
      ref={menuRef}
      dir="rtl"
      onMouseDown={(event) => {
        // Keep focus on the combobox when clicking an option, but leave the
        // native scrollbar free to be dragged.
        if (event.target instanceof Element && event.target.closest('[role=option]')) event.preventDefault();
      }}
      id={`${id}-listbox`}
      role="listbox"
      aria-labelledby={ariaLabelledBy}
      aria-hidden={!isOpen}
      hidden={!isOpen}
      className={`themed-select__menu fixed z-[130] overflow-y-auto rounded-2xl border p-1.5 backdrop-blur-xl transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${menuSurface} ${
        isOpen && menuIsVisible
          ? 'translate-y-0 scale-100 opacity-100'
          : menuPosition?.opensAbove
            ? 'translate-y-1 scale-[0.98] opacity-0'
            : '-translate-y-1 scale-[0.98] opacity-0'
      }`}
      style={{
        top: menuPosition?.top ?? 0,
        left: menuPosition?.left ?? 0,
        width: menuPosition?.width ?? 'auto',
        maxHeight: menuPosition?.maxHeight ?? 280,
        transformOrigin: menuPosition?.opensAbove ? 'bottom center' : 'top center',
      }}
    >
      {options.map((option, index) => {
        const isSelected = option.value === value;
        const isActive = index === activeIndex;
        return (
          <div
            key={option.value}
            id={`${id}-option-${index}`}
            role="option"
            aria-selected={isSelected}
            aria-disabled={option.disabled || undefined}
            onMouseEnter={() => !option.disabled && setActiveIndex(index)}
            onClick={() => selectIndex(index)}
            className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-right text-sm transition-colors motion-reduce:transition-none ${
              option.disabled ? 'cursor-not-allowed opacity-50' : ''
            } ${
              isSelected
                ? isDark
                  ? 'bg-violet-400/20 text-violet-100'
                  : 'bg-violet-100/90 text-[#5423C8]'
                : isActive
                  ? isDark
                    ? 'bg-white/[0.08] text-white'
                    : 'bg-violet-50 text-[#28175E]'
                  : isDark
                    ? 'text-indigo-100/90 hover:bg-white/[0.06]'
                    : 'text-[#251D55] hover:bg-violet-50/80'
            }`}
          >
            <span className="themed-select__option-label">{option.label}</span>
            {isSelected ? (
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${isDark ? 'bg-violet-400/20 text-violet-200' : 'bg-violet-100 text-violet-700'}`}>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            ) : <span aria-hidden="true" className="h-6 w-6 shrink-0" />}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="relative min-w-0">
      <input type="hidden" name={name} value={value} />
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        dir="rtl"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-listbox`}
        aria-activedescendant={isOpen && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (isOpen ? closeMenu() : openMenu())}
        onBlur={(event) => {
          if (event.relatedTarget && !menuRef.current?.contains(event.relatedTarget)) closeMenu();
        }}
        onKeyDown={handleKeyDown}
        className={triggerClass}
        data-select-theme={isDark ? 'dark' : 'light'}
      >
        <span className={`themed-select__value min-w-0 text-right ${selectedOption ? '' : 'themed-select__placeholder'}`}>
          {selectedOption?.label ?? placeholder}
        </span>
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${isDark ? 'bg-white/[0.07] text-violet-200' : 'bg-violet-100/80 text-violet-700'}`}>
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
        </span>
      </button>
      {portalRoot ? createPortal(dropdown, portalRoot) : null}
    </div>
  );
};
