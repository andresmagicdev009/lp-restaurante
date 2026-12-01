import { motion } from "motion/react"
import type { ReactNode } from "react"
import type { MotionStyle } from "motion/react"
import { canAnimateReveal } from "@/lib/reveal"

interface Props {
  children:   ReactNode
  className?: string
  style?:     MotionStyle
  delay?:     number
  y?:         number
  threshold?: number
}

export function AnimatedReveal({
  children,
  className,
  style,
  delay     = 0,
  y         = 28,
  threshold = 0.12,
}: Props) {
  return (
    <motion.div
      className={className}
      style={style}
      /* `false` = montar ya en el estado final (ver lib/reveal). */
      initial={canAnimateReveal ? { opacity: 0, y } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: threshold }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
