/**
 * Los cuatro capitulos del relato de Historia.
 *
 * El texto vive en `src/locals/*.json` bajo `historia.relato.<id>`; aqui solo
 * se declara cuantos parrafos tiene cada capitulo y si cierra con cita, para
 * que el componente no tenga que adivinar claves.
 */
export interface ChapterConfig {
  id:          string
  /** Prefijo de las claves i18n: `<i18nPrefix>.badge`, `.title`, `.p1`… */
  i18nPrefix:  string
  /** Ruta de la foto, servida desde `public/images`. */
  image:       string
  /** Cuantas claves `p1..pN` hay en el diccionario. */
  paragraphs:  number
  /** Cierra con `<i18nPrefix>.quote`. */
  hasQuote?:   boolean
}

export const CHAPTERS: ChapterConfig[] = [
  {
    id:         "origen",
    i18nPrefix: "historia.relato.origen",
    image:      "/images/la_ronda/local/C26.jpg.jpeg",
    paragraphs: 2,
  },
  {
    id:         "recetas",
    i18nPrefix: "historia.relato.recetas",
    image:      "/images/san_marcos/platos/C1.jpg.jpeg",
    paragraphs: 2,
  },
  {
    id:         "casa",
    i18nPrefix: "historia.relato.casa",
    image:      "/images/san_marcos/local/C70.jpg.jpeg",
    paragraphs: 2,
  },
  {
    id:         "tradicion",
    i18nPrefix: "historia.relato.tradicion",
    image:      "/images/la_ronda/platos/C36.jpg.jpeg",
    paragraphs: 2,
    hasQuote:   true,
  },
]
