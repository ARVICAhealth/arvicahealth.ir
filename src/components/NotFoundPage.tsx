import type { ThemeMode } from '../config/heroConfig';
import fourLeft520 from '../assets/notfound/four-left-520.webp';
import fourLeft1040 from '../assets/notfound/four-left-1040.webp';
import fourRight520 from '../assets/notfound/four-right-520.webp';
import fourRight1040 from '../assets/notfound/four-right-1040.webp';
import dish600 from '../assets/notfound/dish-green-600.webp';
import dish1200 from '../assets/notfound/dish-green-1200.webp';
import dish840 from '../assets/notfound/dish-green-840.webp';
import blue400 from '../assets/notfound/blue-400.webp';
import blue800 from '../assets/notfound/blue-800.webp';
import purple480 from '../assets/notfound/purple-480.webp';
import purple960 from '../assets/notfound/purple-960.webp';
import tube320 from '../assets/notfound/tube-320.webp';
import tube640 from '../assets/notfound/tube-640.webp';
import './NotFoundPage.css';

function zoomAwareSizes(sizes: string) {
  const width = Number(/([0-9]+)px,/.exec(sizes)?.[1] || 300);
  return [
    `(min-width: 7680px) and (min-height: 2160px) ${width * 2}px`,
    `(min-width: 5120px) and (min-height: 1800px) ${Math.ceil(width * 1.75)}px`,
    `(min-width: 3840px) and (min-height: 1400px) ${Math.ceil(width * 1.5)}px`,
    `(min-width: 3200px) and (min-height: 1200px) ${Math.ceil(width * 1.3)}px`,
    `(min-width: 2560px) and (min-height: 900px) ${Math.ceil(width * 1.15)}px`,
    sizes,
  ].join(', ');
}

type Layer = { key: string; small: string; large: string; smallW: number; largeW: number; sizes: string };

// Order is paint order: back to front.
const LAYERS: Layer[] = [
  { key: 'four-left', small: fourLeft520, large: fourLeft1040, smallW: 520, largeW: 836, sizes: '(min-width: 1100px) 300px, 27vw' },
  { key: 'four-right', small: fourRight520, large: fourRight1040, smallW: 520, largeW: 869, sizes: '(min-width: 1100px) 300px, 27vw' },
  { key: 'dish', small: dish600, large: dish1200, smallW: 600, largeW: 1200, sizes: '(min-width: 1100px) 380px, 34vw' },
  { key: 'tube', small: tube320, large: tube640, smallW: 320, largeW: 640, sizes: '(min-width: 1100px) 170px, 15vw' },
  { key: 'blue', small: blue400, large: blue800, smallW: 400, largeW: 800, sizes: '(min-width: 1100px) 200px, 19vw' },
  { key: 'purple', small: purple480, large: purple960, smallW: 480, largeW: 960, sizes: '(min-width: 1100px) 240px, 23vw' },
];

export function NotFoundPage({ theme }: { theme: ThemeMode }) {
  return (
    <main className={`nf ${theme === 'dark' ? 'nf--dark' : ''}`} dir="rtl" lang="fa">
      <div className="nf__scene" aria-hidden="true">
        <div className="nf__glow" />
        <div className="nf__floor" />
        {LAYERS.map((layer) => (
          <img
            key={layer.key}
            className={`nf__layer nf__layer--${layer.key}`}
            src={layer.small}
            srcSet={`${layer.small} ${layer.smallW}w, ${layer.key === 'dish' ? `${dish840} 840w, ` : ''}${layer.large} ${layer.largeW}w`}
            sizes={zoomAwareSizes(layer.sizes)}
            alt=""
            decoding="async"
            draggable={false}
          />
        ))}
        <span className="nf__bubble nf__bubble--a" />
        <span className="nf__bubble nf__bubble--b" />
        <span className="nf__bubble nf__bubble--c" />
        <span className="nf__bubble nf__bubble--d" />
      </div>
      <div className="nf__copy">
        <span className="nf__eyebrow">خطای ۴۰۴</span>
        <h1 className="nf__title">این صفحه از آزمایشگاه ما فرار کرده!</h1>
        <p className="nf__text">
          دستیارهای آرویکا همه قفسه‌ها را گشتند، ولی اثری از آن پیدا نکردند. شاید آدرس کمی جابه‌جا شده باشد.
        </p>
      </div>
    </main>
  );
}
