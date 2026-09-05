import { BotMessageSquare } from "lucide-react"
import type { ReactNode } from "react"
import { FloatButton } from "./FloatButton"
import type { FloatButtonProps } from "./FloatButton"

/**
 * Flotante del chatbot. Aporta el icono y deja pasar por `children` el globo
 * promocional, que se apila encima del circulo dentro del mismo contenedor
 * fijo — por eso el tooltip acompaña al boton en cualquier esquina.
 */
interface Props extends Omit<FloatButtonProps, "icon" | "label"> {
  label?:   string
  /** Globo o tooltip que se dibuja sobre el boton. */
  tooltip?: ReactNode
}

export function FloatButtonChat({
  label = "Abrir chat",
  tooltip,
  ...rest
}: Props) {
  return (
    <FloatButton icon={<BotMessageSquare />} label={label} {...rest}>
      {tooltip}
    </FloatButton>
  )
}

export default FloatButtonChat
