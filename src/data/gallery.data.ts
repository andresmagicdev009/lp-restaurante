import type { RestaurantKey, CategoryKey } from "@/types/restaurant"
import type { GalleryItem, GalleryItemSize } from "@/types/gallery"
import type { ColParallaxConfig }         from "@/types/animation"

export const RESTAURANT_LABELS: Record<RestaurantKey, string> = {
  "san-marcos": "San Marcos",
  "la-ronda":   "La Ronda",
}

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  platos:  "Platos",
  eventos: "Eventos",
  local:   "Local",
}

export const AVAILABLE_CATEGORIES: Record<RestaurantKey, CategoryKey[]> = {
  "san-marcos": ["local", "platos"],
  "la-ronda":   ["local", "platos", "eventos"],
}

/* Catalogo completo de fotos. Conservado como archivo: la galeria no lo
   renderiza hoy, pero volver a publicarlo es apuntar GALLERY a esta constante. */
export const GALLERY_ARCHIVE: Record<RestaurantKey, Partial<Record<CategoryKey, GalleryItem[]>>> = {
  "san-marcos": {
    platos: [
      { image: "/images/san_marcos/platos/C1.jpg.jpeg",  label: "A la leña",      caption: "Sabor auténtico" },
      { image: "/images/san_marcos/platos/C2.jpg.jpeg",  label: "Del fogón",      caption: "Fuego y sazón" },
      { image: "/images/san_marcos/platos/C3.jpg.jpeg",  label: "Plato estrella", caption: "Carne perfecta" },
      { image: "/images/san_marcos/platos/C4.jpg.jpeg",  label: "Especialidad",   caption: "Orgullosamente quiteño" },
    ],
    local: [
      { image: "/images/san_marcos/local/C70.jpg.jpeg",  label: "Ambiente",  caption: "San Marcos" },
      { image: "/images/san_marcos/local/C73.jpg.jpeg",  label: "Espacio",   caption: "Tradición viva" },
      { image: "/images/san_marcos/local/C74.jpg.jpeg",  label: "Detalle",   caption: "Con alma" },
      { image: "/images/san_marcos/local/C76.jpg.jpeg",  label: "Rincón",    caption: "Quiteño de corazón" },
      { image: "/images/san_marcos/local/C77.jpg.jpeg",  label: "Mesa",      caption: "Para compartir" },
      { image: "/images/san_marcos/local/C81.jpg.jpeg",  label: "Salón",     caption: "Bienvenida" },
      { image: "/images/san_marcos/local/C82.jpg.jpeg",  label: "Terraza",   caption: "Aire y sabor" },
      { image: "/images/san_marcos/local/C84.jpg.jpeg",  label: "Entrada",   caption: "Patrimonio" },
      { image: "/images/san_marcos/local/C85.jpg.jpeg",  label: "Interior",  caption: "Calidez" },
      { image: "/images/san_marcos/local/C86.jpg.jpeg",  label: "Fogón",     caption: "El corazón" },
      { image: "/images/san_marcos/local/C87.jpg.jpeg",  label: "Maridaje",  caption: "El detalle" },
      { image: "/images/san_marcos/local/C89.jpg.jpeg",  label: "Noche",     caption: "Luz y leña" },
    ],
  },
  "la-ronda": {
    platos: [
      { image: "/images/la_ronda/platos/C36.jpg.jpeg",   label: "Plato estrella", caption: "Sabor a leña" },
      { image: "/images/la_ronda/platos/C37.jpg.jpeg",   label: "Del fogón",      caption: "Tradición viva" },
      { image: "/images/la_ronda/platos/C38.jpg.jpeg",   label: "Corte",          caption: "Fuego y sazón" },
      { image: "/images/la_ronda/platos/C51.jpg.jpeg",   label: "Alma quiteña",   caption: "Receta ancestral" },
      { image: "/images/la_ronda/platos/C52.jpg.jpeg",   label: "A la brasa",     caption: "Carne perfecta" },
      { image: "/images/la_ronda/platos/C53.jpg.jpeg",   label: "Bocados",        caption: "Para compartir" },
    ],
    eventos: [
      { image: "/images/la_ronda/Eventos/C31.jpg.jpeg",  label: "Evento",      caption: "Momentos únicos" },
      { image: "/images/la_ronda/Eventos/C33.jpg.jpeg",  label: "Celebración", caption: "Con los tuyos" },
      { image: "/images/la_ronda/Eventos/C39.jpg.jpeg",  label: "Reunión",     caption: "Espacio privado" },
      { image: "/images/la_ronda/Eventos/C40.jpg.jpeg",  label: "Brindis",     caption: "Cada ocasión" },
      { image: "/images/la_ronda/Eventos/C41.jpg.jpeg",  label: "Especial",    caption: "Tu momento" },
      { image: "/images/la_ronda/Eventos/C47.jpg.jpeg",  label: "Grupo",       caption: "Juntos a la mesa" },
      { image: "/images/la_ronda/Eventos/C65.jpg.jpeg",  label: "Noche",       caption: "Luz y leña" },
    ],
    local: [
      { image: "/images/la_ronda/local/C26.jpg.jpeg",    label: "La Ronda",  caption: "Patrimonio vivo" },
      { image: "/images/la_ronda/local/C28.jpg.jpeg",    label: "Ambiente",  caption: "Quito histórico" },
      { image: "/images/la_ronda/local/C29.jpg.jpeg",    label: "Espacio",   caption: "Tradición y sabor" },
      { image: "/images/la_ronda/local/C30.jpg.jpeg",    label: "Interior",  caption: "Calidez" },
      { image: "/images/la_ronda/local/C43.jpg.jpeg",    label: "Rincón",    caption: "Con alma" },
      { image: "/images/la_ronda/local/C44.jpg.jpeg",    label: "Salón",     caption: "Para todos" },
      { image: "/images/la_ronda/local/C45.jpg.jpeg",    label: "Mesa",      caption: "Bienvenida" },
      { image: "/images/la_ronda/local/C48.jpg.jpeg",    label: "Detalle",   caption: "El arte de recibir" },
      { image: "/images/la_ronda/local/C57.jpg.jpeg",    label: "Terraza",   caption: "Aire libre" },
      { image: "/images/la_ronda/local/C59.jpg.jpeg",    label: "Noche",     caption: "Magia nocturna" },
      { image: "/images/la_ronda/local/C66.jpg.jpeg",    label: "Entrada",   caption: "La Ronda te espera" },
    ],
  },
}

