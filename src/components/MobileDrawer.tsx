import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { RefObject } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import NAV_LINKS from "../assets/constants/Navlinks"
import { useLanguage }   from "@/context/LanguageContext"
import { useRestaurant } from "@/context/RestaurantContext"
import { getLenis } from "@/lib/lenis"
import { logoNoBg } from "@/assets/logo"
import { LOCALES_STATIC } from "@/data/locales.data"
import { todayHours, formatHours } from "@/lib/schedule"
import type { RestaurantKey } from "@/types/restaurant"

interface Props {
  /** Abierto o cerrando. El padre lo desmonta en `onExited`, al terminar la
   *  transicion de salida. */
  open:              boolean
  onExited:          () => void
  activeHref:        string
  totalItems:        number
  onClose:           () => void
  onOpenOrder:       () => void
  onOpenReservation: () => void
  /** Boton que abrio el menu: recibe el foco de vuelta al cerrar. */
  returnFocusRef:    RefObject<HTMLButtonElement | null>
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
/* Deben coincidir con las transiciones de .mobile-drawer en App.css: 280ms
   deslizando y 500ms de fundido con movimiento reducido. */
const EXIT_MS         = 280
const EXIT_MS_REDUCED = 500

/* Los locales tienen su propio bloque: en la lista solo van las secciones. */
const SECTION_LINKS = NAV_LINKS.filter((link) => !link.restaurant)

/* Clave de diccionario de cada local ("san-marcos" -> "san_marcos"). */
const i18nKey = (key: RestaurantKey) => key.replace("-", "_")

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Menu movil como dialogo modal.
 *
 * Estructura: cabecera (marca · idioma · cerrar) · cuerpo con scroll
 * (secciones + locales) · pie fijo con las acciones. El pie queda siempre a
 * la vista y respeta el safe-area del iPhone.
 *
 * - Portal sobre <body>, fuera de #root: #root se marca `inert` sin bloquear
 *   el menu, y el panel queda sobre cualquier flotante sin pelear z-index.
 * - Foco: entra en "cerrar", Tab/Shift+Tab ciclan dentro, Escape cierra y al
 *   cerrar vuelve a la hamburguesa.
 * - Scroll: se cancelan rueda, touchmove y teclas de scroll fuera del cuerpo
 *   del panel, y Lenis en pausa. No se toca `overflow`: el fondo no se mueve.
 * - Movimiento: entra y sale deslizando (solo transform/opacity, compositor).
 *   Con movimiento reducido no se desplaza: entra y sale con un fundido corto,
 *   que respeta la preferencia sin que el panel aparezca de golpe.
 */
export function MobileDrawer({
  open, onExited, activeHref, totalItems,
  onClose, onOpenOrder, onOpenReservation, returnFocusRef,
}: Props) {
  const { t, lang, setLang } = useLanguage()
  const { selectRestaurant } = useRestaurant()
  const panelRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  /* `shown` arranca en false aunque `open` sea true: el panel tiene que
     existir un instante en su estado de partida (fuera de pantalla) para que
     la transicion de entrada tenga desde donde animar. */
  const [shown, setShown] = useState(false)

  /* Entrada. Reflow forzado en vez de requestAnimationFrame: leer el layout
     obliga al navegador a calcular ya el estilo inicial (translateX(100%)), y
     el cambio a "open" que sigue si transiciona. rAF no sirve aqui: se pausa
     en pestanas en segundo plano y el panel quedaria fuera de pantalla. */
  useLayoutEffect(() => {
    if (!open || !panelRef.current) return
    panelRef.current.getBoundingClientRect()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- arranque de la transicion, ver arriba
    setShown(true)
  }, [open])

  /* Salida: `state` ya vale "closed" porque deriva de `open`; aqui solo se
     espera a que termine la transicion para desmontar. */
  useEffect(() => {
    if (open) return
    const timer = setTimeout(onExited, prefersReducedMotion() ? EXIT_MS_REDUCED : EXIT_MS)
    return () => clearTimeout(timer)
  }, [open, onExited])

  /* Mientras esta abierto: foco inicial, inert, bloqueo de scroll. Se deshace
     al empezar a cerrar (no al desmontar), para que la pagina responda ya
     durante la animacion de salida. */
  useEffect(() => {
    if (!open) return
    const root = document.getElementById("root")
    const lenis = getLenis()
    const returnTo = returnFocusRef.current

    /* Bloqueo de scroll SIN tocar `overflow`. Poner overflow: hidden en
       <html> quita la barra de scroll de escritorio (~15px): la pagina se
       ensanchaba y se movia al abrir, y aun reservando el hueco con
       scrollbar-gutter, Chrome recalcula las medidas en vw/cqi y el fondo
       saltaba 1-2px. En su lugar se cancelan los gestos que producen scroll
       fuera del cuerpo del panel. Funciona tambien en iOS Safari, que ignora
       overflow en <body>. Lenis se pausa porque gestiona la rueda por su
       cuenta. */
    const scrollArea = () => panelRef.current?.querySelector(".mobile-drawer__body")
    const insideScrollArea = (target: EventTarget | null) =>
      target instanceof Node && !!scrollArea()?.contains(target)

    const blockGesture = (e: Event) => {
      if (!insideScrollArea(e.target)) e.preventDefault()
    }

    const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "])
    const blockKeys = (e: KeyboardEvent) => {
      if (!SCROLL_KEYS.has(e.key) || insideScrollArea(e.target)) return
      /* Espacio sobre un boton o enlace es activarlo, no hacer scroll. */
      if (e.key === " " && e.target instanceof Element && e.target.closest("button, a")) return
      e.preventDefault()
    }

    /* passive: false es imprescindible: si no, preventDefault se ignora. */
    document.addEventListener("wheel", blockGesture, { passive: false })
    document.addEventListener("touchmove", blockGesture, { passive: false })
    document.addEventListener("keydown", blockKeys)

    root?.setAttribute("inert", "")
    lenis?.stop()
    closeRef.current?.focus()

    return () => {
      document.removeEventListener("wheel", blockGesture)
      document.removeEventListener("touchmove", blockGesture)
      document.removeEventListener("keydown", blockKeys)
      root?.removeAttribute("inert")
      lenis?.start()
      /* preventScroll: la hamburguesa esta en el header fijo; enfocarla no
         debe mover la pagina (ni cortar el salto a un ancla). */
      returnTo?.focus({ preventScroll: true })
    }
  }, [open, returnFocusRef])

  /* Escape cierra; Tab y Shift+Tab no salen del panel. */
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== "Tab" || !panelRef.current) return

      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (items.length === 0) return
      const first  = items[0]
      const last   = items[items.length - 1]
      const active = document.activeElement

