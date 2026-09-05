import NAV_LINKS from "../assets/constants/Navlinks"
import { useLanguage }   from "@/context/LanguageContext"
import { useRestaurant } from "@/context/RestaurantContext"
import { palette } from "@/lib/palette"

interface Props {
  activeHref:       string
  onClose:          () => void
  onOpenOrder:      () => void
  onOpenReservation: () => void
}

export function MobileDrawer({ activeHref, onClose, onOpenOrder, onOpenReservation }: Props) {
  const { t } = useLanguage()
  const { selectedRestaurant, selectRestaurant } = useRestaurant()

  return (
    <>
      {/* Backdrop.
          Sin backdrop-filter a proposito: desenfocar el viewport entero obliga
          al compositor a recalcular el blur en cada frame y detras sigue
          corriendo el video del hero. Un velo plano no cuesta nada. */}
      <div
        className="fixed inset-0 z-40"
        style={{ backgroundColor: "rgba(0,0,0,0.62)" }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel. Sin animacion: se monta ya colocado contra el borde derecho y
          se desmonta al cerrar. */}
      <nav
        id="mobile-drawer"
        className="mobile-drawer mobile-drawer--open"
        aria-label="Menú móvil"
      >
        {/* Top accent bar */}
        <div
          className="h-[2px] shrink-0 mb-6"
          style={{ background: `linear-gradient(90deg, ${palette.vino}, ${palette.dorado}, ${palette.vino})` }}
        />

        <ul className="mobile-links">
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href
              && (!link.restaurant || link.restaurant === selectedRestaurant)

            return (
              <li key={link.id} className="mobile-link-item">
                <a
                  href={link.href}
                  onClick={() => {
                    if (link.restaurant) selectRestaurant(link.restaurant)
                    onClose()
                  }}
                  className={`mobile-link${link.restaurant ? " mobile-link--local" : ""}${isActive ? " mobile-link--active" : ""}`}
                >
                  <span className="mobile-link-bullet" aria-hidden="true" />
                  {t(link.labelKey)}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="mobile-cta-group">
          <button
            type="button"
            onClick={() => { onClose(); onOpenOrder() }}
            className="mobile-cta mobile-cta--pedidos"
          >
            {t("nav.cta.pedidos")}
          </button>
          <button
            type="button"
            onClick={() => { onClose(); onOpenReservation() }}
            className="mobile-cta mobile-cta--reservas"
          >
            {t("nav.cta.reservas")}
          </button>
        </div>

        <p className="mobile-tagline">{t("nav.tagline")}</p>
      </nav>
    </>
  )
}
