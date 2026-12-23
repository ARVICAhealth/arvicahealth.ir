import React from 'react';
import { MessageCircle, ShieldCheck, SlidersHorizontal, Zap } from 'lucide-react';
import { AGENT_ARTWORK_WIDTH, AGENT_ARTWORK_HEIGHT } from '../../config/ecosystemConfig';
import { AGENT_WORKFLOW_ROLES, type AgentWorkflowRole } from '../../config/agentWorkflowConfig';
import type { ThemeMode } from '../../config/heroConfig';
import blue from '../../assets/hero/assistant-workflow/blue-450.webp';
import blue240 from '../../assets/hero/assistant-workflow/blue-240w.webp';
import green from '../../assets/hero/assistant-workflow/green-450.webp';
import green240 from '../../assets/hero/assistant-workflow/green-240w.webp';
import purple from '../../assets/hero/assistant-workflow/purple-450.webp';
import purple240 from '../../assets/hero/assistant-workflow/purple-240w.webp';
import red from '../../assets/hero/assistant-workflow/red-450.webp';
import red240 from '../../assets/hero/assistant-workflow/red-240w.webp';
import { useArtworkCarousel } from './useArtworkCarousel';
import { SlidingHighlight } from '../SlidingHighlight';
import './AgentWorkflowCarousel.css';

const ARTWORK: Record<AgentWorkflowRole, string> = { blue, green, purple, red };
const THUMBNAIL_ARTWORK: Record<AgentWorkflowRole, string> = { blue: blue240, green: green240, purple: purple240, red: red240 };
function carouselArtworkSizes(width: number) {
  return [
    `(min-width: 7680px) and (min-height: 2160px) ${Math.ceil(width * 2)}px`,
    `(min-width: 5120px) and (min-height: 1800px) ${Math.ceil(width * 1.75)}px`,
    `(min-width: 3840px) and (min-height: 1400px) ${Math.ceil(width * 1.5)}px`,
    `(min-width: 3200px) and (min-height: 1200px) ${Math.ceil(width * 1.3)}px`,
    `(min-width: 2560px) and (min-height: 900px) ${Math.ceil(width * 1.15)}px`,
    `${Math.ceil(width)}px`,
  ].join(', ');
}

const TASK_STYLES = [
  { id: 'guide', icon: MessageCircle },
  { id: 'routine', icon: Zap },
  { id: 'review', icon: ShieldCheck },
] as const;
const PERSIAN_NUMBERS = ['۱', '۲', '۳', '۴'];

interface AgentIllustrationSceneProps {
  theme: ThemeMode;
  isStatic: boolean;
  isInView: boolean;
  isPaused: boolean;
}

export const AgentIllustrationScene: React.FC<AgentIllustrationSceneProps> = ({ theme, isStatic, isInView, isPaused }) => {
  const {
    selected, setSelected, sceneScale, frameRef, tabRefs, id, panelId,
    onTabKeyDown, onTouchStart, onTouchEnd, onTouchCancel,
  } = useArtworkCarousel(AGENT_WORKFLOW_ROLES.length);
  const tabsRef = React.useRef<HTMLDivElement>(null);
  const role = AGENT_WORKFLOW_ROLES[selected];
  const animate = !isStatic && isInView && !isPaused;

  return (
    <div
      ref={frameRef}
      data-testid="ai-agents-scene"
      className="relative h-full w-full overflow-visible select-none"
    >
      <div
        className="ecosystem-agent-artboard"
        style={{ width: AGENT_ARTWORK_WIDTH, height: AGENT_ARTWORK_HEIGHT, transform: `scale(${sceneScale})`, '--artwork-scale': Math.max(sceneScale, 0.01) } as React.CSSProperties}
      >
        <div
          className={`agent-workflow${theme === 'dark' ? ' agent-workflow--dark' : ''}${animate ? ' agent-workflow--animated' : ''}`}
          data-role={role.id}
          aria-label="نمونه دستیارهای وظیفه‌محور"
        >
          <div className="agent-workflow__header">
            <strong>نمونه گردش‌کار</strong>
            <span className="agent-workflow__sample" dir="rtl">{PERSIAN_NUMBERS[selected]} از ۴</span>
          </div>
          <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${role.id}`}
            className="agent-workflow__panel"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            onTouchCancel={onTouchCancel}
          >
            <div className="agent-workflow__state" key={role.id}>
              <svg className="agent-workflow__connections" viewBox="0 0 400 420" aria-hidden="true" focusable="false">
                <path d="M 136 179 C 160 179,149 89,173 89" stroke="#55bfa9" />
                <path d="M 136 179 L173 179" stroke="#9e7bfa" />
                <path d="M 136 179 C 160 179,149 269,173 269" stroke="#d3a35b" />
              </svg>
              <div className="agent-workflow__node">
                <img src={ARTWORK[role.id]} srcSet={`${THUMBNAIL_ARTWORK[role.id]} 240w, ${ARTWORK[role.id]} 450w`} sizes={carouselArtworkSizes(181 * sceneScale)} alt="" loading="lazy" decoding="async" draggable={false} width={450} height={373} />
                <span className="agent-workflow__node-label">{role.label}</span>
              </div>
              <div className="agent-workflow__cards">
                {role.tasks.map((task, index) => {
                  const { id: style, icon: Icon } = TASK_STYLES[index];
                  return (
                    <div className={`agent-workflow__task agent-workflow__task--${style}`} key={style}>
                      <span className="agent-workflow__icon" aria-hidden="true"><Icon /></span>
                      <span><strong>{task.title}</strong><small>{task.detail}</small></span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="agent-workflow__footer">
              <SlidersHorizontal aria-hidden="true" />
              متناسب با نقش و تنظیمات هر مجموعه
            </div>
          </div>
          <div className="agent-workflow__tabs" ref={tabsRef} role="tablist" aria-label="انتخاب دستیار" onKeyDown={onTabKeyDown}>
            <SlidingHighlight containerRef={tabsRef} activeKey={selected} motion={animate} />
            {AGENT_WORKFLOW_ROLES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`${id}-tab-${item.id}`}
                aria-controls={panelId}
                aria-selected={selected === index}
                  data-highlight-current={selected === index}
                aria-label={item.label}
                tabIndex={selected === index ? 0 : -1}
                data-role={item.id}
                className="agent-workflow__tab"
                ref={el => { tabRefs.current[index] = el; }}
                onClick={() => setSelected(index)}
              >
                <img src={THUMBNAIL_ARTWORK[item.id]} srcSet={`${THUMBNAIL_ARTWORK[item.id]} 240w, ${ARTWORK[item.id]} 450w`} sizes={carouselArtworkSizes(54 * sceneScale)} alt="" loading="lazy" decoding="async" width={54} height={42} draggable={false} />
                <span>{item.short}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
