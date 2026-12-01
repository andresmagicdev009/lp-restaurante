import { motion } from "motion/react"
import type { ReactNode, CSSProperties } from "react"
import { canAnimateReveal } from "@/lib/reveal"

interface Props {
  children:     ReactNode
  as?:          "div" | "article" | "li"
  className?:   string
  style?:       CSSProperties
  delay?:       number
  hoverY?:      number
  hoverShadow?: string
}

export function AnimatedCard({
  children,
  as         = "div",
  className  = "",
  style,
  delay      = 0,
  hoverY     = -4,
  hoverShadow = "0 12px 40px rgba(0,0,0,0.12)",
}: Props) {
  const MotionTag = motion[as] as typeof motion.div

  return (
    <MotionTag
      className={className}
      style={style}
      /* `false` = montar ya en el estado final (ver lib/reveal). */
      initial={canAnimateReveal ? { opacity: 0, y: 32 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5%" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: hoverY, boxShadow: hoverShadow }}
    >
      {children}
    </MotionTag>
  )
}
