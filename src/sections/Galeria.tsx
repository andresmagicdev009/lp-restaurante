// ─────────────────────────────────────────────────────────────────────────────
// Galeria.tsx
//
// Estructura:
//   <section#galeria>
//     ├── Header (estático)
//     ├── Tabs restaurante  → "San Marcos" | "La Ronda"
//     ├── GalleryGrid  → CSS Grid de 3 columnas, filas de 10px y row-span
//     │     por tarjeta (sm/md/lg/full). Siete fotos por local en una lista
//     │     plana; el orden del array es el del grid, izquierda→derecha.
//     └── Lightbox     → modal fullscreen con navegación
//
// Imágenes:
//   public/images/san_marcos/platos/   → C1–C4
//   public/images/san_marcos/local/    → C70,C73,C74,C76,C77,C81,C82,C84,C85,C86,C87,C89
//   public/images/la_ronda/platos/     → C36–C38,C51–C53
//   public/images/la_ronda/Eventos/    → C31,C33,C39–C41,C47,C65
//   public/images/la_ronda/local/      → C26,C28–C30,C43–C45,C48,C57,C59,C66
//
// Sin animaciones de entrada/scroll: el grid y las tabs son estáticos. Solo
// quedan los hovers CSS de cada tarjeta y las transiciones del lightbox.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useState, useCallback } from "react"
import { useRestaurant } from "@/context/RestaurantContext"
import { useRestaurantSync }   from "@/hooks/useRestaurantSync"
import { motion } from "motion/react"
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react"
import type { RestaurantKey } from "@/types/restaurant"
import type { GalleryItem, GalleryItemSize } from "@/types/gallery"
import { GALLERY, GALLERY_LAYOUT_PREVIEW } from "@/data/gallery.data"
import { SectionHeader }  from "@/components/ui/SectionHeader"
import { RestaurantTabs } from "@/components/ui/RestaurantTabs"

// ── Paleta ─────────────────────────────────────────────────────────────────

const colors = {
  crema:     "#F5F0E8",
  cremaDark: "#EDE5D8",
  fondo:     "#250F0D",   // fondo de la seccion — mismo del navbar con scroll
  marco:     "#2E190F",   // relleno de la tarjeta tras el object-cover
  ambar:     "#F6E3C5",   // contenedor calido del mosaico
  cafe:      "#1C0A00",
  cafeClaro: "#3D1F1F",
  vino:      "#6B1F1F",
  dorado:    "#E8A557",
  naranja:   "#E85D1A",
  amarillo:  "#F4D799",
}

// ── GalleryGrid ─────────────────────────────────────────────────────────────

/* La altura sale de la proporcion de la tarjeta, no de un row-span fijo: asi
   la celda se ajusta a la foto en vez de recortarla.

   Las verticales van a 4/5 porque ese es el tamaño real del material
   (1080x1350); con 3/4 se perderia un 6% por arriba y por abajo. Cambiar
   estos valores es lo unico que hace falta para reencuadrar la galeria.

   No se usa `columns` de CSS a proposito: el multi-columna reparte en orden
   vertical y no deja que un item cruce de una columna a otra. Con grid el
   orden es de izquierda a derecha y `full` puede ocupar el ancho entero. */
const SHAPE: Record<GalleryItemSize, { aspect: string; span: string }> = {
  sm:   { aspect: "aspect-[4/5]", span: "" },
  md:   { aspect: "aspect-[4/5]", span: "" },
  lg:   { aspect: "aspect-[4/5]", span: "" },
  /* `col-span-full` cruza el ancho sea cual sea el numero de columnas, asi que
     sirve igual con 1, 2 o 3. El 16/9 solo entra en desktop: en movil una
     franja panoramica de una foto vertical deja ver casi nada, asi que por
     debajo de `md` mantiene el 4/5 del resto. */
  full: { aspect: "aspect-[4/5] md:aspect-[16/9]", span: "col-span-full" },
}

