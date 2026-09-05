import React from 'react';
import { Send, ChevronDown, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { Message } from '@/types/chatBot';
import type { Translator } from '@/types/chatBot';

// ── Brand icons ───────────────────────────────────────────────────────────────
const FlameIcon = ({ className = '' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C12 2 8 7 8 11a4 4 0 0 0 8 0c0-1.5-.8-3-2-4.5C13.2 8 13 9 12 9.5 11 9 10 7.5 10 6c0 0 2-2 2-4z"/>
    <path d="M12 14a6 6 0 0 1-6-6c0 4 2 8 6 10 4-2 6-6 6-10a6 6 0 0 1-6 6z" opacity="0.6"/>
  </svg>
);

const UtensilsIcon = ({ className = '' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 2v7c0 1.1.9 2 2 2 1.1 0 2-.9 2-2V2"/><path d="M7 2v20"/>
    <path d="M21 15V2l-3 6"/><path d="M18 2v6l3 6"/><path d="M21 15v7"/>
  </svg>
);

// ── Option chip icons ─────────────────────────────────────────────────────────
const p = { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, xmlns: 'http://www.w3.org/2000/svg' };
const IconCalendar  = () => <svg {...p}><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>;
const IconMapPin    = () => <svg {...p}><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
const IconClock     = () => <svg {...p}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const IconPhone     = () => <svg {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>;
const IconArrowLeft = () => <svg {...p}><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>;
const IconCheck     = () => <svg {...p}><polyline points="20 6 9 17 4 12"/></svg>;
const IconXCircle   = () => <svg {...p}><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>;
const IconStar      = () => <svg {...p}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>;

const buildOptionIconMap = (t: Translator): Record<string, () => React.ReactElement> => ({
  'Promociones': IconStar,
  'Horarios': IconClock,
  'Contacto': IconPhone,
  'Ubicación': IconMapPin,
  'Reservas': IconCalendar,
  [t('chat.option.back')]: IconArrowLeft,
  [t('chat.reservation.locale.san_marcos')]: IconMapPin,
  [t('chat.reservation.locale.la_ronda')]: IconMapPin,
  [t('chat.reservation.cancel')]: IconXCircle,
  [t('chat.reservation.today')]: IconCalendar,
  [t('chat.reservation.tomorrow')]: IconCalendar,
  [t('chat.reservation.confirm_yes')]: IconCheck,
});

const renderText = (text: string) =>
  text.split(/(\*[^*]+\*)/).map((part, i) =>
    part.startsWith('*') && part.endsWith('*')
      ? <strong key={i} className="font-semibold">{part.slice(1, -1)}</strong>
      : <span key={i}>{part}</span>
  );

interface BubbleStyleProps {
  bubbleBorderRadius?: number | string;
  userBubbleBg?:       string;
  botBubbleBg?:        string;
  bubbleFontFamily?:   string;
  bubblePadding?:      number | string;
  userTextColor?:      string;
  botTextColor?:       string;
}

interface ChatBotWindowProps extends BubbleStyleProps {
  /* Mismo motivo que en useChatBot: `useRef<T>(null)` produce
     RefObject<T | null> desde React 19. */
  chatRef: React.RefObject<HTMLDivElement | null>;
  chatBodyRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
  messages: Message[];
  input: string;
  isTyping: boolean;
  lang: string;
  t: Translator;
  bg: string;
  messagesBg: string;
  bgImage?: string;
  bgImageOpacity: number;
  onClose: () => void;
  onInputChange: (val: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onSend: (text: string) => void;
  onOptionClick: (opt: string) => void;
}

export function ChatBotWindow({
  chatRef, chatBodyRef, inputRef,
  messages, input, isTyping, lang, t,
  bg, messagesBg, bgImage, bgImageOpacity,
  bubbleBorderRadius, userBubbleBg, botBubbleBg,
  bubbleFontFamily, bubblePadding, userTextColor, botTextColor,
  onClose, onInputChange, onKeyDown, onSend, onOptionClick,
}: ChatBotWindowProps) {
  const optionIconMap = buildOptionIconMap(t);
  const getOptionIcon = (opt: string) => optionIconMap[opt] ?? null;

  const resolvePadding = (p?: number | string) =>
    p === undefined ? undefined : typeof p === 'number' ? `${p}px` : p;
  const resolveRadius = (r?: number | string) =>
    r === undefined ? undefined : typeof r === 'number' ? `${r}px` : r;

  const radiusVal  = resolveRadius(bubbleBorderRadius);
  const paddingVal = resolvePadding(bubblePadding);
  const fontVal    = bubbleFontFamily ?? "'Nunito Variable', sans-serif";

  return (
    <motion.div
      ref={chatRef}
      initial={{ opacity: 0, y: 60, scale: 0.88 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 60, scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      className="fixed bottom-2 left-2 right-2 z-50 flex h-[88dvh] max-h-[88dvh] flex-col overflow-hidden rounded-[8px] shadow-[0_20px_60px_rgba(0,0,0,0.3)] md:bottom-6 md:left-auto md:right-6 md:h-150 md:w-97.5 md:max-h-none"
      style={{ fontFamily: "'Nunito Variable', sans-serif", background: bg }}
    >
      {/* Mobile drag handle */}
      <div className="flex justify-center py-1.5 md:hidden">
        <span className="h-1 w-12 rounded-full bg-[#f5e6c8]/40" />
      </div>

      {/* Header */}
      <div
        className="flex shrink-0 items-center justify-between px-4 py-3 md:px-5 md:py-4"
        style={{ background: '#EDE5D8' }}
      >
        <div className="flex items-center gap-3">
          <div className="relative flex size-10 shrink-0 items-center justify-center rounded-full md:size-11"
            style={{ background: 'radial-gradient(circle at 40% 35%, #c4922a, #8b121b)' }}>
            <Bot className="size-5 text-[#f5e6c8] md:size-6" />
            <span className="absolute -bottom-0.5 -right-0.5 size-3 bg-green-500 rounded-full border-2 border-[#EDE5D8]" />
          </div>
          <div>
            <h2 className="text-xs font-bold tracking-wide text-[#1a0a08] md:text-sm"
              style={{ fontFamily: "'Nunito Variable', sans-serif", letterSpacing: '0.02em' }}>
              Leña Quiteña
            </h2>
            <p className="flex items-center gap-1.5 text-3xs text-[#6B1F1F] md:text-2xs" style={{ fontFamily: "'Nunito Variable', sans-serif" }}>
              <UtensilsIcon className="size-3" />
              Parrilla Auténtica · En línea
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="size-8 rounded-full flex items-center justify-center text-[#1a0a08]/50 hover:text-[#1a0a08] hover:bg-black/10 transition-all"
        >
          <ChevronDown className="size-5" />
        </button>
      </div>

      {/* Messages */}
      <div
        ref={chatBodyRef}
        className="chatbot-messages flex-1 space-y-3 overflow-y-auto px-3 py-3 scroll-smooth md:space-y-4 md:px-4 md:py-4"
        style={{
          background: messagesBg,
          ...(bgImage && {
            backgroundImage: `linear-gradient(rgba(255,255,255,${1 - bgImageOpacity}), rgba(255,255,255,${1 - bgImageOpacity})), url(${bgImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }),
        }}
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex items-end gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {msg.sender === 'bot' && (
                <div className="mb-0.5 flex size-10 shrink-0 items-center justify-center rounded-full"
                  style={{ background: '#F5F0E8' }}>
                  <Bot className="size-6 text-[#1a0a08]" />
                </div>
              )}
              <div className={`flex max-w-[88%] flex-col gap-2 md:max-w-[82%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className="leading-relaxed whitespace-pre-wrap"
                  style={msg.sender === 'user'
                    ? {
                        borderRadius: radiusVal ?? '1rem 1rem 0.15rem 1rem',
                        padding: paddingVal ?? '0.625rem 1rem',
                        background: userBubbleBg ?? 'linear-gradient(135deg, #8b121b, #6b0e14)',
                        color: userTextColor ?? '#ffffff',
                        boxShadow: userBubbleBg ? '0 2px 8px rgba(0,0,0,0.08)' : '0 2px 12px rgba(139,18,27,0.25)',
                      }
                    : {
                        borderRadius: radiusVal ?? '1rem 1rem 1rem 0.15rem',
                        padding: paddingVal ?? '0.625rem 1rem',
                        background: botBubbleBg ?? '#f5f5f5',
                        color: botTextColor ?? '#250F0D',
                        border: '1px solid rgba(0,0,0,0.06)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                      }}
                >
                  <p style={{ fontFamily: fontVal }} className="text-xs">
                    {renderText(msg.text)}
                  </p>
                  <p className="text-2xs mt-1" style={{ fontFamily: "'Nunito Variable', sans-serif", color: msg.sender === 'user' ? (userTextColor ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.5)') : 'rgba(0,0,0,0.35)' }}>
                    {msg.timestamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="sr-only">{lang === 'es' ? 'Hora del mensaje' : 'Message timestamp'}</p>
                </div>

                {msg.options && (
                  <div className="mt-1 grid w-full grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {msg.options.map((opt) => {
                      const OptIcon = getOptionIcon(opt);
                      return (
                        <button
                          key={opt}
                          onClick={() => onOptionClick(opt)}
                          className="rounded-[2px] px-2.5 py-2 text-left text-2xs transition-all duration-200 hover:scale-[1.02] active:scale-95 flex items-center gap-2"
                          style={{ fontFamily: "'Nunito Variable', sans-serif", background: 'rgba(139,18,27,0.04)', border: '1px solid rgba(139,18,27,0.12)', color: '#5a0e14' }}
                        >
                          {OptIcon && <span className="shrink-0 text-[#8b121b] opacity-70"><OptIcon /></span>}
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-end gap-2">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full"
              style={{ background: '#F5F0E8' }}>
              <Bot className="size-6 text-[#1a0a08]" />
            </div>
            <div className="rounded-2xl rounded-bl-sm px-4 py-3" style={{ background: '#f5f5f5', border: '1px solid #e5e5e5' }}>
              <div className="flex gap-1.5 items-center">
                {[0, 0.2, 0.4].map((delay, i) => (
                  <motion.div key={i} className="size-2 rounded-full" style={{ backgroundColor: '#8b121b' }}
                    animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 0.7, repeat: Infinity, delay }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="flex shrink-0 items-center gap-2 px-3 py-2.5 md:px-4 md:py-3"
        style={{ borderTop: '1px solid #e5e5e5', background: messagesBg }}>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t('chat.input.placeholder')}
          className="flex-1 rounded-[8px] px-3.5 py-2.5 outline-none transition-all md:px-4"
          style={{ fontFamily: "'Nunito Variable', sans-serif", fontSize: 'var(--text-xs)', background: '#f5f5f5', border: '1px solid #e0e0e0', color: '#250F0D', caretColor: '#8b121b' }}
          onFocus={(e) => { e.target.style.borderColor = '#bbb'; e.target.style.boxShadow = '0 0 0 3px rgba(0,0,0,0.04)'; }}
          onBlur={(e) => { e.target.style.borderColor = '#e0e0e0'; e.target.style.boxShadow = 'none'; }}
        />
        <button
          onClick={() => onSend(input)}
          disabled={!input.trim()}
          className="size-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
          style={{ background: 'linear-gradient(135deg, #c4922a, #8b121b)', boxShadow: input.trim() ? '0 2px 12px rgba(196,146,42,0.35)' : 'none' }}
          aria-label={t('chat.input.send')}
        >
          <Send className="size-4 text-white" />
        </button>
      </div>

      {/* Footer */}
      <div className="text-center py-1.5 text-3xs"
        style={{ fontFamily: "'Nunito Variable', sans-serif", color: 'rgba(139,18,27,0.35)', background: messagesBg, borderTop: '1px solid #f0f0f0' }}>
        <FlameIcon className="inline-block size-3 text-[rgba(139,18,27,0.4)] mr-1" />
        {t('brand.name')} — {t('brand.tagline')}
      </div>
    </motion.div>
  );
}
