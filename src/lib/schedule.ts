import type { DayHours, WeekSchedule } from "@/data/locales.data"

/** Los dos locales estan en Quito: el horario se evalua en su zona horaria,
 *  no en la del dispositivo (un turista puede tener el movil en otra). */
const TIME_ZONE = "America/Guayaquil"

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
}

/** Dia de la semana (0 = domingo) y minutos desde medianoche, hora de Quito. */
export function nowInQuito(date = new Date()): { weekday: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday:  "short",
    hour:     "2-digit",
    minute:   "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ""
  return {
    weekday: WEEKDAY_INDEX[get("weekday")] ?? date.getDay(),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  }
}

/** Fecha de hoy en Quito como "YYYY-MM-DD" (el formato de <input type="date">). */
export function todayInQuitoISO(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(date)
}

export function todayHours(schedule: WeekSchedule, date = new Date()): DayHours | null {
  return schedule[nowInQuito(date).weekday]
}

/** "12:00 – 21:00". El cierre a medianoche se muestra como "00:00". */
export function formatHours([open, close]: DayHours): string {
  return `${open} – ${close === "24:00" ? "00:00" : close}`
}
