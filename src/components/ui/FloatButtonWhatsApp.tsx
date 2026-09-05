import { FloatButton } from "./FloatButton"
import type { FloatButtonProps } from "./FloatButton"
import { WhatsAppIcon } from "./icons/WhatsAppIcon"
import { whatsappURL } from "@/lib/whatsapp"

/**
 * Flotante de WhatsApp. Solo aporta lo propio del canal —glifo, verde de
 * marca y enlace a wa.me—; posicion, pastilla y animacion vienen de
 * `FloatButton`.
 */
interface Props extends Omit<FloatButtonProps, "icon" | "href" | "label"> {
  /** Mensaje con el que se abre el chat. */
  message?: string
  /** Por defecto, el texto en español. */
  label?:   string
}

export function FloatButtonWhatsApp({
  message,
  label = "Escríbenos por WhatsApp",
  className = "",
  ...rest
}: Props) {
  return (
    <FloatButton
      icon={<WhatsAppIcon />}
      label={label}
      href={whatsappURL(message)}
      className={`float-btn--whatsapp ${className}`}
      {...rest}
    />
  )
}

export default FloatButtonWhatsApp
