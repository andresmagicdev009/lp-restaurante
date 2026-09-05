import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { getBotResponse, MAIN_OPTIONS } from '@/lib/chatBotResponses';
import type { Message, ReservationStep, ReservationData } from '@/types/chatBot';

interface UseChatBotOptions {
  controlledOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface UseChatBotReturn {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  showTooltip: boolean;
  setShowTooltip: (val: boolean) => void;
  promoIndex: number;
  promoMessages: string[];
  messages: Message[];
  input: string;
  setInput: (val: string) => void;
  isTyping: boolean;
  lang: string;
  /* `useRef<T>(null)` devuelve RefObject<T | null> desde React 19: el tipo
     tiene que admitir el null, o el objeto que retorna el hook no encaja. */
  chatRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
  chatBodyRef: React.RefObject<HTMLDivElement | null>;
  sendMessage: (text: string) => void;
  handleKeyDown: (e: React.KeyboardEvent) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

export function useChatBot({ controlledOpen, onOpenChange }: UseChatBotOptions = {}): UseChatBotReturn {
  const { t, lang } = useLanguage();
  const API_BASE_URL =
    (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:3001';

  const promoMessages = [
    t('chat.promo.1'), t('chat.promo.2'), t('chat.promo.3'),
    t('chat.promo.4'), t('chat.promo.5'), t('chat.promo.6'),
  ];

  const getInitialMessage = (): Message => ({
    id: '1',
    text: t('chat.bot.greeting'),
    sender: 'bot',
    timestamp: new Date(),
    options: MAIN_OPTIONS,
  });

  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = isControlled ? controlledOpen! : internalOpen;
  const setIsOpen = (val: boolean) => {
    if (!isControlled) setInternalOpen(val);
    onOpenChange?.(val);
  };

  const [showTooltip, setShowTooltip]     = useState(true);
  const [promoIndex, setPromoIndex]       = useState(0);
  const [messages, setMessages]           = useState<Message[]>([getInitialMessage()]);
  const [input, setInput]                 = useState('');
  const [isTyping, setIsTyping]           = useState(false);
  const [resStep, setResStep]             = useState<ReservationStep>('none');
  const [resData, setResData]             = useState<ReservationData>({});
  const [isMobileViewport, setIsMobileViewport] = useState(() => window.innerWidth < 768);

  const resStepRef  = useRef<ReservationStep>('none');
  const resDataRef  = useRef<ReservationData>({});
  const chatRef     = useRef<HTMLDivElement>(null);
  const inputRef    = useRef<HTMLInputElement>(null);
  const chatBodyRef = useRef<HTMLDivElement>(null);

  const RESERVATION_LOCALE_OPTIONS = [
    t('chat.reservation.locale.san_marcos'),
    t('chat.reservation.locale.la_ronda'),
    t('chat.reservation.cancel'),
  ];
  const RESERVATION_DATE_OPTIONS = [
    t('chat.reservation.today'),
    t('chat.reservation.tomorrow'),
    t('chat.reservation.cancel'),
  ];
  const CONFIRM_OPTIONS = [t('chat.reservation.confirm_yes'), t('chat.reservation.cancel')];

  useEffect(() => { resStepRef.current = resStep; }, [resStep]);
  useEffect(() => { resDataRef.current = resData; }, [resData]);

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!isOpen || !isMobileViewport) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [isOpen, isMobileViewport]);

  useEffect(() => {
    if (isOpen) return;
    const id = setTimeout(() => setShowTooltip(false), 5000);
    return () => clearTimeout(id);
  }, [isOpen, promoIndex]);

  useEffect(() => {
    if (isOpen) return;
    const id = setInterval(() => {
      setPromoIndex((p) => (p + 1) % promoMessages.length);
      setShowTooltip(true);
    }, 60000);
    return () => clearInterval(id);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 300);
  }, [isOpen]);

  useEffect(() => {
    setMessages([getInitialMessage()]);
    setInput('');
    setIsTyping(false);
    setResStep('none');
    setResData({});
  }, [lang]);

