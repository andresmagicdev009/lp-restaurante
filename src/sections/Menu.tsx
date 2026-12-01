import { useState, useEffect, useRef } from "react"
import { useLanguage } from "@/context/LanguageContext"
import { useRestaurant } from "@/context/RestaurantContext"
import { useCart } from "@/context/CartContext"
import { useReveal } from "@/hooks/useReveal"
import { useRestaurantSync } from "@/hooks/useRestaurantSync"
import { motion, useScroll, useTransform } from "motion/react"
import { ChevronLeft, ChevronRight, ClipboardPen, Check } from "lucide-react"
import type { RestaurantKey } from "@/types/restaurant"
import type { MenuItem, MenuCategory } from "@/types/menu"
import { RESTAURANTS, formatPrice } from "@/data/menu.constants"
import { SectionHeader }    from "@/components/ui/SectionHeader"
import { AnimatedReveal }   from "@/components/ui/AnimatedReveal"
import { RestaurantTabs }   from "@/components/ui/RestaurantTabs"
import { canAnimateReveal } from "@/lib/reveal"
import { useParallaxEnabled } from "@/hooks/useParallaxEnabled"

const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") || "http://localhost:3001"

const StarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
)

export default function Menu() {
  const { t } = useLanguage()
  const { selectedRestaurant } = useRestaurant()
  const { addItem } = useCart()
  const { ref: revealRef, inView } = useReveal<HTMLElement>({ threshold: 0.06 })
  const menuInnerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: menuInnerRef, offset: ["start end", "end start"] })
  const blobY  = useTransform(scrollYProgress, [0, 1], ["-25%", "25%"])
  const headerY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"])
  const parallax = useParallaxEnabled()

  const [activeRestaurant, setActiveRestaurant] = useState<RestaurantKey>("san-marcos")
  const [active, setActive] = useState(0)
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [addedName, setAddedName] = useState<string | null>(null)
  const tabsContainerRef = useRef<HTMLDivElement>(null)

  const handleAddToCart = (item: MenuItem) => {
    addItem({ name: item.name, price: item.price, image: item.image })
    setAddedName(item.name)
    setTimeout(() => setAddedName(null), 800)
  }

  const scrollTabs = (direction: "left" | "right") => {
    if (!tabsContainerRef.current) return
    tabsContainerRef.current.scrollBy({ left: direction === "left" ? -300 : 300, behavior: "smooth" })
  }

  const loadMenu = async (restaurant: RestaurantKey) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/menu?restaurant=${restaurant}`)
      const data = await res.json()
      setCategories(Array.isArray(data) ? data : [])
    } catch (error) { console.error(error) }
  }

  useEffect(() => { loadMenu(activeRestaurant) }, [activeRestaurant])
  useRestaurantSync(selectedRestaurant, setActiveRestaurant)
  useEffect(() => { setActive(0) }, [activeRestaurant])

  const activeIndex = categories.length > 0 ? Math.min(active, categories.length - 1) : 0
  const currentRestaurant = RESTAURANTS.find((r) => r.key === activeRestaurant)!

  return (
    <section
      ref={revealRef}
      id="menu"
      className={`py-14 md:py-24 transition-[opacity,transform] duration-1000 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
      style={{ background: "linear-gradient(180deg, #F5F0E8 0%, #EDE5D8 100%)" }}
    >
      <div ref={menuInnerRef} className="relative overflow-hidden">
        {/* Blob parallax decorativo */}
        {/* El degradado ya se desvanece solo: un filter blur sobre 40vw x 40vw
            obligaba a rerasterizar esa superficie en cada frame de scroll y era
            el grueso del lag. Se difumina alargando las paradas del gradiente,
            que no cuesta nada, y se aisla la capa con willChange. */}
        <motion.div
          className="absolute pointer-events-none"
          style={{
            ...(parallax ? { y: blobY, willChange: "transform" } : {}),
            top: "10%", right: "-5%",
            width: "40vw", height: "40vw",
            background: "radial-gradient(circle, rgba(232,165,87,0.07) 0%, rgba(232,165,87,0.04) 35%, transparent 75%)",
          }}
        />

      {/* HEADER */}
      <AnimatedReveal
        style={parallax ? { y: headerY } : undefined}
        className="max-w-4xl mx-auto text-center mb-8 md:mb-12 px-4"
      >
        <SectionHeader
          badge={t("menu.section.label")}
          title="Nuestra Carta"
          font="cinzel"
          align="center"
          ornament
          badgeColor="#E85D1A"
          titleColor="#6B1F1F"
        />
      </AnimatedReveal>

      {categories.length === 0 ? (
        <p className="text-center py-20 uppercase tracking-widest text-sm animate-pulse" style={{ color: "rgba(31,12,9,0.3)" }}>
          {t("menu.loading")}
        </p>
      ) : (
        <div className="max-w-screen-2xl mx-auto px-0 md:px-12">

          {/* SELECTOR DE LOCAL */}
          <AnimatedReveal className="flex justify-center mb-6 md:mb-8 px-4" delay={0.1}>
            <RestaurantTabs
              active={activeRestaurant}
              onChange={setActiveRestaurant}
              variant="plain"
              gap="gap-8 md:gap-16"
            />
          </AnimatedReveal>

          {/* PANEL PRINCIPAL */}
          <div
            className="border-t px-4 pt-6 pb-12 md:px-20 md:pt-20 md:pb-40"
            style={{
              borderColor: "rgba(232,165,87,0.3)",
              background: "linear-gradient(180deg, #F5F0E8 0%, #EDE5D8 100%)",
            }}
          >

            {/* TABS DE CATEGORÍAS */}
            <motion.div
              className="flex items-center mb-8 md:mb-24 border-b relative group md:px-4"
              style={{ borderColor: "rgba(31,12,9,0.08)" }}
              initial={canAnimateReveal ? { opacity: 0 } : false}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <button
                onClick={() => scrollTabs("left")}
                className="cursor-pointer absolute -left-4 md:-left-12 p-2 transition-colors duration-200 hidden md:block"
                style={{ color: "rgba(31,12,9,0.25)" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#6B1F1F")}
                onMouseLeave={e => (e.currentTarget.style.color = "rgba(107,31,31,0.25)")}
              >
                <ChevronLeft size={40} />
              </button>

              {/* Mobile-first: gap y tracking compactos para que quepan 2-3
                  pestanas; scroll-snap al deslizar y un fundido en el borde
                  derecho que indica que hay mas (en movil no hay flechas).
                  Desde md vuelve el ritmo amplio de desktop. */}
              <div
                ref={tabsContainerRef}
                className="menu-cat-tabs flex overflow-x-auto gap-6 md:gap-16 pb-3 md:pb-8 no-scrollbar scroll-smooth snap-x snap-proximity"
              >
                {categories.map((cat, i) => (
                  <button
                    key={cat.title}
                    onClick={(e) => {
                      setActive(i)
                      /* Centra la pestana tocada para que la siguiente asome
                         y se entienda que la fila sigue. `block: "nearest"`
                         evita que la pagina salte en vertical. */
                      e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" })
                    }}
                    className={`cursor-pointer snap-start shrink-0 whitespace-nowrap py-3 md:py-0 text-xs md:text-sm uppercase tracking-[0.2em] md:tracking-[0.4em] transition-all duration-200 font-cinzel ${
                      i === activeIndex
                        ? "font-cinzel-bold border-b-2 border-vino pb-2 text-vino"
                        : "text-chocolate/45 hover:opacity-80"
                    }`}
                  >
                    {cat.title}
                  </button>
                ))}
              </div>

              <button
                onClick={() => scrollTabs("right")}
                className="cursor-pointer absolute -right-4 md:-right-12 p-2 transition-colors duration-200 hidden md:block"
                style={{ color: "rgba(31,12,9,0.25)" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#6B1F1F")}
                onMouseLeave={e => (e.currentTarget.style.color = "rgba(107,31,31,0.25)")}
              >
                <ChevronRight size={40} />
              </button>
            </motion.div>

            {/* GRID DE PRODUCTOS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-7 sm:gap-y-12">
              {categories[activeIndex].items.map((item, idx) => {
                const isAdded = addedName === item.name
                return (
                  <motion.div
                    key={item.name}
                    className="flex flex-row gap-4 sm:gap-6 group items-start"
                    initial={canAnimateReveal ? { opacity: 0, y: 24 } : false}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-5%" }}
                    transition={{ duration: 0.6, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {/* IMAGEN */}
                    {item.image && (
                      <div
                        className="relative w-22 h-22 sm:w-40 sm:h-40 lg:w-44 lg:h-44 xl:w-56 xl:h-56 shrink-0 overflow-hidden transition-colors duration-300"
                        style={{
                          backgroundColor: "#EDE5D8",
                          border: "1px solid rgba(232,165,87,0.3)",
                          borderRadius: "8px",
                        }}
                        /* Solo se engancha el hover donde hay puntero: en
                           tactil estos handlers disparaban con el tap y el
                           borde se quedaba encendido hasta tocar otra cosa. */
                        onMouseEnter={e => { if (window.matchMedia("(hover: hover)").matches) e.currentTarget.style.borderColor = "#E8A557" }}
                        onMouseLeave={e => { if (window.matchMedia("(hover: hover)").matches) e.currentTarget.style.borderColor = "rgba(232,165,87,0.3)" }}
                      >
                        <img
                          src={`${API_BASE_URL}${item.image}`}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          style={{ borderRadius: "8px" }}
                          loading="lazy"
                          decoding="async"
                        />
                        {item.badge && (
                          <span className="absolute top-0 left-0 text-3xs text-crema px-1.5 py-0.5 sm:px-3 sm:py-1 font-bold uppercase tracking-wider sm:tracking-widest" style={{ backgroundColor: "#6B1F1F" }}>
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}

                    {/* CONTENIDO */}
                    <div className="flex flex-col flex-grow min-w-0">
                      {/* Filete decorativo: solo con la tarjeta grande (sm+). */}
                      <span className="hidden sm:block w-8 h-px mb-5" style={{ backgroundColor: "rgba(232,165,87,0.5)" }} />

                      <div className="flex justify-between items-baseline mb-1.5 sm:mb-5">
                        <h4
                          className="text-lg sm:text-xl md:text-2xl font-playfair font-semibold leading-tight transition-colors duration-200"
                          style={{ color: "#3D1F1F" }}
                          onMouseEnter={e => (e.currentTarget.style.color = "#6B1F1F")}
                          onMouseLeave={e => (e.currentTarget.style.color = "#3D1F1F")}
                        >
                          {item.name}
                        </h4>
                        <span className="flex-1 mx-2 sm:mx-3 border-b-2 border-dotted mb-1 min-w-2 shrink" style={{ borderColor: "rgba(107,31,31,0.15)" }} />
                        <div className="flex flex-col items-end shrink-0">
                          <span className="font-cinzel font-cinzel-bold text-lg sm:text-xl md:text-2xl tabular-nums" style={{ color: "#E8A557" }}>
                            {formatPrice(item.price)}
                          </span>
                          <span className="text-3xs uppercase tracking-widest font-light mt-0.5" style={{ color: "#8B7968" }}>
                            IVA inc.
                          </span>
                        </div>
                      </div>

                      {/* Movil: descripcion (cortada a 3 lineas) y boton en la
                          misma fila; antes el boton ocupaba una fila propia en
                          cada plato. Desde sm vuelve el apilado original:
                          descripcion arriba y estrellas + boton abajo. */}
                      <div className="flex flex-grow items-end gap-3 sm:flex-col sm:items-stretch sm:gap-0">
                      <p className="flex-1 text-base leading-snug line-clamp-3 sm:flex-none sm:text-lg sm:leading-relaxed sm:line-clamp-none sm:mb-8" style={{ color: "#5C3A2E" }}>
                        {item.desc}
                      </p>

                      <div className="shrink-0 mt-auto flex justify-end md:justify-between items-center">
                        {/* Mini stars */}
                        {/* Decorativas: no son una valoracion real. En movil
                            solo suman altura y ruido. */}
                        <div className="hidden md:flex gap-0.5" style={{ color: "#E8A557" }}>
                          {Array.from({ length: 5 }).map((_, s) => <StarIcon key={s} />)}
                        </div>

                        <button
                          onClick={() => handleAddToCart(item)}
                          aria-label={`Agregar ${item.name} al carrito`}
                          className={`cursor-pointer flex items-center justify-center w-11 h-11 border transition-all duration-300 focus:outline-none focus-visible:ring-2`}
                          style={isAdded
                            ? { backgroundColor: "#6B1F1F", borderColor: "#6B1F1F", color: "#F5F0E8", transform: "scale(1.1)", borderRadius: "4px" }
                            : { borderColor: "rgba(107,31,31,0.25)", color: "#8B7968", backgroundColor: "transparent", borderRadius: "4px" }
                          }
                          onMouseEnter={e => { if (!isAdded) { e.currentTarget.style.borderColor = "#6B1F1F"; e.currentTarget.style.color = "#F5F0E8"; e.currentTarget.style.backgroundColor = "#6B1F1F" } }}
                          onMouseLeave={e => { if (!isAdded) { e.currentTarget.style.borderColor = "rgba(107,31,31,0.25)"; e.currentTarget.style.color = "#8B7968"; e.currentTarget.style.backgroundColor = "transparent" } }}
                        >
                          {isAdded ? <Check size={20} strokeWidth={2.5} /> : <ClipboardPen size={20} strokeWidth={1.8} />}
                        </button>
                      </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* NOTA INFERIOR */}
          <div className="mt-8 md:mt-12 flex items-center justify-center gap-3 px-4">
            <span className="block w-6 h-px" style={{ backgroundColor: "rgba(232,165,87,0.4)" }} />
            <p className="text-center text-xs uppercase tracking-[0.2em] md:tracking-[0.6em] leading-relaxed font-light" style={{ color: "#8B7968" }}>
              {t("menu.note")} · {currentRestaurant.subtitle}
            </p>
            <span className="block w-6 h-px" style={{ backgroundColor: "rgba(232,165,87,0.4)" }} />
          </div>
        </div>
      )}
      </div>
    </section>
  )
}
