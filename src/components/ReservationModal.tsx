import { useState, useEffect, useRef, type ReactNode } from "react";
import { CardConfirmation } from "./CardConfirmation";
import type { ReservationData } from "./CardConfirmation";
import { logoRestaurante } from "../assets/logo";
import { EVENT_TYPES } from "@/data/eventTypes";
import { CONFIRM_DEADLINE, DEPOSIT_PERCENT, MAX_PEOPLE, SAVE_TIMEOUT_MS, TOLERANCE_MIN } from "@/data/reservation.config";
import { openingHours, reservationSlots } from "@/lib/reservationSlots";
import { todayInQuitoISO, formatHours } from "@/lib/schedule";
import { whatsappURL } from "@/lib/whatsapp";
import { useLanguage } from "@/context/LanguageContext";
import es from "@/locals/es.json";

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ModalView = 'form' | 'confirm';

const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:3001';
// Tipos de evento visibles antes de "Ver más": dos filas en movil.
const VISIBLE_EVENTS = 6;

const LOCATIONS = [
  { value: 'San Marcos', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M9 8h1"/><path d="M9 12h1"/><path d="M9 16h1"/><path d="M14 8h1"/><path d="M14 12h1"/><path d="M14 16h1"/><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/></svg> },
  { value: 'La Ronda',  icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg> },
];

const INITIAL_DATA: ReservationData = {
  location: '', name: '', phone: '', email: '',
  date: '', time: '', people: '2', eventType: '', notes: '',
};

type FieldName = 'location' | 'name' | 'phone' | 'email' | 'date' | 'time' | 'people';
/** Cada error es una clave del diccionario (reservation.error.*). */
type FormErrors = Partial<Record<FieldName, string>>;

// Orden visual del formulario: decide a que campo se lleva al usuario primero.
const FIELD_ORDER: FieldName[] = ['location', 'date', 'time', 'people', 'name', 'phone', 'email'];

const validate = (d: ReservationData): FormErrors => {
  const errors: FormErrors = {};

  if (!d.location) errors.location = 'reservation.error.location';

  if (d.name.trim().length < 3) errors.name = 'reservation.error.name';

  const phone = d.phone.replace(/[\s\-()]/g, '');
  if (!phone) errors.phone = 'reservation.error.phone_required';
  else if (!/^\+?\d{9,15}$/.test(phone)) errors.phone = 'reservation.error.phone_invalid';

  // Opcional: todo sigue por WhatsApp. Solo se revisa si lo escribieron.
  const email = d.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'reservation.error.email';

  if (!d.date) errors.date = 'reservation.error.date_required';
  else if (d.date < todayInQuitoISO()) errors.date = 'reservation.error.date_past';

  const slots = reservationSlots(d.location, d.date);
  if (!d.time) {
    if (!slots) errors.time = 'reservation.error.time_need_input';
    else if (slots.length === 0) errors.time = 'reservation.error.time_closed';
    else errors.time = 'reservation.error.time_required';
  } else if (!slots?.includes(d.time)) {
    errors.time = 'reservation.error.time_unavailable';
  }

  const people = Number(d.people);
  if (!d.people || !Number.isInteger(people) || people < 1) errors.people = 'reservation.error.people_min';
  else if (people > MAX_PEOPLE) errors.people = 'reservation.error.people_max';

  return errors;
};

// El mensaje de WhatsApp y las notas del Admin los lee el personal: van
// siempre en espanol, sin importar el idioma en que el cliente vea el sitio.
const eventLabelEs = (id: string) =>
  (es as Record<string, string>)[`reservation.event.${id}.label`] ?? id;

// Guarda la reserva como 'pending' para que aparezca en el Admin aunque el
// cliente no llegue a enviar el mensaje de WhatsApp. El modelo Reservation no
// tiene columnas para correo ni evento, asi que viajan dentro de las notas.
const saveReservation = async (d: ReservationData, lang: string): Promise<boolean> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SAVE_TIMEOUT_MS);
  try {
    const notes = [
      d.eventType ? `Evento: ${eventLabelEs(d.eventType)}` : '',
      d.email.trim() ? `Correo: ${d.email.trim()}` : '',
      lang === 'en' ? 'Idioma: inglés' : '',
      d.notes?.trim() ? `Notas: ${d.notes.trim()}` : '',
    ].filter(Boolean).join(' | ');

    const res = await fetch(`${API_BASE_URL}/api/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        locale: d.location,
        date: d.date,
        time: d.time,
        guests: d.people,
        name: d.name.trim(),
        phone: d.phone.trim(),
        notes: notes || undefined,
        source: 'web',
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return true;
  } catch (err) {
    console.warn('No se pudo guardar la reserva en el servidor; se continúa por WhatsApp.', err);
    return false;
  } finally {
    clearTimeout(timer);
  }
};

const buildWhatsAppMessage = (d: ReservationData, lang: string) => {
  const details = [
    `*Local:* ${d.location}`,
    `*Nombre:* ${d.name.trim()}`,
    `*Teléfono:* ${d.phone.trim()}`,
    d.email.trim() ? `*Correo:* ${d.email.trim()}` : '',
    `*Fecha:* ${d.date}`,
    `*Hora:* ${d.time}`,
    `*Personas:* ${d.people}`,
    d.eventType ? `*Evento:* ${eventLabelEs(d.eventType)}` : '',
    d.notes?.trim() ? `*Notas:* ${d.notes.trim()}` : '',
    // El personal sabe de entrada en que idioma responder.
    lang === 'en' ? '*Idioma:* inglés' : '',
  ].filter(Boolean);
  return [
    'Hola, me gustaría realizar una reserva en Leña Quiteña. Estos son mis datos:',
    '',
    ...details,
    '',
    `*Entiendo que se requiere el ${DEPOSIT_PERCENT}% de anticipo para confirmar la reserva.*`,
  ].join('\n');
};

// text-base (16px) en movil: con menos, iOS hace zoom al enfocar el campo.
const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border px-4 py-3 text-base text-gray-900 bg-white focus:outline-none focus:ring-2 disabled:bg-gray-50 disabled:text-gray-400 ${
    hasError ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 focus:ring-[#1F0C09]'
  }`;

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? <p id={id} role="alert" className="text-xs font-medium text-red-600">{message}</p> : null;

/** Label + control + error (o ayuda, si no hay error). El control debe llevar
 *  id={`res-${name}`}: lo da errorProps(name). */
const Field = ({ name, label, error, hint, className = '', children }: {
  name: string; label: ReactNode; error?: string; hint?: string; className?: string; children: ReactNode;
}) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label htmlFor={`res-${name}`} className="text-sm font-medium text-gray-700">{label}</label>
    {children}
    {error
      ? <FieldError id={`res-${name}-error`} message={error} />
      : hint ? <p className="text-xs text-gray-400">{hint}</p> : null}
  </div>
);

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

export const ReservationModal = ({ isOpen, onClose }: ReservationModalProps) => {
  const { t, lang } = useLanguage();
  const [view, setView] = useState<ModalView>('form');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [sending, setSending] = useState(false);
  // Los errores solo se muestran tras el primer intento de enviar; desde ahi
  // se recalculan en vivo y desaparecen apenas el campo queda bien.
  const [showErrors, setShowErrors] = useState(false);
  const [showAllEvents, setShowAllEvents] = useState(false);
  // "Limpiar" pide un segundo toque: esta junto al boton principal y un toque
  // accidental borraria todo el formulario.
  const [confirmClear, setConfirmClear] = useState(false);
  const [data, setData] = useState<ReservationData>(INITIAL_DATA);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const clearTimer = useRef<number | undefined>(undefined);
  const onCloseRef = useRef(onClose);

  useEffect(() => { onCloseRef.current = onClose; });

  // Al abrir se vuelve al formulario, pero sin borrar lo escrito: un toque
  // accidental fuera del modal no debe hacer perder los datos. Solo se limpia
  // tras enviar la reserva o con "Limpiar".
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setView('form');
      setTermsAccepted(false);
    }
  }

  // Mientras esta abierto: bloquea el scroll de fondo, cierra con Escape y
  // mantiene el foco del teclado dentro del modal. Al cerrar, devuelve el
  // foco al boton que lo abrio.
  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Foco al dialogo y no a un campo: en movil abriria el teclado de golpe.
    dialogRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onCloseRef.current(); return; }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialogRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => () => window.clearTimeout(clearTimer.current), []);

  if (!isOpen) return null;

  const errorKeys = showErrors ? validate(data) : {};
  const errorText = (field: FieldName) =>
    errorKeys[field] ? t(errorKeys[field], { max: MAX_PEOPLE }) : undefined;

  const isDirty = JSON.stringify(data) !== JSON.stringify(INITIAL_DATA);
  const today = todayInQuitoISO();
  const optional = <span className="font-normal text-gray-400">{t('reservation.optional')}</span>;

  const slots = reservationSlots(data.location, data.date);
  const hours = openingHours(data.location, data.date);
  const peopleCount = Number(data.people) || 0;

  const selectedIndex = EVENT_TYPES.findIndex(e => e.id === data.eventType);
  const eventsExpanded = showAllEvents || selectedIndex >= VISIBLE_EVENTS;
  const visibleEvents = eventsExpanded ? EVENT_TYPES : EVENT_TYPES.slice(0, VISIBLE_EVENTS);
  const notesHint = data.eventType
    ? t(`reservation.event.${data.eventType}.hint`)
    : t('reservation.notes.hint');

  const update = <K extends keyof ReservationData>(field: K, value: ReservationData[K]) =>
    setData(d => {
      const next = { ...d, [field]: value };
      // Si cambia el local o la fecha, la hora elegida puede dejar de existir.
      if ((field === 'location' || field === 'date') && next.time) {
        const available = reservationSlots(next.location, next.date);
        if (!available?.includes(next.time)) next.time = '';
      }
      return next;
    });

  const errorProps = (field: FieldName) => ({
    id: `res-${field}`,
    'aria-invalid': !!errorKeys[field],
    'aria-describedby': errorKeys[field] ? `res-${field}-error` : undefined,
  });

  const handleReviewReservation = () => {
    const found = validate(data);
    const firstInvalid = FIELD_ORDER.find(f => found[f]);
    if (firstInvalid) {
      setShowErrors(true);
      const el = document.getElementById(`res-${firstInvalid}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) {
        if (!el.disabled) el.focus({ preventScroll: true });
      }
      return;
    }
    setView('confirm');
    scrollRef.current?.scrollTo({ top: 0 });
  };

  const handleSendWhatsApp = async () => {
    if (sending) return;
    setSending(true);

    // La pestaña se abre ahora, dentro del toque del usuario: si se abriera
    // despues del await, Safari en iOS la bloquearia como popup.
    const waWindow = window.open('', '_blank');
    if (waWindow) waWindow.opener = null;

    await saveReservation(data, lang);

    const url = whatsappURL(buildWhatsAppMessage(data, lang));
    if (waWindow) waWindow.location.href = url;
    else window.location.href = url;

    setSending(false);
    setData(INITIAL_DATA);
    setShowErrors(false);
    setShowAllEvents(false);
    onClose();
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      clearTimer.current = window.setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    window.clearTimeout(clearTimer.current);
    setConfirmClear(false);
    setData(INITIAL_DATA);
    setShowErrors(false);
    setShowAllEvents(false);
  };

  const timeHint = (() => {
    if (!slots) return t('reservation.time.hint.need_input');
    if (slots.length === 0) {
      return t(data.date === today ? 'reservation.time.hint.none_today' : 'reservation.time.hint.closed');
    }
    return hours ? t('reservation.time.hint.hours', { hours: formatHours(hours) }) : undefined;
  })();

  return (
    <div
      className="fixed inset-0 z-9999 flex items-stretch sm:items-center justify-center sm:p-6 font-sans"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reservation-title"
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />

      {/* Movil: pantalla completa con 100dvh (se ajusta a la barra del navegador
          y al teclado). Desde sm: tarjeta centrada. */}
      <div ref={dialogRef} tabIndex={-1} className="relative w-full max-w-2xl bg-white sm:rounded-2xl shadow-2xl flex flex-col h-dvh sm:h-auto sm:max-h-[90vh] overflow-hidden focus:outline-none">

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 bg-white shrink-0">
          <div className="flex items-center gap-2 text-gray-900 font-semibold">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#D4A13B]" aria-hidden="true">
              <path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>
            </svg>
            <h2 id="reservation-title" className="text-lg">{t('reservation.title')}</h2>
          </div>
          <button onClick={onClose} aria-label={t('reservation.close')} className="p-2 -mr-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-900">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 flex flex-col">

          {/* ── FORMULARIO ── */}
          {view === 'form' && (
            <div className="space-y-8 animate-in fade-in duration-300">

              {/* Local */}
              <section id="res-location" tabIndex={-1} className="scroll-mt-4 focus:outline-none">
                <h3 className="text-sm font-semibold text-gray-900 mb-4 tracking-tight">{t('reservation.location.title')}</h3>
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={t('reservation.location.aria')}>
                  {LOCATIONS.map(loc => (
                    <button key={loc.value} type="button" role="radio" aria-checked={data.location === loc.value} onClick={() => update('location', loc.value)}
                      className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all duration-200 ${data.location === loc.value ? "border-black border-2 bg-gray-50 shadow-sm" : errorKeys.location ? "border-red-500 bg-white" : "border-gray-200 bg-white hover:border-gray-800"}`}>
                      <div className={data.location === loc.value ? "text-black" : "text-gray-400"}>{loc.icon}</div>
                      <span className={`text-sm font-medium ${data.location === loc.value ? "text-black" : "text-gray-700"}`}>{loc.value}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-2"><FieldError id="res-location-error" message={errorText('location')} /></div>
              </section>

              <hr className="border-gray-100" />

              {/* Detalles reserva: antes que los datos personales, porque es
                  lo que el cliente viene a decidir. */}
              <section>
                <h3 className="text-sm font-semibold text-gray-900 mb-4 tracking-tight">{t('reservation.details.title')}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <Field name="date" label={t('reservation.date')} error={errorText('date')} className="col-span-2 md:col-span-1">
                    <input type="date" min={today} className={`${inputClass(!!errorKeys.date)} cursor-pointer`} {...errorProps('date')} value={data.date} onChange={e => update('date', e.target.value)} />
                  </Field>
                  <Field name="time" label={t('reservation.time')} error={errorText('time')} hint={timeHint}>
                    {/* select nativo: en movil abre el selector del sistema */}
                    <select className={`${inputClass(!!errorKeys.time)} cursor-pointer`} {...errorProps('time')} disabled={!slots || slots.length === 0} value={data.time} onChange={e => update('time', e.target.value)}>
                      <option value="">
                        {t(!slots ? 'reservation.time.placeholder.pick_first' : slots.length ? 'reservation.time.placeholder' : 'reservation.time.placeholder.none')}
                      </option>
                      {slots?.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field name="people" label={t('reservation.people')} error={errorText('people')}>
                    <div className={`flex items-stretch rounded-xl border bg-white focus-within:ring-2 ${errorKeys.people ? 'border-red-500 focus-within:ring-red-500' : 'border-gray-200 focus-within:ring-[#1F0C09]'}`}>
                      <button type="button" aria-label={t('reservation.people.less')} disabled={peopleCount <= 1}
                        onClick={() => update('people', String(Math.max(1, peopleCount - 1)))}
                        className="w-11 shrink-0 text-xl text-gray-700 rounded-l-xl hover:bg-gray-50 disabled:text-gray-300 disabled:hover:bg-transparent">−</button>
                      <input type="text" inputMode="numeric" pattern="[0-9]*" {...errorProps('people')}
                        className="w-full min-w-0 py-3 text-center text-base text-gray-900 bg-transparent focus:outline-none tabular-nums"
                        value={data.people} onChange={e => update('people', e.target.value.replace(/\D/g, '').slice(0, 3))} />
                      <button type="button" aria-label={t('reservation.people.more')} disabled={peopleCount >= MAX_PEOPLE}
                        onClick={() => update('people', String(Math.min(MAX_PEOPLE, peopleCount + 1)))}
                        className="w-11 shrink-0 text-xl text-gray-700 rounded-r-xl hover:bg-gray-50 disabled:text-gray-300 disabled:hover:bg-transparent">+</button>
                    </div>
                  </Field>
                </div>
              </section>

              <hr className="border-gray-100" />

              {/* Datos de contacto */}
              <section>
                <h3 className="text-sm font-semibold text-gray-900 mb-4 tracking-tight">{t('reservation.contact.title')}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field name="name" label={t('reservation.name')} error={errorText('name')}>
                    <input type="text" placeholder={t('reservation.name.placeholder')} autoComplete="name" enterKeyHint="next" className={inputClass(!!errorKeys.name)} {...errorProps('name')} value={data.name} onChange={e => update('name', e.target.value)} />
                  </Field>
                  <Field name="phone" label={t('reservation.phone')} error={errorText('phone')}>
                    <input type="tel" placeholder={t('reservation.phone.placeholder')} autoComplete="tel" inputMode="tel" enterKeyHint="next" className={inputClass(!!errorKeys.phone)} {...errorProps('phone')} value={data.phone} onChange={e => update('phone', e.target.value)} />
                  </Field>
                  <Field name="email" label={<>{t('reservation.email')} {optional}</>} error={errorText('email')} className="md:col-span-2">
                    <input type="email" placeholder={t('reservation.email.placeholder')} autoComplete="email" inputMode="email" enterKeyHint="done" className={inputClass(!!errorKeys.email)} {...errorProps('email')} value={data.email} onChange={e => update('email', e.target.value)} />
                  </Field>
                </div>
              </section>

              <hr className="border-gray-100" />

              {/* Tipo de evento: opcional, una cena normal no necesita elegir nada */}
              <section>
                <h3 className="text-sm font-semibold text-gray-900 mb-1 tracking-tight">{t('reservation.event.title')} {optional}</h3>
                <p className="text-xs text-gray-400 mb-4">{t('reservation.event.subtitle')}</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2" role="radiogroup" aria-label={t('reservation.event.aria')}>
                  {visibleEvents.map((evento) => {
                    const selected = data.eventType === evento.id;
                    return (
                      // Tocar de nuevo el elegido lo desmarca.
                      <button key={evento.id} type="button" role="radio" aria-checked={selected}
                        onClick={() => update('eventType', selected ? '' : evento.id)}
                        className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-200 ${selected ? "border-[#7C0F19] border-2 bg-[#7C0F19]/5 shadow-sm" : "border-gray-200 bg-white hover:border-gray-400"}`}>
                        <div className={`mb-2 ${selected ? "text-[#7C0F19]" : "text-gray-500"}`} aria-hidden="true">
                          {evento.icon}
                        </div>
                        <span className={`text-xs font-medium leading-tight ${selected ? "text-[#7C0F19]" : "text-gray-700"}`}>
                          {t(`reservation.event.${evento.id}.label`)}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {!eventsExpanded && (
                  <button type="button" onClick={() => setShowAllEvents(true)}
                    className="mt-3 text-sm font-semibold text-gray-900 underline hover:text-gray-600">
                    {t('reservation.event.more', { count: EVENT_TYPES.length - VISIBLE_EVENTS })}
                  </button>
                )}
              </section>

              {/* Notas adicionales — sugerencia según el evento */}
              <section>
                <label htmlFor="res-notes" className="block text-sm font-semibold text-gray-900 mb-1 tracking-tight">
                  {t('reservation.notes')} {optional}
                </label>
                <p className="text-xs text-gray-400 mb-3">{notesHint}</p>
                <textarea
                  id="res-notes"
                  rows={3}
                  placeholder={data.eventType ? notesHint : t('reservation.notes.placeholder')}
                  className={`${inputClass(false)} sm:text-sm resize-none`}
                  value={data.notes ?? ''}
                  onChange={e => update('notes', e.target.value)}
                />
              </section>

            </div>
          )}

          {/* ── CONFIRMACIÓN ── */}
          {view === 'confirm' && (
            <CardConfirmation
              data={data}
              eventLabel={data.eventType ? t(`reservation.event.${data.eventType}.label`) : ''}
              logoSrc={logoRestaurante}
            />
          )}
        </div>

        {/* ── Footer ── */}
        {/* pb con safe-area: en iPhone sin boton, la barra de inicio no tapa los botones */}
        <div className="px-4 sm:px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-gray-100 bg-white flex items-center gap-4 shrink-0">
          {view === 'form' && (
            <>
              {isDirty && (
                <button onClick={handleClear}
                  className={`shrink-0 text-sm font-semibold underline transition-colors ${confirmClear ? 'text-red-600' : 'text-gray-900 hover:text-gray-600'}`}>
                  {t(confirmClear ? 'reservation.clear.confirm' : 'reservation.clear')}
                </button>
              )}
              {/* Siempre activo: si falta algo, al tocarlo se marcan los campos
                  y se lleva al usuario al primero con error. */}
              <button onClick={handleReviewReservation}
                className="ml-auto flex-1 sm:flex-none rounded-lg bg-[#7C0F19] px-6 py-3 text-white font-semibold hover:bg-[#5a0b12] transition-colors shadow-md">
                {t('reservation.review')}
              </button>
            </>
          )}

          {view === 'confirm' && (
            <div className="flex flex-col gap-4 w-full">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input type="checkbox" checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 h-5 w-5 rounded border-gray-300 accent-[#7C0F19] shrink-0" />
                <span className="text-xs leading-snug text-gray-600">
                  {/* Misma política que muestra la tarjeta: una sola fuente de texto */}
                  {t('reservation.terms', {
                    deposit: DEPOSIT_PERCENT,
                    policy: t('reservation.policy.text', { tolerance: TOLERANCE_MIN, deadline: CONFIRM_DEADLINE }),
                  })}
                </span>
              </label>
              <div className="flex items-center gap-4">
                <button onClick={() => setView('form')} className="shrink-0 text-sm font-semibold text-gray-900 hover:text-gray-600 transition-colors flex items-center gap-1">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
                  {t('reservation.edit')}
                </button>
                <button onClick={handleSendWhatsApp} disabled={!termsAccepted || sending} aria-busy={sending}
                  className="ml-auto flex-1 sm:flex-none justify-center rounded-lg bg-[#25D366] px-6 py-3 text-white font-semibold hover:bg-[#1fa951] transition-colors shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                  {sending ? (
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.62 3.38 2 2 0 0 1 3.6 1.19h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  )}
                  {t(sending ? 'reservation.sending' : 'reservation.send')}
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
