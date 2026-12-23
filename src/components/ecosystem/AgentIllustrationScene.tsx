import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { MessageCircle, ShieldCheck, SlidersHorizontal, Zap } from 'lucide-react';
import { AGENT_ARTWORK_WIDTH, AGENT_ARTWORK_HEIGHT, computeAgentArtworkScale } from '../../config/ecosystemConfig';
import { AGENT_WORKFLOW_ROLES, cycleAgentRoleIndex, resolveAgentSwipe, type AgentWorkflowRole } from '../../config/agentWorkflowConfig';
import type { ThemeMode } from '../../config/heroConfig';
import blue from '../../assets/hero/assistant-workflow/blue-450.webp';
import green from '../../assets/hero/assistant-workflow/green-450.webp';
import purple from '../../assets/hero/assistant-workflow/purple-450.webp';
import red from '../../assets/hero/assistant-workflow/red-450.webp';
import './AgentWorkflowCarousel.css';

const ARTWORK: Record<AgentWorkflowRole, string> = { blue, green, purple, red };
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
  const [selected, setSelected] = useState(0);
  const [sceneScale, setSceneScale] = useState(1);
  const frameRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const id = useId();
  const role = AGENT_WORKFLOW_ROLES[selected];
  const animate = !isStatic && isInView && !isPaused;
  const panelId = `${id}-panel`;

  // Keep the approved composition proportional to the actual card, not the viewport.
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

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number;
    if (event.key === 'ArrowLeft') next = cycleAgentRoleIndex(selected, 1); // RTL order
    else if (event.key === 'ArrowRight') next = cycleAgentRoleIndex(selected, -1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = AGENT_WORKFLOW_ROLES.length - 1;
    else return;
    event.preventDefault();
    setSelected(next);
    tabRefs.current[next]?.focus();
  };

  const onTouchStart = (event: React.TouchEvent) => {
    touchStart.current = event.touches.length === 1
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
      : null;
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end || event.touches.length) return;
    const direction = resolveAgentSwipe(end.clientX - start.x, end.clientY - start.y);
    if (direction) setSelected(index => cycleAgentRoleIndex(index, direction));
  };

  return (
    <div
      ref={frameRef}
      data-testid="ai-agents-scene"
      className="relative h-full w-full overflow-visible select-none"
    >
      <div
        className="ecosystem-agent-artboard"
        style={{ width: AGENT_ARTWORK_WIDTH, height: AGENT_ARTWORK_HEIGHT, transform: `scale(${sceneScale})` }}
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
            onTouchCancel={() => { touchStart.current = null; }}
          >
            <div className="agent-workflow__state" key={role.id}>
              <svg className="agent-workflow__connections" viewBox="0 0 400 420" aria-hidden="true" focusable="false">
                <path d="M 136 179 C 160 179,149 89,173 89" stroke="#55bfa9" />
                <path d="M 136 179 L173 179" stroke="#9e7bfa" />
                <path d="M 136 179 C 160 179,149 269,173 269" stroke="#d3a35b" />
              </svg>
              <div className="agent-workflow__node">
                <img src={ARTWORK[role.id]} alt="" loading="lazy" decoding="async" draggable={false} width={450} height={373} />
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
          <div className="agent-workflow__tabs" role="tablist" aria-label="انتخاب دستیار" onKeyDown={onTabKeyDown}>
            {AGENT_WORKFLOW_ROLES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`${id}-tab-${item.id}`}
                aria-controls={panelId}
                aria-selected={selected === index}
                aria-label={item.label}
                tabIndex={selected === index ? 0 : -1}
                data-role={item.id}
                className="agent-workflow__tab"
                ref={el => { tabRefs.current[index] = el; }}
                onClick={() => setSelected(index)}
              >
                <img src={ARTWORK[item.id]} alt="" loading="lazy" decoding="async" width={54} height={42} draggable={false} />
                <span>{item.short}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
