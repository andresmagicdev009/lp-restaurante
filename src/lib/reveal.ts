/**
 * ¿Se puede esconder el contenido para animar su entrada?
 *
 * Las animaciones de entrada arrancan en `opacity: 0` y confian en que un
 * IntersectionObserver las revele. Si el observer no existe, o el usuario pidio
 * reducir movimiento, ese contenido se quedaria invisible o animaria contra su
 * preferencia. En esos casos se pinta directamente en su estado final.
 *
 * Se evalua una sola vez por carga: ambas condiciones son del dispositivo y no
 * cambian durante la visita (y si cambia la preferencia, lo ya revelado no
 * debe volver a ocultarse).
 */
export const canAnimateReveal: boolean =
  typeof window !== "undefined" &&
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
