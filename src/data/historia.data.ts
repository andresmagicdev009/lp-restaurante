import type { RestaurantKey } from "@/types/restaurant"

/**
 * El carrusel de Historia mezcla dos naturalezas de slide:
 *
 *  - `local`  → una ficha por restaurante. Lleva dirección, horario y teléfono,
 *               y es el destino al que salta el Hero cuando se elige un local.
 *  - `relato` → los capítulos de la historia de la familia. Sin dirección, con
 *               más párrafos y una lectura más pausada.
 *
 * Los `local` van SIEMPRE primero: `RESTAURANT_SLIDE_INDEX` se deriva de este
 * array, así que agregar relatos al final nunca desincroniza al Hero.
 */
export interface SlideConfig {
  kind:           "local" | "relato"
  /** Solo en los slides de tipo `local`. */
  restaurantKey?: RestaurantKey
  i18nPrefix:     string
  image:          string
  /** Cuántas claves `p1..pN` tiene el slide en el diccionario. */
  paragraphs:     number
  /** Renderizar el bloque de dirección / horario / teléfono. */
  hasAddress?:    boolean
  /** Cita de cierre, en `<prefijo>.quote`. */
  hasQuote?:      boolean
  /** Milisegundos que el autoplay deja el slide en pantalla. */
  duration:       number
}

export const SLIDE_CONFIGS: SlideConfig[] = [
  {
    kind:          "local",
    restaurantKey: "san-marcos",
    i18nPrefix:    "historia.slide1",
    image:         "/images/lena-quitena-sanmarcos.jpg",
    paragraphs:    2,
    hasAddress:    true,
    duration:      5000,
  },
  {
    kind:          "local",
    restaurantKey: "la-ronda",
    i18nPrefix:    "historia.slide2",
    image:         "/images/leña-quitena-laronda.webp",
    paragraphs:    2,
    hasAddress:    true,
    duration:      5000,
  },
  {
    kind:       "relato",
    i18nPrefix: "historia.relato.origen",
    image:      "/images/la_ronda/local/C26.jpg.jpeg",
    paragraphs: 3,
    duration:   13000,
  },
  {
    kind:       "relato",
    i18nPrefix: "historia.relato.recetas",
    image:      "/images/san_marcos/platos/C1.jpg.jpeg",
    paragraphs: 4,
    duration:   16000,
  },
  {
    kind:       "relato",
    i18nPrefix: "historia.relato.casa",
    image:      "/images/san_marcos/local/C70.jpg.jpeg",
    paragraphs: 2,
    duration:   11000,
  },
  {
    kind:       "relato",
    i18nPrefix: "historia.relato.tradicion",
    image:      "/images/la_ronda/platos/C36.jpg.jpeg",
    paragraphs: 2,
    hasQuote:   true,
    duration:   13000,
  },
]

/** Derivado del array: no puede quedar desfasado al agregar o reordenar slides. */
export const RESTAURANT_SLIDE_INDEX = SLIDE_CONFIGS.reduce<Record<string, number>>(
  (acc, config, idx) => {
    if (config.restaurantKey) acc[config.restaurantKey] = idx
    return acc
  },
  {},
) as Record<RestaurantKey, number>
