import { motion } from "motion/react"
import type { RestaurantKey } from "@/types/restaurant"
import { RESTAURANT_LABELS } from "@/data/gallery.data"
import { palette } from "@/lib/palette"

interface Props {
  active:    RestaurantKey
  onChange:  (key: RestaurantKey) => void
  variant?:  "animated" | "plain"
  /** `dark` para secciones de fondo oscuro: invierte texto y subrayado. */
  tone?:     "light" | "dark"
  gap?:      string
  className?: string
}

const KEYS: RestaurantKey[] = ["san-marcos", "la-ronda"]

export function RestaurantTabs({
  active,
  onChange,
  variant   = "animated",
  tone      = "light",
  gap       = "gap-16",
  className = "",
}: Props) {
  if (variant === "plain") {
    return (
      <div className={`flex ${gap} ${className}`}>
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`cursor-pointer whitespace-nowrap text-sm md:text-base uppercase tracking-[0.2em] md:tracking-[0.4em] transition-all duration-200 pb-3 border-b-2 font-cinzel font-cinzel-medium ${
              tone === "dark"
                ? active === key
                  ? "border-dorado text-crema"
                  : "border-transparent text-crema/40 hover:text-crema/70 hover:border-dorado/40"
                : active === key
                  ? "border-vino text-chocolate"
                  : "border-transparent text-chocolate/40 hover:text-chocolate/70 hover:border-dorado/40"
            }`}
          >
            {RESTAURANT_LABELS[key]}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className={`flex ${gap} ${className}`}>
      {KEYS.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className="cursor-pointer flex flex-col items-center gap-2.5 transition-all duration-300"
        >
          <span
            className="font-cinzel font-cinzel-medium whitespace-nowrap text-xs md:text-sm uppercase tracking-[0.25em] md:tracking-[0.5em] transition-colors duration-300"
            style={{ color: active === key ? palette.vino : `${palette.cafe}55` }}
          >
            {RESTAURANT_LABELS[key]}
          </span>
          <motion.div
            className="h-0.5"
            style={{ backgroundColor: palette.vino }}
            animate={{ width: active === key ? "100%" : "0%" }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
          />
        </button>
      ))}
    </div>
  )
}
