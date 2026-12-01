import { useLanguage } from "@/context/LanguageContext"
import { WhatsAppIcon } from "@/components/ui/icons/WhatsAppIcon"
import { whatsappURL } from "@/lib/whatsapp"

/** El mismo mensaje con el que abre el flotante de Home. */
const WHATSAPP_MESSAGE = "¡Hola! Quiero más información sobre Leña Quiteña."

interface Props {
  visible:           boolean
  totalItems:        number
  onOpenOrder:       () => void
  onOpenReservation: () => void
}

/**
 * Barra fija inferior con las dos acciones de negocio: Reservar y Pedidos.
 *
 * Solo existe por debajo de 1280px (el CSS la oculta en desktop, donde el
 * navbar ya muestra ambas). Queda en la zona del pulgar y respeta el
 * `safe-area-inset-bottom` del iPhone.
 *
 * Oculta, ademas de salir por abajo, pasa a `visibility: hidden` (ver CSS):
 * asi sus botones no reciben foco con teclado ni los anuncia el lector de
 * pantalla mientras no se ven.
 */
export function MobileActionBar({ visible, totalItems, onOpenOrder, onOpenReservation }: Props) {
  const { t } = useLanguage()

  return (
    <div
      className="mobile-action-bar"
      data-visible={visible}
    >
      {/* Mientras la barra esta visible, WhatsApp vive aqui y el flotante se
          esconde (ver CSS): un circulo flotante encima de la barra tapaba
          contenido de cada seccion, como el boton "Llamar" de Locales. */}
      <a
        href={whatsappURL(WHATSAPP_MESSAGE)}
        target="_blank"
        rel="noopener noreferrer"
        className="mobile-action-bar__btn mobile-action-bar__btn--whatsapp"
        aria-label="Escríbenos por WhatsApp"
      >
        <WhatsAppIcon size={22} />
      </a>

      <button
        type="button"
        className="mobile-action-bar__btn mobile-action-bar__btn--outline"
        onClick={onOpenOrder}
      >
        {t("nav.cta.pedidos")}
        {totalItems > 0 && (
          <span className="mobile-action-bar__badge">
            {totalItems}
          </span>
        )}
      </button>

      <button
        type="button"
        className="mobile-action-bar__btn mobile-action-bar__btn--primary"
        onClick={onOpenReservation}
      >
        {t("hero.cta.reserve")}
      </button>
    </div>
  )
}
