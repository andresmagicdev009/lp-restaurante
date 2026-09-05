import { useState, useEffect, useRef, useCallback } from "react"
import { useLanguage }  from "@/context/LanguageContext"
import { useRestaurant } from "@/context/RestaurantContext"
import { useReveal }    from "@/hooks/useReveal"
import { useScroll, useTransform, motion } from "motion/react"
import { SLIDE_CONFIGS, RESTAURANT_SLIDE_INDEX } from "@/data/historia.data"

const LocationIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
  </svg>
)

const DEFAULT_DURATION = 5000

export default function Historia() {
  const { t } = useLanguage()
  const { selectedRestaurant }  = useRestaurant()
  const { ref: revealRef, inView: observerInView } = useReveal<HTMLElement>({ threshold: 0.08 })

  const { scrollYProgress } = useScroll({
    target: revealRef,
    offset: ["start end", "end start"],
  })
  const imgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"])

  const inView = observerInView || selectedRestaurant !== null
  const [current, setCurrent]   = useState(0)
  const timerRef                = useRef<ReturnType<typeof setTimeout> | null>(null)

  const slides = SLIDE_CONFIGS.map((config) => ({
    kind:      config.kind,
    badge:     t(`${config.i18nPrefix}.badge`),
    title:     t(`${config.i18nPrefix}.title`),
    titleEm:   t(`${config.i18nPrefix}.title_em`),
    image:     config.image,
    duration:  config.duration,
    paragraphs: Array.from(
      { length: config.paragraphs },
      (_, i) => t(`${config.i18nPrefix}.p${i + 1}`),
    ),
    quote:     config.hasQuote  ? t(`${config.i18nPrefix}.quote`)    : "",
    rating:    config.hasAddress ? t(`${config.i18nPrefix}.rating`)  : "",
    address:   config.hasAddress ? t(`${config.i18nPrefix}.address`) : "",
    horario:   config.hasAddress ? t(`${config.i18nPrefix}.schedule`): "",
    telefono:  config.hasAddress ? t(`${config.i18nPrefix}.phone`)   : "",
  }))

  /* Una vez que el visitante toma el control, el carrusel deja de moverse solo:
     los capitulos del relato son largos y el autoplay se los robaba. */
  const [userTook, setUserTook] = useState(false)

  const goTo = useCallback((idx: number) => {
    setUserTook(true)
    setCurrent(idx)
  }, [])

  const move = useCallback((dir: number) => {
    setUserTook(true)
    setCurrent((c) => (c + dir + slides.length) % slides.length)
  }, [])

  /* ── Sincronizar con restaurante seleccionado desde el Hero ── */
  useEffect(() => {
    if (selectedRestaurant !== null) {
      const idx = RESTAURANT_SLIDE_INDEX[selectedRestaurant]
      if (idx !== undefined) setCurrent(idx)
    }
  }, [selectedRestaurant])

  /* ── Autoplay: se detiene si el usuario seleccionó un restaurante ── */
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    // Si hay restaurante seleccionado o el usuario navegó, no rotar automáticamente
    if (selectedRestaurant !== null || userTook) return
    // Cada slide dura según su cantidad de texto, no un valor fijo.
    timerRef.current = setTimeout(() => {
      setCurrent((c) => (c + 1) % slides.length)
    }, slides[current]?.duration ?? DEFAULT_DURATION)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [current, selectedRestaurant, userTook])

  const slide = slides[current]

  return (
    <section
      ref={revealRef}
      id="historia"
      className={`historia-section reveal ${inView ? "reveal--visible" : ""}`}
    >

      {/* Card split */}
      <div className="historia-card-split">

        {/* Panel imagen — todas las imágenes apiladas con cross-fade */}
        <div className="historia-img-panel" style={{ overflow: "hidden" }}>
          <motion.div style={{ y: imgY }} className="absolute inset-0">
            {slides.map((s, i) => (
              <div
                key={i}
                className={`historia-img-bg${i === current ? " historia-img-bg--active" : ""}`}
                style={{ backgroundImage: `url(${s.image})` }}
              />
            ))}
          </motion.div>
          <div className="historia-img-overlay" />
          <div className="historia-img-content">
            <span className="historia-img-label">{slide.titleEm}</span>
            <div className="historia-img-dots">
              {slides.map((_, i) => (
                <span
                  key={i}
                  className={`historia-img-dot${i === current ? " historia-img-dot--active" : ""}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Panel contenido — todos los slides apilados, cross-fade */}
        <article className="historia-content-panel">
          <div className="historia-slides-wrapper">
            {slides.map((s, i) => (
              <div
                key={i}
                className={`historia-slide historia-slide--${s.kind}${i === current ? " historia-slide--active" : ""}`}
              >
                <span className="historia-card-badge">{s.badge}</span>
                <h3>
                  {s.title} <em>{s.titleEm}</em>
                </h3>
                {s.paragraphs.map((p, j) => <p key={j}>{p}</p>)}

                {s.quote && <blockquote className="historia-quote">{s.quote}</blockquote>}

                {s.rating && (
                  <p>
                    {t("historia.rating.copy", { rating: s.rating, local: s.titleEm })}
                  </p>
                )}

                {s.address && (
                  <div className="address-block">
                    <div className="address-icon"><LocationIcon /></div>
                    <div>
                      <p>{s.address}</p>
                      <p className="horario"><strong>{t("historia.label.schedule")}</strong>{s.horario}</p>
                      {s.telefono && (
                        <p className="horario"><strong>{t("historia.label.phone")}</strong>{s.telefono}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Dots con progreso + flechas */}
          <div className="historia-bottom-row">
            <div className="historia-dots">
              {slides.map((_, i) => (
                <button
                  key={i}
                  className={`historia-dot-bar${i === current ? " historia-dot-bar--active" : ""}`}
                  onClick={() => goTo(i)}
                  aria-label={`Ir a ${slides[i].titleEm}`}
                />
              ))}
            </div>

            <div className="historia-arrows">
              <button className="historia-arrow" onClick={() => move(-1)} aria-label={t("historia.aria.prev")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button className="historia-arrow" onClick={() => move(1)} aria-label={t("historia.aria.next")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}