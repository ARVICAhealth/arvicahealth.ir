import React from 'react';
import { MASCOTS_CONFIG, type ThemeMode } from '../../config/heroConfig';
import { CentralConsole } from './CentralConsole';
import { CircularPlatform } from './CircularPlatform';
import { DecorativeLeaves } from './DecorativeLeaves';
import { FloatingInterfaces } from './FloatingInterfaces';
import { MascotCharacter } from './MascotCharacter';

interface HeroCluster3DProps {
  theme: ThemeMode;
  parallax: { nx: number; ny: number };
  isStatic: boolean;
  renderScale?: number;
}

/**
 * Modular 3D illustration stage containing independently positioned,
 * animatable, and parallax-responsive characters, console, platform,
 * orbital rings, botanical leaves, and floating interface cards.
 */
export const HeroCluster3D: React.FC<HeroCluster3DProps> = ({
  theme,
  parallax,
  isStatic,
  renderScale = 1,
}) => {
  return (
    <div
      data-testid="hero-3d-cluster"
      className="pointer-events-none relative h-full w-full select-none"
    >
      {/* Background botanical leaves behind green mascot */}
      <DecorativeLeaves theme={theme} parallax={parallax} isStatic={isStatic} />

      {/* Circular 3D Platform + Glowing Orbital Rings & Orbiting Spheres */}
      <CircularPlatform theme={theme} parallax={parallax} isStatic={isStatic} />

      {/* Central ARVICA Lab Console + Glowing Flask Overlay */}
      <CentralConsole theme={theme} parallax={parallax} isStatic={isStatic} renderScale={renderScale} />

      {/* 3 Floating Frosted Glass 3D Interface Cards */}
      <FloatingInterfaces theme={theme} parallax={parallax} isStatic={isStatic} renderScale={renderScale} />

      {/* 3 Independent Mascot Characters (each with blinking, float, parallax & contact shadow) */}
      <div className="pointer-events-auto">
        {MASCOTS_CONFIG.map((mascot) => (
          <MascotCharacter
            key={mascot.id}
            config={mascot}
            theme={theme}
            parallax={parallax}
            isStatic={isStatic}
            renderScale={renderScale}
          />
        ))}
      </div>
    </div>
  );
};
