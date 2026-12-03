// Reglas de negocio de las reservas web. Todo lo que el restaurante pueda
// querer cambiar vive aqui, en un solo lugar.
// El numero de WhatsApp esta en src/lib/whatsapp.ts (lo comparte todo el sitio).

/** Porcentaje de anticipo para confirmar la reserva. */
export const DEPOSIT_PERCENT = 50

/** Minutos de tolerancia antes de liberar la mesa. */
export const TOLERANCE_MIN = 15

/** Hora limite para confirmar la reserva (texto que se muestra al cliente). */
export const CONFIRM_DEADLINE = "12:00 PM"

/** Maximo de personas por reserva web; mas que eso, se coordina por WhatsApp. */
export const MAX_PEOPLE = 100

/** Cada cuanto se ofrece un horario de reserva. */
export const SLOT_STEP_MIN = 30

/** La ultima reserva se acepta esta cantidad de minutos antes del cierre. */
export const LAST_SLOT_BEFORE_CLOSE_MIN = 60

/** Reservas del mismo dia: anticipacion minima para preparar la mesa. */
export const MIN_LEAD_MIN = 30

/** Si el servidor no responde en este tiempo, la reserva sigue por WhatsApp. */
export const SAVE_TIMEOUT_MS = 5000

/** Cuentas para el anticipo. */
export const BANK_ACCOUNTS = [
  { bank: "Banco Pichincha",    holder: "Diana Patricia Rodríguez L.",    account: "2209030058", id: "1719960377" },
  { bank: "Banco de Guayaquil", holder: "Patricia del Rosario Lozada C.", account: "34412396",   id: "1707476030" },
] as const
