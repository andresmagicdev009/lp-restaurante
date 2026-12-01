import { useEffect, useRef, useState } from "react"
import heroVideo from "../../assets/videos/video_hero.mp4"

const POSTER = "/images/hero-poster.webp"

/* Network Information API: solo Chromium (Android incluido). En Safari y
   Firefox no existe y el video se carga como siempre. */
type NetworkInfo = { saveData?: boolean; effectiveType?: string }

/**
 * ¿Merece la pena descargar el video (~1.6 MB)?
 * No con "ahorro de datos" activado, ni en 2G/3G (tardaria mas en llegar que
 * lo que el usuario pasa en el hero), ni con movimiento reducido: un fondo en
 * bucle es justo el movimiento que esa preferencia pide evitar. En esos casos
 * el poster (el primer fotograma, ~32 KB) hace de fondo estatico.
 */
function shouldLoadVideo(): boolean {
  if (typeof window === "undefined") return true
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false
  const conn = (navigator as Navigator & { connection?: NetworkInfo }).connection
  if (conn?.saveData) return false
  if (conn?.effectiveType && ["slow-2g", "2g", "3g"].includes(conn.effectiveType)) return false
  return true
}

const HeroVideo = () => {
  const ref = useRef<HTMLVideoElement>(null)
  /* Se decide una vez al montar: cambiar de video a poster a mitad de visita
     no aporta nada. */
  const [loadVideo] = useState(shouldLoadVideo)

  /* Pausa el video cuando el hero sale de pantalla.
     Un <video> en reproduccion decodifica y compone frames aunque ya no se
     vea, y ese trabajo caia justo encima del scroll hacia Historia, que en ese
     mismo instante esta descargando y decodificando sus fotos. Pausarlo libera
     el hilo en la costura entre las dos secciones. */
  useEffect(() => {
    const video = ref.current
    if (!video || !loadVideo) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          /* play() devuelve una promesa que se rechaza si el navegador aun no
             permite reproducir; sin el catch queda un error suelto en consola. */
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { threshold: 0 },
    )

    observer.observe(video)
    return () => observer.disconnect()
  }, [loadVideo])

  if (!loadVideo) {
    return <img className="hero-video" src={POSTER} alt="" aria-hidden="true" decoding="async" />
  }

  return (
    <video
      ref={ref}
      className="hero-video"
      autoPlay
      loop
      muted
      playsInline
      aria-hidden="true"
      /* Primer fotograma del propio video (1280x720, ~32 KB): mientras el mp4
         carga se ve la misma escena con la que arranca, sin pantallazo negro
         ni salto al empezar. Vive en public/ para poder precargarlo desde
         index.html con una ruta fija. */
      poster={POSTER}
      preload="auto"
    >
      <source src={heroVideo} type="video/mp4" />
    </video>
  )
}

export default HeroVideo
