import { useEffect, useRef, useState } from "react"
import { useLanguage } from "@/context/LanguageContext"
import { useReveal }   from "@/hooks/useReveal"
import { motion, useScroll, useTransform } from "motion/react"
import { SectionHeader }  from "@/components/ui/SectionHeader"
import { AnimatedCard }   from "@/components/ui/AnimatedCard"
import { canAnimateReveal } from "@/lib/reveal"
import { useParallaxEnabled } from "@/hooks/useParallaxEnabled"

interface Testimonio {
  text:   string
  autor:  string
  local:  string
  source: string
}

/**
 * Texto de la resena. En movil se corta a 6 lineas con "Leer mas"; el boton
 * solo aparece si de verdad hay texto oculto (se mide scrollHeight frente a
 * clientHeight), asi que una resena corta no muestra un enlace inutil.
 * Desde md el texto va completo y el boton no existe.
 */
function ReviewText({ text, moreLabel, lessLabel }: { text: string; moreLabel: string; lessLabel: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [expanded,  setExpanded]  = useState(false)
  const [clampable, setClampable] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      if (expanded) return
      setClampable(el.scrollHeight > el.clientHeight + 1)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [text, expanded])

  return (
    <div className="flex-1 mb-6 md:mb-10">
      <p
        ref={ref}
        className={`text-lg md:text-xl lg:text-2xl xl:text-3xl leading-relaxed md:line-clamp-none ${expanded ? "" : "line-clamp-6"}`}
        style={{ color: "#5C3A2E", opacity: 0.88 }}
      >
        {text}
      </p>
      {(clampable || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="md:hidden mt-2 -mb-2 py-2 text-xs uppercase tracking-[0.2em] font-cinzel underline underline-offset-4 cursor-pointer"
          style={{ color: "#BA7517" }}
        >
          {expanded ? lessLabel : moreLabel}
        </button>
      )}
    </div>
  )
}

export default function Resenas() {
  const { t }           = useLanguage()
  const { ref, inView } = useReveal<HTMLElement>({ threshold: 0.08 })
  const innerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: innerRef, offset: ["start end", "end start"] })
  const headerY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"])
  const cardsY  = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"])
  const parallax = useParallaxEnabled()

  const TESTIMONIOS: Testimonio[] = [
    { text: t("resenas.item1.text"), autor: t("resenas.item1.author"), local: t("resenas.item1.place"), source: "Google" },
    { text: t("resenas.item2.text"), autor: t("resenas.item2.author"), local: t("resenas.item2.place"), source: "Google" },
    { text: t("resenas.item3.text"), autor: t("resenas.item3.author"), local: t("resenas.item3.place"), source: "Google" },
  ]

  return (
    <section
      ref={ref}
      id="resenas"
      className={`pt-14 pb-16 md:pt-16 md:pb-24 reveal ${inView ? "reveal--visible" : ""}`}
      style={{ background: "transparent" }}
      aria-label={t("resenas.aria.carousel")}
    >
      <div ref={innerRef} className="w-full px-6 lg:px-16 xl:px-24">

        {/* HEADER */}
        <motion.div
          className="mb-10 md:mb-20"
          style={parallax ? { y: headerY } : undefined}
          initial={canAnimateReveal ? { opacity: 0, y: 28 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <SectionHeader
            badge={t("resenas.badge")}
            title={t("resenas.title")}
            font="playfair"
            align="left"
            ornament={false}
            badgeColor="#BA7517"
            titleColor="#3D1F1F"
          />

        </motion.div>

        {/* DIVISOR */}
        <div className="w-full h-px mb-8 md:mb-16" style={{ backgroundColor: "rgba(61,31,31,0.15)" }} />

        {/* CARDS */}
        {/* Tres columnas desde lg: a md (768) cada tarjeta quedaba de ~220px con
            texto 2xl, demasiado estrecha para leer una resena. */}
        <motion.div style={parallax ? { y: cardsY } : undefined} className="grid grid-cols-1 lg:grid-cols-3 gap-5 md:gap-8">
          {TESTIMONIOS.map((item, i) => (
            <AnimatedCard
              key={i}
              as="article"
              className="relative flex flex-col justify-between p-6 md:p-12 cursor-default group min-h-fit md:min-h-105"
              style={{
                backgroundColor: "rgba(61,31,31,0.04)",
                border: "1px solid rgba(186,117,23,0.3)",
                boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
              }}
              delay={i * 0.12}
            >
              {/* Source badge — top right, estilo moodboard.
                  Mobile-first: en el flujo, alineado a la derecha sobre el
                  texto. En absoluto se montaba encima de la primera linea de
                  la resena, porque en movil el padding (p-6) no le deja hueco.
                  Desde md el padding es p-12 y ya cabe en la esquina. */}
              <div className="flex items-center justify-end gap-1.5 mb-3 md:mb-0 md:absolute md:top-6 md:right-6">
                <span className="text-2xs uppercase tracking-[0.2em]" style={{ color: "rgba(61,31,31,0.45)" }}>
                  {item.source}
                </span>
              </div>

              {/* Texto reseña */}
              <ReviewText
                text={item.text}
                moreLabel={t("resenas.read_more")}
                lessLabel={t("resenas.read_less")}
              />

              {/* Footer */}
              <div
                className="flex items-center justify-between pt-6"
                style={{ borderTop: "1px solid rgba(61,31,31,0.12)" }}
              >
                <div>
                  <p className="text-lg font-semibold tracking-wide" style={{ color: "#3D1F1F" }}>
                    {item.autor}
                  </p>
                  <p
                    className="text-sm mt-1.5 uppercase tracking-[0.2em] md:tracking-[0.35em]"
                    style={{ color: "#BA7517" }}
                  >
                    {item.local}
                  </p>
                </div>

                {/* Número decorativo */}
                <span
                  className="text-5xl font-sans font-bold leading-none select-none"
                  style={{ color: "rgba(61,31,31,0.06)" }}
                >
                  0{i + 1}
                </span>
              </div>
            </AnimatedCard>
          ))}
        </motion.div>

      </div>
    </section>
  )
}
