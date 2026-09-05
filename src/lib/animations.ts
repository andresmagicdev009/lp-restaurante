import gsap from "gsap"
import ScrollTrigger from "gsap/ScrollTrigger"
import type { ColParallaxConfig } from "@/types/animation"

gsap.registerPlugin(ScrollTrigger)

export function revealCards(
  selector: string,
  trigger: Element | null,
  options: { stagger?: number; y?: number; duration?: number; start?: string } = {}
) {
  if (!trigger) return
  gsap.from(selector, {
    opacity:  0,
    y:        options.y        ?? 50,
    duration: options.duration ?? 0.7,
    stagger:  options.stagger  ?? 0.1,
    ease:     "power3.out",
    scrollTrigger: { trigger, start: options.start ?? "top 85%", once: true },
  })
}

export function parallaxCols(container: Element | null, cols: ColParallaxConfig[]) {
  if (!container || cols.length === 0) return
  const tl = gsap.timeline({
    scrollTrigger: { trigger: container, start: "top bottom", end: "bottom top", scrub: true },
  })
  cols.forEach(({ selector, fromY, toY }) => {
    tl.fromTo(selector, { y: fromY }, { y: toY }, 0)
  })
}

export function fadeOut(el: Element | null, onComplete: () => void) {
  if (!el) { onComplete(); return }
  gsap.to(el, { opacity: 0, y: -20, duration: 0.25, ease: "power2.in", onComplete })
}

export function fadeIn(el: Element | null) {
  if (!el) return
  gsap.fromTo(el, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" })
}

export function tabFadeTransition(el: Element | null, onMid: () => void) {
  fadeOut(el, () => { onMid(); fadeIn(el) })
}
