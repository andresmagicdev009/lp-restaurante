import { useCallback } from "react"
import type { RefObject } from "react"
import gsap from "gsap"

export function useGSAPTransition(containerRef: RefObject<HTMLElement | null>) {
  const transition = useCallback(
    (onMid: () => void) => {
      const el = containerRef.current
      if (!el) { onMid(); return }

      gsap.to(el, {
        opacity:  0,
        y:        -20,
        duration: 0.25,
        ease:     "power2.in",
        onComplete() {
          onMid()
          gsap.fromTo(
            el,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }
          )
        },
      })
    },
    [containerRef]
  )

  return { transition }
}
