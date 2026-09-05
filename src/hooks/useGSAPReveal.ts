import { useEffect } from "react"
import type { RefObject } from "react"
import gsap from "gsap"
import ScrollTrigger from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

interface RevealOptions {
  stagger?:  number
  y?:        number
  duration?: number
  start?:    string
}

export function useGSAPReveal(
  containerRef: RefObject<HTMLElement | null>,
  selector:     string,
  triggerDep?:  unknown,
  options:      RevealOptions = {}
) {
  useEffect(() => {
    if (!containerRef.current) return

    const ctx = gsap.context(() => {
      gsap.from(selector, {
        opacity:  0,
        y:        options.y        ?? 50,
        duration: options.duration ?? 0.7,
        stagger:  options.stagger  ?? 0.1,
        ease:     "power3.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start:   options.start ?? "top 85%",
          once:    true,
        },
      })
    }, containerRef)

    return () => ctx.revert()
    // triggerDep re-runs animation when category/tab changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, selector, triggerDep])
}
