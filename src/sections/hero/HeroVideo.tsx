import { useEffect, useRef } from "react"
import heroVideo from "../../assets/videos/video_hero.mp4"

const HeroVideo = () => {
  const ref = useRef<HTMLVideoElement>(null)

  /* Pausa el video cuando el hero sale de pantalla.
     Un <video> en reproduccion decodifica y compone frames aunque ya no se
     vea, y ese trabajo caia justo encima del scroll hacia Historia, que en ese
     mismo instante esta descargando y decodificando sus fotos. Pausarlo libera
     el hilo en la costura entre las dos secciones. */
  useEffect(() => {
    const video = ref.current
    if (!video) return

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
  }, [])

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
      poster="/images/hero-poster.webp"
      preload="auto"
    >
      <source src={heroVideo} type="video/mp4" />
    </video>
  )
}

export default HeroVideo
