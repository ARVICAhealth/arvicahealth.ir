import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  CHAT_DEMO_CONVERSATIONS,
  AGENT_ARTWORK_WIDTH,
  AGENT_ARTWORK_HEIGHT,
  computeAgentArtworkScale,
  ECOSYSTEM_ANIMATION_CONFIG,
  type ChatDemoMessage,
} from '../../config/ecosystemConfig';
import type { ThemeMode } from '../../config/heroConfig';
import { AgentChatPanel } from './AgentChatPanel';
import assetCircularPlatform from '../../assets/hero/circular-platform.webp';
import assetMascotGreen560 from '../../assets/hero/mascot-green-560.webp';
import assetMascotPurple560 from '../../assets/hero/mascot-purple-560.webp';

interface AgentIllustrationSceneProps {
  theme: ThemeMode;
  parallax: { nx: number; ny: number };
  isStatic: boolean;
  isInView: boolean;
  isPaused: boolean;
}

export const AgentIllustrationScene: React.FC<AgentIllustrationSceneProps> = ({
  theme,
  parallax,
  isStatic,
  isInView,
  isPaused,
}) => {
  const isDark = theme === 'dark';
  const [sceneInView, setSceneInView] = useState(false);
  const animate = !isStatic && isInView && sceneInView && !isPaused;
  const animateChat = !isStatic && isInView && sceneInView;
  const [convIndex, setConvIndex] = useState(0);
  const [demoPhase, setDemoPhase] = useState(isStatic ? 6 : 1);
  const [conversationHistory, setConversationHistory] = useState<ChatDemoMessage[]>([]);
  const frameRef = useRef<HTMLDivElement>(null);
  const historySequence = useRef(0);
  const [sceneScale, setSceneScale] = useState(1);
  // Scale one fixed composition to its actual container rather than to the viewport.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const sync = () => setSceneScale(computeAgentArtworkScale(frame.getBoundingClientRect().width));
    sync();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(sync);
      observer.observe(frame);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof IntersectionObserver === 'undefined') {
      setSceneInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setSceneInView(entry.isIntersecting);
    }, { threshold: 0 });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  // Cycle realistic chat conversations & typing progression when active
  useEffect(() => {
    if (!animateChat) return;

    let phase = demoPhase;
    const timer = window.setInterval(() => {
      if (phase >= 7) {
        const completedConversation = CHAT_DEMO_CONVERSATIONS[convIndex];
        const sequence = historySequence.current++;
        setConversationHistory((history) => [
          ...history,
          ...completedConversation.messages.map((message) => ({
            ...message,
            id: `${message.id}-history-${sequence}`,
          })),
        ].slice(-4));
        setConvIndex((current) => (current + 1) % CHAT_DEMO_CONVERSATIONS.length);
        phase = 1;
      } else {
        phase += 1;
      }
      setDemoPhase(phase);
    }, ECOSYSTEM_ANIMATION_CONFIG.chatCycleIntervalMs / 3);

    return () => window.clearInterval(timer);
  }, [animateChat, convIndex]);

  const activeConversation = CHAT_DEMO_CONVERSATIONS[convIndex];
  const visibleBubbles = isStatic ? 2 : demoPhase === 0 ? 0 : demoPhase < 6 ? 1 : 2;
  const activeMessages = [
    ...conversationHistory,
    ...activeConversation.messages.slice(0, visibleBubbles),
  ];
  const visibleActions = isStatic ? activeConversation.actions.length : demoPhase >= 4 ? Math.min(demoPhase - 3, activeConversation.actions.length) : 0;
  const showAgenticActions = activeConversation.requiresAgenticWorkflow && (isStatic || demoPhase >= 3);
  const shift = (factorX: number, factorY: number) =>
    animate
      ? {
          transform: `translate3d(${(parallax.nx * factorX).toFixed(2)}px, ${(parallax.ny * factorY).toFixed(2)}px, 0)`,
          transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }
      : undefined;

  return (
    <div
      ref={frameRef}
      data-testid="ai-agents-scene"
      className="relative h-full w-full overflow-visible select-none"
    >
      <div className="ecosystem-agent-artboard" style={{ width: AGENT_ARTWORK_WIDTH, height: AGENT_ARTWORK_HEIGHT, transform: `scale(${sceneScale})` }}>
        {/* Ambient Purple & Teal Floor Lighting */}
        <div
          data-annotation-part="ai-agents-stage-light"
          aria-hidden="true"
          className="absolute left-[8%] bottom-[10px] h-[95px] w-[84%] rounded-full blur-[18px]"
          style={{
            background: isDark
              ? 'radial-gradient(60% 60% at 30% 60%, rgba(16, 185, 129, 0.25), transparent), radial-gradient(60% 60% at 72% 60%, rgba(139, 92, 246, 0.4), transparent)'
              : 'radial-gradient(60% 60% at 30% 60%, rgba(110, 231, 183, 0.28), transparent), radial-gradient(60% 60% at 72% 60%, rgba(167, 139, 250, 0.32), transparent)',
          }}
        />

        {/* Circular Illuminated Platform */}
        <div
          data-annotation-part="ai-agents-stage"
          className="absolute left-[4%] bottom-[12px] w-[92%] h-[70px]"
          style={{ zIndex: 20, ...shift(4, 3) }}
        >
          <img
            src={assetCircularPlatform}
            alt=""
            draggable={false}
            className="h-full w-full object-contain object-bottom"
            style={{
              filter: isDark
                ? 'brightness(0.78) contrast(1.12) drop-shadow(0 12px 26px rgba(109,40,217,0.58))'
                : 'drop-shadow(0 10px 20px rgba(124,108,230,0.3))',
            }}
          />
        </div>

        {/* Decorative Translucent Botanical Leaves Behind Green Mascot */}
        <div
          data-annotation-part="ai-agents-leaves"
          aria-hidden="true"
          className="absolute left-[16px] bottom-[52px] h-[116px] w-[78px]"
          style={{ zIndex: 14, ...shift(6, 4) }}
        >
          <svg
            viewBox="0 0 152 214"
            className={`h-full w-full overflow-visible ${animate ? 'anim-leaf' : ''}`}
            style={{ transformOrigin: '92% 94%' }}
          >
            <defs>
              <linearGradient id="eco-leaf-1" x1="15%" y1="0%" x2="90%" y2="100%">
                <stop offset="0%" stopColor={isDark ? '#6EE7B7' : '#A6EFE0'} />
                <stop offset="100%" stopColor={isDark ? '#059669' : '#2C9D8B'} />
              </linearGradient>
            </defs>
            <path
              d="M 140 202 C 118 145, 72 68, 72 8 C 115 24, 148 88, 146 168 C 145 186, 142 198, 140 202 Z"
              fill="url(#eco-leaf-1)"
              opacity="0.88"
            />
            <path
              d="M 136 206 C 90 182, 22 140, 6 88 C 52 84, 108 118, 134 176 C 138 188, 138 198, 136 206 Z"
              fill="url(#eco-leaf-1)"
              opacity="0.82"
            />
          </svg>
        </div>

        <AgentChatPanel
          isDark={isDark}
          animate={animateChat}
          activeMessages={activeMessages}
          activeActions={activeConversation.actions}
          showAgenticActions={showAgenticActions}
          visibleActions={visibleActions}
          showTyping={demoPhase === 2}
          shiftStyle={shift(8, 5)}
        />

        {/* The two original mascots stand together on the foreground stage. */}
        <div
          data-annotation-part="ai-agents-team"
          className="absolute bottom-[14px] left-1/2 z-[30] h-[185px] w-full max-w-[310px] -translate-x-1/2 pointer-events-none"
        >
          <div
            data-annotation-part="ai-agents-green-character"
            className="absolute bottom-0 left-0 h-[175px] w-[140px]"
            style={{ zIndex: 32, ...shift(8, 5) }}
          >
            <div aria-hidden="true" className="absolute left-[26%] top-[92%] h-[8px] w-[54%] rounded-full blur-[4px]" style={{ background: isDark ? 'rgba(4,4,20,0.75)' : 'rgba(18,86,68,0.34)' }} />
            <div className={`relative h-full w-full ${animate ? 'anim-float' : ''}`} style={{ ['--float-dur' as string]: `${ECOSYSTEM_ANIMATION_CONFIG.mascotFloatDurationSec}s`, ['--float-amp' as string]: '-3px' } as React.CSSProperties}>
              <img src={assetMascotGreen560} alt="نمونه تصویری پشتیبان گردش‌کار آزمایشگاه" draggable={false} className="h-full w-full object-contain" />
            </div>
          </div>

          <div
            data-annotation-part="ai-agents-purple-character"
            className="absolute bottom-0 right-0 h-[175px] w-[140px]"
            style={{ zIndex: 33, ...shift(9, 5) }}
          >
            <div aria-hidden="true" className="absolute left-[24%] top-[92%] h-[8px] w-[54%] rounded-full blur-[4px]" style={{ background: isDark ? 'rgba(4,4,20,0.75)' : 'rgba(68,38,142,0.34)' }} />
            <div className={`relative h-full w-full ${animate ? 'anim-float' : ''}`} style={{ ['--float-dur' as string]: `${ECOSYSTEM_ANIMATION_CONFIG.mascotFloatDurationSec + 0.5}s`, ['--float-delay' as string]: '0.9s', ['--float-amp' as string]: '-3px' } as React.CSSProperties}>
              <img src={assetMascotPurple560} alt="نمونه تصویری همراه گزارش‌گیری آزمایشگاه" draggable={false} className="h-full w-full object-contain" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
