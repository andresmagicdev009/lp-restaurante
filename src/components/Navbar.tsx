import { useState, useEffect, useRef, useCallback } from "react"
import { AnimatePresence } from "motion/react"
import NAV_LINKS from "../assets/constants/Navlinks"
import { LanguageDropdown }   from "./LanguageDropdown"
import { ReservationModal }   from "./ReservationModal"
import { OrderDrawer }        from "./OrderDrawer"
import { MobileDrawer }       from "./MobileDrawer"
import { MobileActionBar }    from "./MobileActionBar"
import { useLanguage }   from "@/context/LanguageContext"
import { useCart }       from "@/context/CartContext"
import { useRestaurant } from "@/context/RestaurantContext"
import { logoNoBg } from "@/assets/logo"

const Navbar = () => {
  const [scrolled,   setScrolled]   = useState(false)
  const [hidden,     setHidden]     = useState(false)
  const [menuOpen,   setMenuOpen]   = useState(false)
  /* El drawer sigue montado mientras anima la salida: `menuOpen` pasa a false
     al cerrar y `drawerMounted` cuando termina la transicion. */
  const [drawerMounted, setDrawerMounted] = useState(false)
  const [activeHref, setActiveHref] = useState("")
  const [pastHero,   setPastHero]   = useState(false)
  const hamburgerRef = useRef<HTMLButtonElement>(null)

  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false)
  const [isOrderDrawerOpen,      setIsOrderDrawerOpen]      = useState(false)

  const { t } = useLanguage()
  const { totalItems } = useCart()
  const { selectedRestaurant, selectRestaurant } = useRestaurant()

  /* Open reservation modal from ChatBot */
  useEffect(() => {
    const handler = () => setIsReservationModalOpen(true)
    window.addEventListener("open-reservation-modal", handler)
    return () => window.removeEventListener("open-reservation-modal", handler)
  }, [])

  /* Scroll: shrink + hide/show */
  useEffect(() => {
    let lastY = window.scrollY
    const desktop = window.matchMedia("(min-width: 1280px)")
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 60)
      /* Auto-ocultar solo en desktop (xl). Por debajo, la barra mide ~60px y
         la hamburguesa es la unica entrada al menu: si se escondiera al bajar,
         abrir el menu exigiria subir antes. */
      setHidden(desktop.matches && y > 300 && y > lastY)
      /* La barra de acciones movil entra cuando el hero (y sus botones) ya
         casi no se ve: antes duplicaria las mismas acciones en pantalla. */
      setPastHero(y > window.innerHeight * 0.75)
      lastY = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  /* Active section detection */
  useEffect(() => {
    const onScroll = () => {
      for (const link of [...NAV_LINKS].reverse()) {
        const el = document.querySelector(link.href)
        if (!el) continue
        if (el.getBoundingClientRect().top <= 100) {
          setActiveHref(link.href)
          return
        }
      }
      setActiveHref("")
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  /* Visible solo fuera del hero y sin ninguna capa abierta encima. */
  const actionBarVisible = pastHero && !menuOpen && !isReservationModalOpen && !isOrderDrawerOpen

  /* El flotante de WhatsApp lee este atributo para subirse por encima de la
     barra. Va en <html> porque el flotante vive fuera del Navbar. */
  useEffect(() => {
    document.documentElement.dataset.actionBar = actionBarVisible ? "on" : "off"
  }, [actionBarVisible])

  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const handleDrawerExited = useCallback(() => setDrawerMounted(false), [])
  const toggleMenu = () => {
    if (!menuOpen) setDrawerMounted(true)
    setMenuOpen(!menuOpen)
  }

  const scrollToMenu = () => {
    const section = document.getElementById("menu")
    if (section) {
      const top = section.getBoundingClientRect().top + window.scrollY - 72
      window.scrollTo({ top, behavior: "smooth" })
    }
  }

  const openOrderDrawer = () => {
    if (totalItems === 0) { scrollToMenu(); return }
    setIsOrderDrawerOpen(true)
  }

  return (
    <>
      {/* Header */}
      <header className={`navbar-header${scrolled ? " navbar-header--scrolled" : ""}${hidden ? " navbar-header--hidden" : ""}`}>
        <div className="navbar-inner flex w-full items-center justify-between">

          {/* Espaciador izquierdo: mantiene los links centrados en desktop.
              Por debajo de xl aloja la marca compacta, que vuelve al inicio
              (ver .navbar-brand: solo aparece con la barra ya oscurecida). */}
          <div className="flex flex-1 items-center justify-start">
            <a href="#hero" className="navbar-brand" aria-label={t("brand.name")}>
              <img src={logoNoBg} alt="" />
            </a>
          </div>

          {/* Desktop nav links */}
          <ul className="navbar-links flex items-center gap-6">
            {NAV_LINKS.map((link) => {
              /* Los dos enlaces de local comparten `href`, asi que solo se
                 marca activo el del restaurante elegido. */
              const isActive = activeHref === link.href
                && (!link.restaurant || link.restaurant === selectedRestaurant)

              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={() => link.restaurant && selectRestaurant(link.restaurant)}
                    className={`navbar-link${link.restaurant ? " navbar-link--local" : ""}${isActive ? " navbar-link--active" : ""}`}
                  >
                    {t(link.labelKey)}
                  </a>
                </li>
              )
            })}
          </ul>

          {/* Desktop controls */}
          <div className="flex flex-1 items-center justify-end gap-4">
            <div className="navbar-controls flex items-center gap-4">
              <button
                type="button"
                onClick={openOrderDrawer}
                className="navbar-cta relative flex items-center gap-2"
                aria-label="Ver carrito"
              >
                <span>
                  Pedidos
                </span>
                <span className="w-px h-3.5 bg-white/20" />
                <span className="relative flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="8" cy="21" r="1"/>
                    <circle cx="19" cy="21" r="1"/>
                    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                  </svg>
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center px-1 text-3xs font-bold bg-[#7C0F19] text-white rounded-none">
                      {totalItems}
                    </span>
                  )}
                </span>
              </button>

              <button
                type="button"
                className="navbar-cta navbar-cta--reservas"
                onClick={() => setIsReservationModalOpen(true)}
              >
                {t("nav.cta.reservas")}
              </button>

              <LanguageDropdown />
            </div>

            {/* Hamburger */}
            <button
              ref={hamburgerRef}
              className="navbar-hamburger"
              onClick={toggleMenu}
              aria-label={menuOpen ? t("nav.mobile.close") : t("nav.mobile.open")}
              aria-expanded={menuOpen}
              aria-controls="mobile-drawer"
            >
              {/* SVG inline, no <img>: el archivo traia stroke="#000000" fijo y
                  cargado como imagen el CSS no puede recolorearlo, asi que
                  sobre el hero oscuro desaparecia. Con currentColor hereda el
                  mismo crema que la X de cerrar. */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                width={25}
                height={25}
                aria-hidden="true"
                style={{
                  color:      "#F5EDD8",
                  transition: "opacity 0.25s, transform 0.25s",
                  opacity:    menuOpen ? 0 : 1,
                  transform:  menuOpen ? "rotate(90deg) scale(0.7)" : "rotate(0deg) scale(1)",
                  position:   "absolute",
                }}
              >
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                width={25}
                height={25}
                aria-hidden="true"
                style={{
                  color:      "#F5EDD8",
                  transition: "opacity 0.25s, transform 0.25s",
                  opacity:    menuOpen ? 1 : 0,
                  transform:  menuOpen ? "rotate(0deg) scale(1)" : "rotate(-90deg) scale(0.7)",
                  position:   "absolute",
                }}
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Drawer movil. Sin AnimatePresence: ya no hay animacion de salida que
          esperar, asi que se monta y se desmonta directo. */}
      {drawerMounted && (
        <MobileDrawer
          open={menuOpen}
          onExited={handleDrawerExited}
          totalItems={totalItems}
          activeHref={activeHref}
          onClose={closeMenu}
          onOpenOrder={openOrderDrawer}
          onOpenReservation={() => setIsReservationModalOpen(true)}
          returnFocusRef={hamburgerRef}
        />
      )}

      {/* Barra de acciones movil (<1280px). En movil el navbar solo muestra
          la hamburguesa y ademas se esconde al bajar: sin esta barra, reservar
          exigia subir, abrir el menu y tocar otra vez. */}
      <MobileActionBar
        visible={actionBarVisible}
        totalItems={totalItems}
        onOpenOrder={openOrderDrawer}
        onOpenReservation={() => setIsReservationModalOpen(true)}
      />

      {/* Order drawer with AnimatePresence */}
      <AnimatePresence>
        {isOrderDrawerOpen && (
          <OrderDrawer
            isOpen={isOrderDrawerOpen}
            onClose={() => setIsOrderDrawerOpen(false)}
            onScrollToMenu={scrollToMenu}
          />
        )}
      </AnimatePresence>

      {/* Reservation modal */}
      <ReservationModal
        isOpen={isReservationModalOpen}
        onClose={() => setIsReservationModalOpen(false)}
      />
    </>
  )
}

export default Navbar
