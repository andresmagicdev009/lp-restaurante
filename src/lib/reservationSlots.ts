import { LOCALES_STATIC, type DayHours } from "@/data/locales.data"
import { nowInQuito, todayInQuitoISO } from "@/lib/schedule"
import { SLOT_STEP_MIN, LAST_SLOT_BEFORE_CLOSE_MIN, MIN_LEAD_MIN } from "@/data/reservation.config"

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

const toHHMM = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`

/** Dia de la semana (0 = domingo) de una fecha "YYYY-MM-DD" del calendario. */
export function weekdayOf(dateISO: string): number {
  const [y, m, d] = dateISO.split("-").map(Number)
  return new Date(y, m - 1, d).getDay()
}

/** Horario de apertura del local ese dia, o null si cierra. `location` es el
 *  titulo del local ("San Marcos", "La Ronda"). */
export function openingHours(location: string, dateISO: string): DayHours | null {
  const local = LOCALES_STATIC.find((l) => l.title === location)
  if (!local || !dateISO) return null
  return local.schedule[weekdayOf(dateISO)]
}

/**
 * Horarios en que se puede reservar.
 * - null: falta elegir local o fecha.
 * - []:   el local cierra ese dia, o (si es hoy) ya no quedan horarios.
 */
export function reservationSlots(location: string, dateISO: string, now = new Date()): string[] | null {
  const local = LOCALES_STATIC.find((l) => l.title === location)
  if (!local || !dateISO) return null

  const hours = local.schedule[weekdayOf(dateISO)]
  if (!hours) return []

  const [open, close] = hours
  const last = toMinutes(close) - LAST_SLOT_BEFORE_CLOSE_MIN

  let first = toMinutes(open)
  if (dateISO === todayInQuitoISO(now)) {
    const earliest = nowInQuito(now).minutes + MIN_LEAD_MIN
    first = Math.max(first, Math.ceil(earliest / SLOT_STEP_MIN) * SLOT_STEP_MIN)
  }

  const slots: string[] = []
  for (let t = first; t <= last; t += SLOT_STEP_MIN) slots.push(toHHMM(t))
  return slots
}

/** "sáb, 5 dic 2026" / "Sat, Dec 5, 2026" a partir de "2026-12-05". */
export function formatDateLong(dateISO: string, lang: "es" | "en" = "es"): string {
  if (!dateISO) return "—"
  const [y, m, d] = dateISO.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(lang === "en" ? "en-US" : "es-EC", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  })
}