  useEffect(() => {
    if (!chatBodyRef.current) return;
    chatBodyRef.current.scrollTo({ top: chatBodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (chatRef.current && !chatRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  const reply = (text: string, options?: string[]) => {
    setMessages((prev) => [...prev, {
      id: (Date.now() + Math.floor(Math.random() * 1000)).toString(),
      text, sender: 'bot', timestamp: new Date(), options,
    }]);
    setIsTyping(false);
  };

  const launchReservationFlow = () => {
    setResData({});
    setResStep('ask_locale');
    setMessages((prev) => [...prev, {
      id: (Date.now() + Math.floor(Math.random() * 1000)).toString(),
      text: t('chat.reservation.ask_locale'),
      sender: 'bot', timestamp: new Date(),
      options: RESERVATION_LOCALE_OPTIONS,
    }]);
  };

  useEffect(() => {
    const handler = () => { setIsOpen(true); setShowTooltip(false); launchReservationFlow(); };
    window.addEventListener('chatbot:open-reservation', handler as EventListener);
    return () => window.removeEventListener('chatbot:open-reservation', handler as EventListener);
  }, [t]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!detail) return;
      setIsOpen(true);
      setShowTooltip(false);
      const summary = [
        `Reserva enviada por WhatsApp:`,
        `*${detail.name}* — ${detail.phone}`,
        `Local: ${detail.location}`,
        `Fecha: ${detail.date} · Hora: ${detail.time}`,
        `Personas: ${detail.guests}`,
        detail.eventType ? `Evento: ${detail.eventType}` : '',
        detail.message  ? `Nota: ${detail.message}`    : '',
        '', `El restaurante confirmará tu reserva pronto.`,
      ].filter(Boolean).join('\n');
      reply(summary, MAIN_OPTIONS);
    };
    window.addEventListener('reservation:sent', handler as EventListener);
    return () => window.removeEventListener('reservation:sent', handler as EventListener);
  }, []);

  useEffect(() => {
    const handler = () => {
      setIsOpen(true);
      setShowTooltip(false);
      setMessages((prev) => [...prev, {
        id: (Date.now() + Math.floor(Math.random() * 1000)).toString(),
        text: t('chat.bot.order'), sender: 'bot', timestamp: new Date(), options: MAIN_OPTIONS,
      }]);
    };
    window.addEventListener('chatbot:open-order', handler as EventListener);
    return () => window.removeEventListener('chatbot:open-order', handler as EventListener);
  }, [t]);

  const isCancelIntent  = (v: string) => /cancelar|cancel|anular|detener|stop/.test(v.toLowerCase());
  const isConfirmIntent = (v: string) => /si|sí|confirmar|confirm|yes|ok|okay|correcto/.test(v.toLowerCase());
  const isReservationIntent = (v: string) => /reserva|reservar|mesa|booking|book|table|apartar/.test(v.toLowerCase());

  const handleReservationFlow = async (text: string) => {
    const step = resStepRef.current;
    const data = resDataRef.current;
    const norm = text.trim();

    if (isCancelIntent(norm)) {
      setResStep('none'); setResData({});
      reply(t('chat.reservation.cancelled'), MAIN_OPTIONS);
      return;
    }
    if (step === 'ask_locale') {
      const low = norm.toLowerCase();
      const locale = low.includes('san') ? t('chat.reservation.locale.san_marcos')
        : low.includes('ronda') ? t('chat.reservation.locale.la_ronda') : '';
      if (!locale) { reply(t('chat.reservation.locale.invalid'), RESERVATION_LOCALE_OPTIONS); return; }
      const next = { ...data, locale };
      setResData(next); setResStep('ask_date');
      reply(t('chat.reservation.ask_date', { locale }), RESERVATION_DATE_OPTIONS);
      return;
    }
    if (step === 'ask_date') {
      const next = { ...data, date: norm };
      setResData(next); setResStep('ask_time');
      reply(t('chat.reservation.ask_time')); return;
    }
    if (step === 'ask_time') {
      const next = { ...data, time: norm };
      setResData(next); setResStep('ask_guests');
      reply(t('chat.reservation.ask_guests')); return;
    }
    if (step === 'ask_guests') {
      const guests = Number.parseInt(norm, 10);
      if (!Number.isFinite(guests) || guests <= 0) { reply(t('chat.reservation.guests.invalid')); return; }
      const next = { ...data, guests: String(guests) };
      setResData(next); setResStep('ask_name');
      reply(t('chat.reservation.ask_name')); return;
    }
    if (step === 'ask_name') {
      const next = { ...data, name: norm };
      setResData(next); setResStep('ask_phone');
      reply(t('chat.reservation.ask_phone')); return;
    }
    if (step === 'ask_phone') {
      const next = { ...data, phone: norm };
      setResData(next); setResStep('confirm');
      reply(t('chat.reservation.summary', {
        locale: next.locale ?? '-', date: next.date ?? '-', time: next.time ?? '-',
        guests: next.guests ?? '-', name: next.name ?? '-', phone: next.phone ?? '-',
      }), CONFIRM_OPTIONS);
      return;
    }
    if (step === 'confirm') {
      if (!isConfirmIntent(norm)) {
        setResStep('none'); setResData({});
        reply(t('chat.reservation.cancelled'), MAIN_OPTIONS); return;
      }
      reply(t('chat.reservation.processing'));
      try {
        const res = await fetch(`${API_BASE_URL}/api/reservations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, source: 'chatbot' }),
        });
        if (!res.ok) throw new Error();
        reply(t('chat.reservation.success'), MAIN_OPTIONS);
      } catch {
        reply(t('chat.reservation.error'), MAIN_OPTIONS);
      } finally {
        setResStep('none'); setResData({});
      }
    }
  };

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { id: Date.now().toString(), text, sender: 'user', timestamp: new Date() }]);
    setInput('');
    setIsTyping(true);
    setTimeout(async () => {
      if (resStepRef.current !== 'none') { await handleReservationFlow(text); return; }
      if (isReservationIntent(text)) { launchReservationFlow(); return; }
      const response = getBotResponse(text, t);
      reply(response.text, response.options);
      if (response.action === 'open_review')
        setTimeout(() => window.open('https://g.page/r/leña-quiteña/review', '_blank'), 1200);
    }, 800 + Math.random() * 700);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  return {
    isOpen, setIsOpen,
    showTooltip, setShowTooltip,
    promoIndex, promoMessages,
    messages, input, setInput, isTyping,
    lang,
    chatRef, inputRef, chatBodyRef,
    sendMessage, handleKeyDown, t,
  };
}
