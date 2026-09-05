import { useEffect } from "react"
import type { RefObject } from "react"
import gsap from "gsap"
import ScrollTrigger from "gsap/ScrollTrigger"
import type { ColParallaxConfig } from "@/types/animation"

gsap.registerPlugin(ScrollTrigger)

export function useGSAPParallax(
  containerRef: RefObject<HTMLElement | null>,
  columns:      ColParallaxConfig[],
  enabled       = true
) {
  useEffect(() => {
    if (!containerRef.current || !enabled || columns.length === 0) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start:   "top bottom",
          end:     "bottom top",
          scrub:   true,
        },
      })
      columns.forEach(({ selector, fromY, toY }) => {
        tl.fromTo(selector, { y: fromY }, { y: toY }, 0)
      })
    }, containerRef)

    return () => ctx.revert()
  }, [containerRef, columns, enabled])
}
