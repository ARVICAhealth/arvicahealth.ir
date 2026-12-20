import React, { useEffect, useRef } from 'react';
import { CalendarDays, Check, Circle, Heart, Home, MessageCircle, MoreHorizontal, Send, Settings } from 'lucide-react';
import type { ChatDemoAction, ChatDemoMessage } from '../../config/ecosystemConfig';

interface AgentChatPanelProps {
  isDark: boolean;
  animate: boolean;
  activeMessages: ChatDemoMessage[];
  activeActions: ChatDemoAction[];
  showAgenticActions: boolean;
  visibleActions: number;
  showTyping: boolean;
  shiftStyle?: React.CSSProperties;
}

export const AgentChatPanel: React.FC<AgentChatPanelProps> = ({
  isDark,
  animate,
  activeMessages,
  activeActions,
  showAgenticActions,
  visibleActions,
  showTyping,
  shiftStyle,
}) => {
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const messages = messagesRef.current;
    if (!messages) return;
    messages.scrollTo({
      top: messages.scrollHeight,
      behavior: animate ? 'smooth' : 'auto',
    });
  }, [activeMessages.length, animate, showTyping]);

  return (
    <div
    data-annotation-part="ai-chat-window"
    className={`absolute overflow-hidden rounded-[19px] border shadow-[0_20px_38px_-16px_rgba(60,44,154,0.42)] ${
      isDark ? 'border-violet-200/35 bg-[#191445]/95' : 'border-white bg-white/95'
    }`}
    style={{
      zIndex: 16,
      top: '8%',
      left: '50%',
      width: 'min(330px, calc(100% - 54px))',
      aspectRatio: '330 / 246',
      transform: `translateX(-50%)${shiftStyle?.transform ? ` ${shiftStyle.transform}` : ''}`,
      transition: shiftStyle?.transition,
    }}
  >
    <div dir="ltr" className="flex h-full">
      <nav
        data-annotation-part="ai-chat-sidebar"
        aria-label="منوی نمایشی دستیار"
        className={`flex w-[34px] shrink-0 flex-col items-center gap-3 py-3 ${
          isDark ? 'bg-[#342477] text-violet-100' : 'bg-[#6545C7] text-white'
        }`}
      >
        {[Home, MessageCircle, CalendarDays, Heart, Settings].map((Icon, index) => (
          <span
            data-annotation-part={`ai-chat-sidebar-item-${index + 1}`}
            key={index}
            className={`flex h-5 w-5 items-center justify-center rounded-md ${
              index === 1 ? 'bg-white/20' : 'opacity-75'
            }`}
          >
            <Icon size={12} strokeWidth={2} />
          </span>
        ))}
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          data-annotation-part="ai-chat-header"
          className={`flex h-[34px] shrink-0 items-center justify-between border-b px-3 ${
            isDark ? 'border-white/10 text-indigo-100' : 'border-violet-100 text-[#2B245C]'
          }`}
          dir="rtl"
        >
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-[10px] font-bold">گفت‌وگو با دستیار</span>
          </div>
          <MoreHorizontal size={15} className="opacity-60" />
        </header>

        <div
          ref={messagesRef}
          data-annotation-part="ai-chat-messages"
          className="scrollbar-hide flex min-h-0 flex-1 flex-col justify-start gap-1 overflow-y-auto px-2.5 py-1.5"
          dir="ltr"
          aria-live="polite"
          aria-label="گفت‌وگوی نمایشی"
        >
          {activeMessages.map((message) => {
            const isAgent = message.sender === 'agent';
            return (
              <div
                data-annotation-part={`ai-chat-message-${message.id}`}
                key={message.id}
                className={`max-w-[90%] shrink-0 rounded-[10px] px-2 py-1 text-[10px] font-medium leading-[1.35] transition-all duration-300 ${
                  isAgent
                    ? 'self-start text-white shadow-[0_4px_10px_-4px_rgba(84,50,185,0.4)]'
                    : isDark
                    ? 'self-end text-indigo-50'
                    : 'self-end text-[#332C64]'
                } translate-y-0 opacity-100`}
                style={{
                  background: isAgent
                    ? isDark
                      ? 'linear-gradient(135deg, #6D28D9 0%, #4F46E5 100%)'
                      : 'linear-gradient(135deg, #7957EA 0%, #9278F2 100%)'
                    : isDark
                    ? 'rgba(255,255,255,0.14)'
                    : 'rgba(239,236,255,0.96)',
                }}
              >
                <span dir="rtl" className="block text-right">{message.text}</span>
              </div>
            );
          })}
          {animate && showTyping && (
            <div
              data-annotation-part="ai-chat-typing-indicator"
              aria-label="پاسخ دستیار در حال آماده‌سازی"
              className={`flex shrink-0 items-center gap-1 self-start rounded-full px-2 py-1 ${
                isDark ? 'bg-violet-300/15' : 'bg-violet-500/10'
              }`}
            >
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className={`h-1.5 w-1.5 rounded-full ${isDark ? 'bg-violet-200' : 'bg-[#7C5CE6]'} animate-pulse`}
                  style={{ animationDelay: `${dot * 180}ms` }}
                />
              ))}
            </div>
          )}
        </div>

        {showAgenticActions && (
          <div
            data-annotation-part="ai-agentic-actions"
            className={`mx-2 mb-1.5 shrink-0 rounded-[9px] border px-2 py-1 ${
              isDark ? 'border-violet-200/15 bg-white/[0.06]' : 'border-violet-100 bg-[#F8F6FF]'
            }`}
            dir="rtl"
            aria-label="مراحل نمایشی انجام درخواست"
            aria-live="polite"
            role="status"
          >
            <div className="mb-0.5 flex items-center justify-between text-[8px] font-bold">
              <span className={isDark ? 'text-indigo-100/80' : 'text-[#625A8F]'}>مراحل انجام درخواست</span>
              <span className={isDark ? 'text-emerald-300' : 'text-emerald-700'}>نمونه {visibleActions}/{activeActions.length}</span>
            </div>
            <ol className="flex flex-col gap-0.5">
              {activeActions.map((action, index) => {
                const completed = index < visibleActions;
                const current = animate && index === visibleActions && visibleActions < activeActions.length;
                return (
                  <li
                    data-annotation-part={`ai-agent-action-${action.id}`}
                    key={action.id}
                    className={`flex min-h-[12px] items-center gap-1.5 text-[9px] leading-tight transition-opacity duration-300 ${
                      completed ? 'opacity-100' : current ? 'opacity-90' : 'opacity-55'
                    }`}
                  >
                    <span className={`grid h-[11px] w-[11px] shrink-0 place-items-center rounded-full ${
                      completed
                        ? 'bg-emerald-500/15 text-emerald-600'
                        : current
                        ? 'bg-violet-500/15 text-violet-600'
                        : isDark ? 'bg-white/10 text-indigo-200/50' : 'bg-violet-100 text-violet-400'
                    }`}>
                      {completed ? <Check size={8} strokeWidth={3} /> : <Circle size={5} fill="currentColor" />}
                    </span>
                    <span className={isDark ? 'text-indigo-100/85' : 'text-[#504970]'}>{action.label}</span>
                    {current && <span className={`mr-auto text-[7px] ${isDark ? 'text-violet-200' : 'text-violet-600'}`}>در حال انجام</span>}
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        <div
          data-annotation-part="ai-chat-composer"
          className={`mx-2 mb-1.5 flex h-[22px] shrink-0 items-center justify-between rounded-lg border px-2 ${
            isDark ? 'border-white/10 bg-white/[0.06]' : 'border-violet-100 bg-[#F8F7FF]'
          }`}
          dir="rtl"
        >
          <span className={`text-[8px] ${isDark ? 'text-indigo-200/60' : 'text-[#938CB5]'}`}>
            نوشتن پیام...
          </span>
          <Send size={11} className={isDark ? 'text-violet-300' : 'text-violet-600'} />
        </div>
      </div>
    </div>
    </div>
  );
};