      if (e.shiftKey && (active === first || !panelRef.current.contains(active))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || !panelRef.current.contains(active))) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  const state = open && shown ? "open" : "closed"

  return createPortal(
    <>
      {/* Backdrop. Sin backdrop-filter a proposito: un blur a pantalla
          completa se recalcula cada frame y detras corre el video del hero. */}
      <div
        className="mobile-drawer-backdrop"
        data-state={state}
        onClick={onClose}
        aria-hidden="true"
      />

      <nav
        ref={panelRef}
        id="mobile-drawer"
        className="mobile-drawer"
        data-state={state}
        role="dialog"
        aria-modal="true"
        aria-label={t("nav.mobile.title")}
      >
        {/* ── Cabecera ── */}
        <div className="mobile-drawer__head">
          <img src={logoNoBg} alt={t("brand.name")} className="mobile-drawer__logo" />

          <div className="mobile-drawer__lang" role="group" aria-label={t("nav.mobile.language")}>
            {(["es", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                lang={code}
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
                className="mobile-drawer__lang-btn"
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="mobile-drawer__close"
            aria-label={t("nav.mobile.close")}
          >
            <X size={22} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        {/* ── Cuerpo con scroll ── */}
        {/* data-lenis-prevent: con Lenis en pausa, Lenis cancela toda rueda de
            la pagina; este atributo le dice que deje pasar la del panel, que
            si debe poder hacer scroll en pantallas bajas. */}
        <div className="mobile-drawer__body" data-lenis-prevent>
          <ul className="mobile-links">
            {SECTION_LINKS.map((link) => {
              const isActive = activeHref === link.href
              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={onClose}
                    aria-current={isActive ? "location" : undefined}
                    className={`mobile-link${isActive ? " mobile-link--active" : ""}`}
                  >
                    {/* El rombo marca la seccion activa; en el resto ocupa su
                        hueco invisible para que los textos no bailen. */}
                    <span className="mobile-link-bullet" aria-hidden="true" />
                    {t(link.labelKey)}
                  </a>
                </li>
              )
            })}
          </ul>

          {/* Locales: lo que mas se busca al abrir el menu en movil (donde
              estan, si abren hoy). Tocar uno lo selecciona en toda la pagina
              y lleva a la seccion de mapa. */}
          <section className="mobile-locales" aria-labelledby="mobile-locales-title">
            <h2 id="mobile-locales-title" className="mobile-locales__title">
              {t("nav.mobile.locales")}
            </h2>
            <div className="mobile-locales__grid">
              {LOCALES_STATIC.map((local) => {
                const hours = todayHours(local.schedule)
                return (
                  <a
                    key={local.key}
                    href="#locales"
                    onClick={() => { selectRestaurant(local.key); onClose() }}
                    className="mobile-local-card"
                  >
                    <span className="mobile-local-card__name">{local.title}</span>
                    <span className="mobile-local-card__address">
                      {t(`locales.${i18nKey(local.key)}.address1`)}
                    </span>
                    <span className="mobile-local-card__hours">
                      {hours
                        ? <>{t("nav.mobile.today")} · <span className="tabular-nums">{formatHours(hours)}</span></>
                        : t("nav.mobile.closed_today")}
                    </span>
                  </a>
                )
              })}
            </div>
          </section>

          <p className="mobile-tagline">{t("nav.tagline")}</p>
        </div>

        {/* ── Pie fijo: acciones ── */}
        <div className="mobile-drawer__foot">
          <button
            type="button"
            onClick={() => { onClose(); onOpenOrder() }}
            className="mobile-cta mobile-cta--pedidos"
          >
            {t("nav.cta.pedidos")}
            {totalItems > 0 && <span className="mobile-cta__badge">{totalItems}</span>}
          </button>
          <button
            type="button"
            onClick={() => { onClose(); onOpenReservation() }}
            className="mobile-cta mobile-cta--reservas"
          >
            {t("hero.cta.reserve")}
          </button>
        </div>
      </nav>
    </>,
    document.body,
  )
}
