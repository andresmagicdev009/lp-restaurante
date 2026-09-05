import type { RestaurantTab } from "@/types/menu"

export const RESTAURANTS: RestaurantTab[] = [
  { key: "san-marcos", label: "San Marcos", subtitle: "Juan Pío Montúfar N4-14 · Barrio San Marcos" },
  { key: "la-ronda",   label: "La Ronda",   subtitle: "Calle Guayaquil S1-76 · La Ronda" },
]

export function formatPrice(value: string): string {
  const trimmed = value.trim()
  return trimmed.startsWith("$") ? trimmed : `$${trimmed}`
}
