import type { RestaurantKey } from "@/types/restaurant"

interface NavLink {
  /** Identificador estable: dos enlaces pueden apuntar al mismo `href`. */
  id: string
  /** Clave del diccionario; el texto visible sale de `t(labelKey)`. */
  labelKey: string
  href: string
  /** Si va, al pulsar el enlace tambien se selecciona ese local. */
  restaurant?: RestaurantKey
}

const NAV_LINKS: NavLink[] = [
  { id: "historia",   labelKey: "nav.historia",   href: "#historia" },
  { id: "menu",       labelKey: "nav.menu",       href: "#menu"     },
  { id: "galeria",    labelKey: "nav.galeria",    href: "#galeria"  },
  { id: "resenas",    labelKey: "nav.resenas",    href: "#resenas"  },
  { id: "la-ronda",   labelKey: "nav.la_ronda",   href: "#locales", restaurant: "la-ronda"   },
  { id: "san-marcos", labelKey: "nav.san_marcos", href: "#locales", restaurant: "san-marcos" },
]

export type { NavLink }
export default NAV_LINKS
