import type { Variants } from "motion/react"

export const fadeUp: Variants = {
  hidden:  { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0,  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}

export const fadeIn: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
  exit:    { opacity: 0, transition: { duration: 0.2 } },
}

export const scaleIn: Variants = {
  hidden:  { scale: 0.95, opacity: 0 },
  visible: { scale: 1,    opacity: 1, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit:    { scale: 0.95, opacity: 0, transition: { duration: 0.2 } },
}

export const slideInRight: Variants = {
  hidden:  { x: "100%" },
  visible: { x: 0,      transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } },
  exit:    { x: "100%", transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } },
}

export const staggerChildren: Variants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.12 } },
}

export const cardHover = {
  rest:  { y: 0,  boxShadow: "0 4px 16px rgba(0,0,0,0.08)" },
  hover: { y: -4, boxShadow: "0 12px 40px rgba(0,0,0,0.12)" },
} as const
