import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Headset } from 'lucide-react';
import type { ThemeMode } from '../config/heroConfig';
import reception from '../assets/team/reception.webp';
import reception440 from '../assets/team/reception-440w.webp';
import patient from '../assets/team/patient.webp';
import patient440 from '../assets/team/patient-440w.webp';
import manager from '../assets/team/manager.webp';
import manager440 from '../assets/team/manager-440w.webp';
import sampleRack from '../assets/team/sample-rack.webp';
import flask from '../assets/team/flask.webp';
import './CharacterTeamSection.css';

/** Account for the scene's actual cap and native TV zoom, not just viewport width. */
function teamImageSizes(fraction: number) {
  const maxWidth = 976 * fraction;
  return [
    `(min-width: 7680px) and (min-height: 2160px) ${Math.ceil(maxWidth * 2)}px`,
    `(min-width: 5120px) and (min-height: 1800px) ${Math.ceil(maxWidth * 1.75)}px`,
    `(min-width: 3840px) and (min-height: 1400px) ${Math.ceil(maxWidth * 1.5)}px`,
    `(min-width: 3200px) and (min-height: 1200px) ${Math.ceil(maxWidth * 1.3)}px`,
    `(min-width: 2560px) and (min-height: 900px) ${Math.ceil(maxWidth * 1.15)}px`,
    `(min-width: 1280px) min(${Math.ceil(maxWidth)}px, ${53.7 * fraction}vw)`,
    `min(${Math.ceil(688 * fraction)}px, ${100 * fraction}vw)`,
  ].join(', ');
}

interface CharacterTeamSectionProps {
  theme: ThemeMode;
  isStatic: boolean;
  onRequestDemo: () => void;
  onFreeAdvice: () => void;
}

export function CharacterTeamSection({ theme, isStatic, onRequestDemo, onFreeAdvice }: CharacterTeamSectionProps) {
  const accentRef = useRef<HTMLSpanElement>(null);
  const [accentInView, setAccentInView] = useState(isStatic);

  useEffect(() => {
    if (isStatic) {
      setAccentInView(true);
      return;
    }

    const accent = accentRef.current;
    if (!accent || typeof IntersectionObserver === 'undefined') {
      setAccentInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setAccentInView(entry.isIntersecting),
      { threshold: 0.6 }
    );
    observer.observe(accent);
    return () => observer.disconnect();
  }, [isStatic]);

  return (
    <section
      id="character-team"
      dir="rtl"
      aria-labelledby="character-team-title"
      data-theme={theme}
      className="character-team"
    >
      <div className="character-team__copy">
        <h2 id="character-team-title">
          <span className="block">پایه هوشمند آزمایشگاه شما،</span>
          برای{' '}
          <span
            ref={accentRef}
            className={`character-team__accent${accentInView ? ' is-marked' : ''}`}
          >
            آینده ساخته می‌شود.
          </span>
        </h2>
        <p>
          با <span className="font-extrabold text-[var(--team-accent)]">آرویکا</span>، زیرساخت دیجیتالی را متناسب با مسیر کاری خود بسازید؛{' '}
          <span className="min-[1280px]:block">از خودکارسازی کارهای منتخب تا همراهی هوشمندتر.</span>
        </p>
        <div className="character-team__actions">
          <button type="button" onClick={onRequestDemo} className="character-team__demo">
            <ArrowRight aria-hidden="true" />
            درخواست دمو
          </button>
          <button type="button" onClick={onFreeAdvice} className="character-team__consultation">
            <Headset aria-hidden="true" />
            گفت‌وگوی اولیه
          </button>
        </div>
      </div>
      <div className="character-team__art">
        <div className="character-team__lab" aria-hidden="true">
          <div className="character-team__halo" />
          <div className="character-team__panel character-team__panel--rear" />
          <div className="character-team__panel character-team__panel--front">
            <svg viewBox="0 0 100 48" fill="none">
              <path d="M5 42h90M5 30h90M5 18h90M5 6h90" stroke="currentColor" opacity=".3" />
              <path d="m5 35 15-9 12 4 14-15 13 9 12-12 10 7 14-14" stroke="currentColor" strokeWidth="2" />
            </svg>
          </div>
          <div className="character-team__platform" />
          <img className="character-team__rack" src={sampleRack} width={429} height={297} alt="" loading={isStatic ? 'eager' : 'lazy'} decoding="async" fetchPriority="low" />
          <img className="character-team__flask" src={flask} width={237} height={297} alt="" loading={isStatic ? 'eager' : 'lazy'} decoding="async" fetchPriority="low" />
        </div>
        <img className="character-team__manager" src={manager} srcSet={`${manager440} 440w, ${manager} 804w`} sizes={teamImageSizes(0.335)} width={804} height={741} alt="دستیار بنفش با عینک و نمودار" loading={isStatic ? 'eager' : 'lazy'} decoding="async" />
        <img className="character-team__reception" src={reception} srcSet={`${reception440} 440w, ${reception} 654w`} sizes={teamImageSizes(0.2725)} width={654} height={771} alt="دستیار سبز در حال دست تکان دادن با تبلت" loading={isStatic ? 'eager' : 'lazy'} decoding="async" />
        <img className="character-team__patient" src={patient} srcSet={`${patient440} 440w, ${patient} 858w`} sizes={teamImageSizes(0.3575)} width={858} height={807} alt="دستیار آبی با هدست و روپوش سفید" loading={isStatic ? 'eager' : 'lazy'} decoding="async" />
      </div>
      <svg className="character-team__molecule" aria-hidden="true" viewBox="0 0 148 143" fill="none">
        <path d="M0 63l38-6 18-36 39-5 24 29-18 36-39 6-24-30M62 87 45 121 8 127 0 114m45 7 22 23m52-99 25-4" stroke="currentColor" strokeWidth="2" />
        <path d="M2 63h0m36-6h0m18-36h0m39-5h0m24 29h0m-18 36h0m-39 6h0m-17 34h0m-37 6h0" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
      </svg>
      <svg className="character-team__dna" aria-hidden="true" viewBox="0 0 108 244" fill="none">
        <path d="M20 14h59M10 34h76M12 54h76M22 74h59M41 94h32m-35 35h31m-50 20h64m-72 20h81m-81 20h82m-73 20h66m-54 20h43" stroke="currentColor" strokeWidth="3" />
        <path d="M44-10C-63 101 134 111 87 209Q74 236 55 254M80-10C159 88-34 119 18 216Q26 235 48 254" stroke="currentColor" strokeWidth="5" />
      </svg>

    </section>
  );
}
