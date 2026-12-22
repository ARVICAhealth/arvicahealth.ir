import React from 'react';
import labPlatformArtwork from '../../assets/ecosystem/lab-platform-artwork.webp';
import type { ThemeMode } from '../../config/heroConfig';

interface DashboardIllustrationSceneProps {
  theme: ThemeMode;
}

export const DashboardIllustrationScene: React.FC<DashboardIllustrationSceneProps> = ({ theme }) => {
  const isDark = theme === 'dark';

  return (
    <div
      data-testid="lab-platform-scene"
      className="relative h-full w-full overflow-hidden select-none"
    >
      <div
        aria-hidden="true"
        data-annotation-part="lab-platform-light"
        className="pointer-events-none absolute bottom-[16px] left-[6%] h-[120px] w-[88%] rounded-full blur-[22px]"
        style={{
          background: isDark
            ? 'radial-gradient(65% 60% at 48% 55%, rgba(91, 74, 216, 0.42), transparent 72%)'
            : 'radial-gradient(65% 60% at 48% 55%, rgba(118, 137, 246, 0.34), transparent 72%)',
        }}
      />

      <img
        src={labPlatformArtwork}
        alt="نمایشگر و تلفن همراه پلتفرم دیجیتال آزمایشگاه روی یک پایه مشترک"
        draggable={false}
        decoding="async"
        loading="lazy"
        data-annotation-part="lab-platform-artwork"
        className="absolute inset-0 h-full w-full object-contain object-center"
        style={{ filter: isDark ? 'brightness(0.88) contrast(1.05)' : undefined }}
      />
    </div>
  );
};
