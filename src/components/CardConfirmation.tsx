// src/components/CardConfirmation.tsx
import { useState, type ReactNode } from "react";
import { formatDateLong } from "@/lib/reservationSlots";
import { BANK_ACCOUNTS, CONFIRM_DEADLINE, DEPOSIT_PERCENT, TOLERANCE_MIN } from "@/data/reservation.config";
import { useLanguage } from "@/context/LanguageContext";

export interface ReservationData {
  location: string;
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  people: string;
  eventType: string;
  notes?: string;
}

interface CardConfirmationProps {
  data: ReservationData;
  /** Etiqueta del evento ya traducida ("Cena romántica"); vacio si no hay. */
  eventLabel: string;
  logoSrc?: string;
}

// En movil copiar a mano un numero de cuenta es lento y propenso a errores:
// un toque lo deja listo para pegar en la app del banco.
const CopyButton = ({ value, ariaLabel }: { value: string; ariaLabel: string }) => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sin permiso de portapapeles: el numero sigue visible para copiarlo a mano.
    }
  };
  return (
    <button type="button" onClick={copy} aria-label={ariaLabel}
      className="inline-flex items-center gap-1 rounded-md border border-[#E8D9B0] bg-white px-2 py-1 text-xs font-semibold text-[#92660A] hover:bg-[#FFF5DC] transition-colors">
      {copied ? (
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
      )}
      <span aria-live="polite">{t(copied ? 'reservation.deposit.copied' : 'reservation.deposit.copy')}</span>
    </button>
  );
};

const Item = ({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) => (
  <div className={`flex flex-col gap-0.5 ${wide ? 'sm:col-span-2' : ''}`}>
    <span className="text-2xs font-semibold uppercase tracking-wider text-gray-400">{label}</span>
    <span className="text-sm font-semibold text-gray-700 wrap-break-word">{children}</span>
  </div>
);

export const CardConfirmation = ({ data, eventLabel, logoSrc }: CardConfirmationProps) => {
  const { t, lang } = useLanguage();
  const people = Number(data.people);

  return (
    <div className="flex-1 flex flex-col items-center animate-in slide-in-from-bottom-4 duration-500 w-full sm:mt-2">

      {/* Encabezado */}
      <div className="text-center mb-5 sm:mb-6">
        <h3 className="text-2xl font-bold text-gray-900">{t('reservation.confirm.title')}</h3>
        <p className="text-gray-500 mt-1 text-sm">{t('reservation.confirm.subtitle')}</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm w-full max-w-130 overflow-hidden">

        {/* Logo + local/fecha: apilado en movil, en fila desde sm */}
        <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-3 sm:gap-4 px-5 sm:px-6 pt-5 sm:pt-6 pb-5 border-b border-gray-100">
          <div className="w-20 sm:w-28 shrink-0">
            {logoSrc
              ? <img src={logoSrc} alt="Leña Quiteña" className="w-full h-auto object-contain" />
              : <div className="w-full aspect-square bg-gray-100 rounded-lg" />}
          </div>
          <div className="flex flex-col items-center sm:items-end gap-1 text-center sm:text-right">
            <span className="text-base font-bold text-gray-900">Leña Quiteña — {data.location || '—'}</span>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-2 gap-y-0.5 text-sm text-gray-600 font-medium">
              <span className="capitalize">{formatDateLong(data.date, lang)}</span>
              <span className="text-gray-300" aria-hidden="true">·</span>
              <span className="tabular-nums">{data.time || '—'}</span>
              <span className="text-gray-300" aria-hidden="true">·</span>
              <span>{t(people === 1 ? 'reservation.confirm.people_one' : 'reservation.confirm.people_other', { count: people })}</span>
            </div>
          </div>
        </div>

        {/* Datos de contacto + evento */}
        <div className="px-5 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 border-b border-gray-100">
          <Item label={t('reservation.confirm.name')}>{data.name || '—'}</Item>
          <Item label={t('reservation.confirm.phone')}>{data.phone || '—'}</Item>
          {data.email.trim() && <Item label={t('reservation.confirm.email')}>{data.email}</Item>}
          {eventLabel && <Item label={t('reservation.confirm.event')}>{eventLabel}</Item>}
          {data.notes?.trim() && (
            <Item label={t('reservation.confirm.notes')} wide>
              <span className="font-normal text-gray-600 leading-relaxed">{data.notes}</span>
            </Item>
          )}
        </div>

        {/* Política + pago */}
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">

          <div className="px-5 py-4 flex flex-col gap-2">
            <p className="text-2xs font-semibold uppercase tracking-wider text-gray-400">{t('reservation.policy.title')}</p>
            <p className="text-xs leading-relaxed text-gray-600">
              {t('reservation.policy.text', { tolerance: TOLERANCE_MIN, deadline: CONFIRM_DEADLINE })}
            </p>
          </div>

          <div className="px-5 py-4 bg-[#FFFBF0] flex flex-col gap-3">
            <div className="flex items-center gap-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-dorado shrink-0" aria-hidden="true"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
              <p className="text-2xs font-bold uppercase tracking-wider text-[#92660A]">{t('reservation.deposit.title', { deposit: DEPOSIT_PERCENT })}</p>
            </div>
            {BANK_ACCOUNTS.map(acc => (
              <div key={acc.account} className="space-y-0.5">
                <p className="text-2xs font-semibold uppercase tracking-wider text-gray-500">{acc.bank}</p>
                <p className="text-xs font-semibold text-gray-800">{acc.holder}</p>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-gray-600">{t('reservation.deposit.account')} <span className="font-mono font-semibold text-gray-800">{acc.account}</span></p>
                  <CopyButton value={acc.account} ariaLabel={t('reservation.deposit.copy_aria', { bank: acc.bank })} />
                </div>
                <p className="text-2xs text-gray-500">{t('reservation.deposit.id')} {acc.id}</p>
              </div>
            ))}
            <p className="text-xs text-[#92660A] font-medium flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.62 3.38 2 2 0 0 1 3.6 1.19h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              {t('reservation.deposit.send_receipt')}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};
