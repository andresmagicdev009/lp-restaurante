import type { CSSProperties, ReactNode } from "react"
import { motion, AnimatePresence } from "motion/react"
import Button from "@/components/Button"

/**
 * Boton flotante base.
 *
 * No define colores ni iconos: resuelve lo que TODOS los flotantes comparten
 * —esquina fija, apilado, pastilla de texto, badge, pulso y animacion de
 * entrada— y delega el circulo en `<Button shape="circle">`, que ya tiene los
 * estilos del sistema.
 *
 * Los botones concretos (WhatsApp, chat, …) se construyen encima pasando
 * props, no copiando este archivo.
 */

export type FloatButtonPosition =
  | "bottom-right"
  | "bottom-left"
  | "top-right"
  | "top-left"

export interface FloatButtonProps {
  /** Icono del circulo. Cualquier nodo: lucide, SVG propio, emoji. */
  icon:        ReactNode
  /** Texto de la pastilla y, siempre, `aria-label` del boton. */
  label:       string
  /** Cuando se ve la pastilla. */
  labelMode?:  "hover" | "always" | "none"
  position?:   FloatButtonPosition
  /** Separacion al borde de la pantalla, en px. Por defecto la del CSS:
   *  24px en desktop, 16px en movil. */
  offset?:     number
  /** Posicion en la pila de flotantes: 0 el de mas abajo, 1 el siguiente… */
  stack?:      number
  /** Diametro del circulo en px. */
  size?:       number
  /** Lado del icono en px. Por defecto, 42% del diametro. */
  iconSize?:   number
  variant?:    "primary" | "outline" | "ghost"
  /** Contador o punto en la esquina del circulo. */
  badge?:      number | string
  /** Anillo que late, para llamar la atencion. */
  pulse?:      boolean
  /** Montaje / desmontaje animado. */
  visible?:    boolean
  href?:       string
  onClick?:    () => void
  /** Contenido extra encima del boton (tooltips, globos promocionales). */
  children?:   ReactNode
  className?:  string
  style?:      CSSProperties
}

export function FloatButton({
  icon,
  label,
  labelMode = "hover",
  position  = "bottom-right",
  offset,
  stack     = 0,
  size      = 56,
  iconSize,
  variant   = "primary",
  badge,
  pulse     = false,
  visible   = true,
  href,
  onClick,
  children,
  className = "",
  style,
}: FloatButtonProps) {
  const classes = [
    "float-btn",
    `float-btn--${position}`,
    labelMode === "always" ? "float-btn--label-always" : "",
    labelMode === "none"   ? "float-btn--label-none"   : "",
    className,
  ].filter(Boolean).join(" ")

  /* El apilado y el margen viven en variables CSS: asi el media query de
     movil puede reducirlos sin que el componente sepa del breakpoint.
     `--fb-inset` solo se inyecta si lo piden: un estilo inline le ganaria al
     media query y el boton quedaria igual de separado en pantalla chica. */
  const vars = {
    "--fb-stack": stack,
    ...(offset != null ? { "--fb-inset": `${offset}px` } : {}),
  } as CSSProperties

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className={classes}
          style={{ ...vars, ...style }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          {children}

          <div className="float-btn__row">
            {labelMode !== "none" && (
              <span className="float-btn__label">{label}</span>
            )}

            <div className="float-btn__slot">
              {pulse && <span className="float-btn__pulse" aria-hidden="true" />}

              <Button
                shape="circle"
                variant={variant}
                size={size}
                iconSize={iconSize ?? Math.round(size * 0.42)}
                leftIcon={icon}
                aria-label={label}
                {...(href
                  ? { href, target: "_blank", rel: "noopener noreferrer" }
                  : { onClick })}
              />

              {badge != null && badge !== 0 && (
                <span className="float-btn__badge">{badge}</span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default FloatButton