function GalleryGrid({
  items,
  onOpen,
}: {
  items:  GalleryItem[]
  onOpen: (i: number) => void
}) {
  return (
    <div className="px-4 md:px-10 pb-10 md:pb-16">
      {/* Contenedor calido: separa el mosaico del fondo oscuro de la seccion.
          Filete de 6px fijo y el mismo rounded-sm de las tarjetas, para que el
          marco lea como una pieza mas del mosaico y no como un panel aparte. */}
      <div
        className="rounded-sm p-1.5"
        style={{ backgroundColor: colors.ambar }}
      >
        {/* Mobile-first: 2 columnas desde la base. A una columna cada foto
            4/5 ocupaba casi la pantalla entera; a dos se ven ~4 por pantalla.
            `grid-flow-dense`: la foto `full` fuerza fila propia y, sin dense,
            dejaba un hueco vacio en la fila anterior cuando quedaba impar. */}
        <div className="grid grid-cols-2 md:grid-cols-3 grid-flow-dense gap-2 md:gap-3">
          {items.map((item, i) => {
            const { aspect, span } = SHAPE[item.size ?? "md"]
            const hasImage = Boolean(item.image)

            return (
              <div
                key={i}
                /* La foto va a hueso: el borde solo existe en la maqueta, para
                   que las cajas vacias se distingan del fondo. */
                className={`gallery-card group relative overflow-hidden rounded-sm ${aspect} ${span} ${hasImage ? "cursor-pointer" : "border"}`}
                style={{
                  ...(hasImage ? {} : { borderColor: `${colors.cafe}33` }),
                  backgroundColor: hasImage ? colors.marco : `${colors.cafe}0A`,
                }}
                onClick={hasImage ? () => onOpen(i) : undefined}
              >
                {hasImage ? (
                  <>
                    <img
                      src={item.image}
                      alt={item.label}
                      className="w-full h-full object-cover rounded-sm"
                      loading="lazy"
                    />

                    {/* Rotulo de la foto.
                        En tactil no existe el hover, asi que el label y el
                        caption quedaban invisibles para todo movil. Ahora se
                        ven siempre y solo se esconden tras el hover en equipos
                        que de verdad tienen puntero. */}
                    <div
                      className="absolute inset-0 flex flex-col justify-end p-2.5 md:p-4 opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 transition-opacity duration-300 rounded-sm"
                      style={{ background: `linear-gradient(to top, ${colors.cafe}E6 0%, transparent 70%)` }}
                    >
                      <span className="text-3xs uppercase tracking-[0.2em] md:tracking-[0.4em] font-bold" style={{ color: colors.dorado }}>
                        {item.label}
                      </span>
                      <span className="text-xs md:text-sm font-playfair leading-snug" style={{ color: colors.crema }}>
                        {item.caption}
                      </span>
                    </div>

                    {/* Pista de "se puede ampliar": en movil es la unica señal
                        de que la foto abre el lightbox, asi que va visible. */}
                    <div className="absolute top-2 right-2 md:top-3 md:right-3 opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 transition-opacity duration-300">
                      <Maximize2 size={16} className="text-white/70" />
                    </div>
                  </>
                ) : (
                  /* Maqueta: la caja rotulada ocupa el hueco de la futura foto */
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                    <span
                      className="font-cinzel text-xs md:text-sm uppercase tracking-[0.3em]"
                      style={{ color: colors.cafe }}
                    >
                      {item.label}
                    </span>
                    <span
                      className="font-mono text-3xs uppercase tracking-[0.2em]"
                      style={{ color: `${colors.cafe}66` }}
                    >
                      {item.caption}
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ── Galeria (componente principal) ──────────────────────────────────────────

export default function Galeria() {
  const { selectedRestaurant } = useRestaurant()

  const [activeTab,      setActiveTab]      = useState<RestaurantKey>("san-marcos")
  const [lightbox,       setLightbox]       = useState<number | null>(null)
  const [animating,      setAnimating]      = useState(false)

  useRestaurantSync(selectedRestaurant, setActiveTab)

  const handleTabChange = (tab: RestaurantKey) => {
    if (tab === activeTab) return
    setActiveTab(tab)
    setLightbox(null)
  }

  /* Todas las fotos del restaurante en una sola lista. El orden lo marca
     AVAILABLE_CATEGORIES (local → platos → eventos), asi el grid abre con el
     ambiente del local y no con un primer plano de comida. */
  const photos: GalleryItem[] = GALLERY[activeTab] ?? []

  /* Sin fotos publicadas se dibuja la maqueta del grid, no un vacio. */
  const currentItems: GalleryItem[] =
    photos.length > 0 ? photos : GALLERY_LAYOUT_PREVIEW[activeTab]

  // ── Lightbox ──────────────────────────────────────────────────────────────

  const openLightbox = (idx: number) => {
    setLightbox(idx)
    document.body.style.overflow = "hidden"
  }

  const closeLightbox = useCallback(() => {
    setLightbox(null)
    document.body.style.overflow = ""
  }, [])

  const navigate = useCallback((dir: "prev" | "next") => {
    if (lightbox === null || animating) return
    setAnimating(true)
    setTimeout(() => setAnimating(false), 400)
    setLightbox((prev) => {
      if (prev === null) return prev
      const len = currentItems.length
      return dir === "next" ? (prev + 1) % len : (prev - 1 + len) % len
    })
  }, [lightbox, animating, currentItems.length])

  useEffect(() => {
    if (lightbox === null) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape")     closeLightbox()
      if (e.key === "ArrowRight") navigate("next")
      if (e.key === "ArrowLeft")  navigate("prev")
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [lightbox, navigate, closeLightbox])

  const activeItem = lightbox !== null ? currentItems[lightbox] : null

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <section id="galeria" className="overflow-hidden pb-8" style={{ backgroundColor: colors.fondo }}>

      {/* ── HEADER ──
          Titulo a la izquierda y tabs pegadas al borde derecho, sobre la misma
          linea base (`items-end`). Asi el titulo deja de competir por el eje
          central y las tabs se leen como control, que es donde el ojo busca un
          filtro. Mismo padding lateral que el grid: las tabs caen a plomo con
          el borde derecho del mosaico. En movil se apilan. */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pt-14 md:pt-28 pb-10 md:pb-32 px-4 md:px-10">
        {/* El eyebrow manda y el titulo acompaña: "GALERÍA" sube de cuerpo y va
            en dorado pleno, mientras el titulo crece pero pierde peso y baja a
            crema al 70%. Asi la jerarquia la marca el contraste, no el tamaño. */}
        <SectionHeader
          badge="Galería"
          title="Un Viaje en cada"
          titleEm="Bocado"
          font="playfair"
          align="left"
          ornament={false}
          badgeColor={colors.dorado}
          titleColor={`${colors.crema}B3`}
          titleEmColor={`${colors.dorado}B3`}
          badgeClassName="!text-sm md:!text-base !tracking-[0.7em]"
          titleClassName="!text-5xl md:!text-7xl !font-normal"
        />

        <div className="shrink-0">
          <RestaurantTabs
            active={activeTab}
            onChange={handleTabChange}
            variant="plain"
            tone="dark"
            gap="gap-8 md:gap-10"
          />
        </div>
      </div>

      {/* ── GRID ── */}
      <GalleryGrid items={currentItems} onOpen={openLightbox} />

      {/* ── LIGHTBOX ── */}
      {lightbox !== null && activeItem && (
        <motion.div
          className="fixed inset-0 z-100 flex items-center justify-center p-4 md:p-12"
          style={{ backgroundColor: `${colors.cafe}F2`, backdropFilter: "blur(12px)" }}
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <button
            className="cursor-pointer absolute top-8 right-8 z-110 transition-colors"
            style={{ color: `${colors.cremaDark}80` }}
            onClick={closeLightbox}
            aria-label="Cerrar"
            onMouseEnter={e => { e.currentTarget.style.color = colors.naranja }}
            onMouseLeave={e => { e.currentTarget.style.color = `${colors.cremaDark}80` }}
          >
            <X size={48} strokeWidth={1.5} />
          </button>

          <button
            className="cursor-pointer absolute left-4 md:left-8 hidden sm:block transition-colors"
            style={{ color: `${colors.cremaDark}80` }}
            onClick={(e) => { e.stopPropagation(); navigate("prev") }}
            aria-label="Anterior"
            onMouseEnter={e => { e.currentTarget.style.color = colors.naranja }}
            onMouseLeave={e => { e.currentTarget.style.color = `${colors.cremaDark}80` }}
          >
            <ChevronLeft size={70} strokeWidth={1} />
          </button>

          <button
            className="cursor-pointer absolute right-4 md:right-8 hidden sm:block transition-colors"
            style={{ color: `${colors.cremaDark}80` }}
            onClick={(e) => { e.stopPropagation(); navigate("next") }}
            aria-label="Siguiente"
            onMouseEnter={e => { e.currentTarget.style.color = colors.naranja }}
            onMouseLeave={e => { e.currentTarget.style.color = `${colors.cremaDark}80` }}
          >
            <ChevronRight size={70} strokeWidth={1} />
          </button>

          <motion.div
            className={`relative max-w-5xl w-full flex flex-col items-center transition-all duration-500 ${animating ? "opacity-0 scale-95" : "opacity-100 scale-100"}`}
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <img
              src={activeItem.image}
              alt={activeItem.label}
              className="max-h-[75vh] w-auto shadow-2xl"
            />
            <div className="mt-6 text-center">
              <span className="text-xs uppercase tracking-[0.6em] block mb-1 font-bold" style={{ color: colors.amarillo }}>
                {activeItem.label}
              </span>
              <h3 className="font-playfair font-bold text-2xl md:text-4xl" style={{ color: colors.crema }}>
                {activeItem.caption}
              </h3>
              <div className="mt-4 font-mono text-xs tracking-[0.3em]" style={{ color: `${colors.cremaDark}80` }}>
                {String((lightbox ?? 0) + 1).padStart(2, "0")} / {String(currentItems.length).padStart(2, "0")}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </section>
  )
}
