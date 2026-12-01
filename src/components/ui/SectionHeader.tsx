import type { ReactNode } from "react"
import { OrnamentDivider } from "./OrnamentDivider"
import { palette } from "@/lib/palette"

interface Props {
  badge:       string
  title:       string | ReactNode
  titleEm?:    string
  font?:       "cinzel" | "playfair"
  align?:      "left" | "center"
  ornament?:   boolean
  badgeColor?: string
  titleColor?: string
  /** Color de la palabra destacada. Sobre fondo oscuro el vino no se lee. */
  titleEmColor?:      string
  /** Color de las lineas del ornamento. */
  ornamentLineColor?: string
  /** Clases extra para el eyebrow: sirven para subir su escala o su peso. */
  badgeClassName?: string
  /** Clases extra para el titulo. Se aplican despues del preset de `font`,
   *  asi que ganan a su tamaño y peso por defecto. */
  titleClassName?: string
  className?:  string
}

export function SectionHeader({
  badge,
  title,
  titleEm,
  font       = "playfair",
  align      = "center",
  ornament   = true,
  badgeColor = palette.dorado,
  titleColor = palette.cafeClaro,
  titleEmColor      = palette.vino,
  ornamentLineColor = palette.vinoDark,
  badgeClassName    = "",
  titleClassName    = "",
  className  = "",
}: Props) {
  const isCenter = align === "center"

  const titleClass = font === "cinzel"
    ? "text-3xl md:text-5xl font-cinzel font-cinzel-semibold tracking-[0.12em] uppercase leading-none mb-4"
    : "text-4xl md:text-5xl font-playfair font-bold tracking-tight leading-tight"

  return (
    <div className={className}>
      {/* Badge row */}
      <div className={`flex items-center gap-4 mb-5 ${isCenter ? "justify-center" : ""}`}>
        <span
          className="block h-px"
          style={{ width: isCenter ? "2.5rem" : "2rem", backgroundColor: `${badgeColor}80` }}
        />
        <span
          /* Tracking fluido: con 0.6em fijo, antetitulos de dos palabras
             ("Cinco generaciones") se partian en dos lineas en movil. */
          className={`text-xs uppercase tracking-[0.3em] md:tracking-[0.6em] font-bold ${badgeClassName}`}
          style={{ color: badgeColor }}
        >
          {badge}
        </span>
        {isCenter && (
          <span className="block h-px w-10" style={{ backgroundColor: `${badgeColor}80` }} />
        )}
      </div>

      {/* Title */}
      <h2 className={`${titleClass} ${titleClassName}`} style={{ color: titleColor }}>
        {title}
        {titleEm && (
          <> <span style={{ color: titleEmColor }}>{titleEm}</span></>
        )}
      </h2>

      {/* Ornament */}
      {ornament && <OrnamentDivider className="mt-6" lineColor={ornamentLineColor} />}
    </div>
  )
}