/* ── Lo que se publica ──────────────────────────────────────────────────────
   Siete fotos por local, en lista plana: el orden del array ES el orden del
   grid, y el `size` de cada una decide su altura. La secuencia es
   md · lg · sm · full · lg · sm · md, o sea fila de tres, imagen ancha al
   medio y otra fila de tres. El resto del catalogo sigue en GALLERY_ARCHIVE. */
export const GALLERY: Record<RestaurantKey, GalleryItem[]> = {
  "san-marcos": [
    { image: "/images/san_marcos/local/C70.jpg.jpeg",  label: "Ambiente",       caption: "San Marcos",           size: "md"   },
    { image: "/images/san_marcos/platos/C1.jpg.jpeg",  label: "A la leña",      caption: "Sabor auténtico",      size: "lg"   },
    { image: "/images/san_marcos/local/C77.jpg.jpeg",  label: "Mesa",           caption: "Para compartir",       size: "sm"   },
    { image: "/images/san_marcos/local/C82.jpg.jpeg",  label: "Terraza",        caption: "Aire y sabor",         size: "full" },
    { image: "/images/san_marcos/platos/C3.jpg.jpeg",  label: "Plato estrella", caption: "Carne perfecta",       size: "lg"   },
    { image: "/images/san_marcos/local/C86.jpg.jpeg",  label: "Fogón",          caption: "El corazón",           size: "sm"   },
    { image: "/images/san_marcos/local/C89.jpg.jpeg",  label: "Noche",          caption: "Luz y leña",           size: "md"   },
  ],
  "la-ronda": [
    { image: "/images/la_ronda/local/C26.jpg.jpeg",    label: "La Ronda",       caption: "Patrimonio vivo",      size: "md"   },
    { image: "/images/la_ronda/platos/C36.jpg.jpeg",   label: "Plato estrella", caption: "Sabor a leña",         size: "lg"   },
    { image: "/images/la_ronda/local/C30.jpg.jpeg",    label: "Interior",       caption: "Calidez",              size: "sm"   },
    { image: "/images/la_ronda/local/C57.jpg.jpeg",    label: "Terraza",        caption: "Aire libre",           size: "full" },
    { image: "/images/la_ronda/Eventos/C33.jpg.jpeg",  label: "Celebración",    caption: "Con los tuyos",        size: "lg"   },
    { image: "/images/la_ronda/platos/C52.jpg.jpeg",   label: "A la brasa",     caption: "Carne perfecta",       size: "sm"   },
    { image: "/images/la_ronda/local/C59.jpg.jpeg",    label: "Noche",          caption: "Magia nocturna",       size: "md"   },
  ],
}

/* ── Maqueta de layout ──────────────────────────────────────────────────────
   Mientras no hay fotos publicadas, la galeria dibuja estas cajas para poder
   ver la distribucion del grid. Cada entrada solo aporta su altura (`size`);
   la tarjeta se rotula "Imagen N" segun su posicion. En cuanto GALLERY vuelva
   a tener fotos, la maqueta deja de renderizarse sola.

   Patron: fila de tres alturas distintas, imagen ancha al medio, y otra fila
   de tres. Siete piezas: suficiente para leer el ritmo del grid sin saturar. */
const PREVIEW_SIZES: GalleryItemSize[] = [
  "md", "lg", "sm",
  "full",
  "lg", "sm", "md",
]

const previewItems = (): GalleryItem[] =>
  PREVIEW_SIZES.map((size, i) => ({
    image:   "",
    label:   `Imagen ${i + 1}`,
    caption: size,
    size,
  }))

export const GALLERY_LAYOUT_PREVIEW: Record<RestaurantKey, GalleryItem[]> = {
  "san-marcos": previewItems(),
  "la-ronda":   previewItems(),
}

export const GALLERY_COL_PARALLAX: ColParallaxConfig[] = [
  { selector: ".gallery-col-0", fromY: 60,  toY: -60 },
  { selector: ".gallery-col-1", fromY: -40, toY: 40  },
  { selector: ".gallery-col-2", fromY: 60,  toY: -80 },
]
