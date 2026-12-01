import { useEffect, useState } from "react"

/* Parallax solo donde sale a cuenta: pantalla grande con puntero fino (raton
   o trackpad) y sin movimiento reducido. En tactil el desplazamiento apenas
   se percibe y cada capa movida obliga al compositor a trabajar en cada frame
   de scroll, justo lo que mas cuesta en un movil de gama media. */
const PARALLAX_QUERY = "(min-width: 1024px) and (pointer: fine)"
const REDUCED_QUERY  = "(prefers-reduced-motion: reduce)"

const evaluate = () =>
  typeof window !== "undefined" &&
  window.matchMedia(PARALLAX_QUERY).matches &&
  !window.matchMedia(REDUCED_QUERY).matches

export function useParallaxEnabled(): boolean {
  const [enabled, setEnabled] = useState(evaluate)

  useEffect(() => {
    const mq      = window.matchMedia(PARALLAX_QUERY)
    const reduced = window.matchMedia(REDUCED_QUERY)
    const sync = () => setEnabled(mq.matches && !reduced.matches)

    mq.addEventListener("change", sync)
    reduced.addEventListener("change", sync)
    return () => {
      mq.removeEventListener("change", sync)
      reduced.removeEventListener("change", sync)
    }
  }, [])

  return enabled
}
