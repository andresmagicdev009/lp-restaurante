import { useRef } from "react"
import { useScroll, useTransform, motion } from "motion/react"
import HeroVideo      from "./hero/HeroVideo"
import HeroOverlay    from "./hero/Herooverlay"
import HeroContent    from "./hero/HeroContent"
import HeroScrollDown from "./hero/HeroScrollDown"
import { useParallaxEnabled } from "@/hooks/useParallaxEnabled"

/* El hero apila seis capas translucidas a pantalla completa: el video al 42%,
   cuatro overlays de degradado y el contenido. Mientras el parallax mueve la
   capa del video, el compositor tiene que rehacer la mezcla de todas ellas en
   cada frame, y eso solo ocurre mientras el hero esta en pantalla y hay
   scroll: justo el tramo hero -> Historia. Una vez fuera el hero, el trabajo
   desaparece y por eso Historia si va suave.

   En equipos de sobremesa hay margen para pagarlo; en movil no
   (ver useParallaxEnabled). */

const Hero = () => {
  const ref = useRef<HTMLElement>(null)
  const parallax = useParallaxEnabled()

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  })

  // Video sube más lento que el scroll → efecto parallax
  const videoY       = useTransform(scrollYProgress, [0, 1], ["0%", "25%"])
  // Contenido se desvanece y sube al salir
  const contentY     = useTransform(scrollYProgress, [0, 0.6], ["0px", "-60px"])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0])
  // Scroll indicator desaparece antes
  const scrollBtnOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0])

  return (
    <motion.section
      ref={ref}
      id="hero"
      className="hero-section"
    >
      {/* Video — parallax solo donde sale a cuenta */}
      <motion.div
        className="absolute inset-0 w-full h-full"
        style={parallax ? { y: videoY, willChange: "transform" } : undefined}
      >
        <HeroVideo />
      </motion.div>

      {/* Overlays */}
      <HeroOverlay />

      {/* Contenido — sube y desvanece al scroll */}
      <motion.div
        style={parallax ? { y: contentY, opacity: contentOpacity, willChange: "transform, opacity" } : undefined}
        className="relative z-10 w-full h-full flex items-center justify-center"
      >
        <HeroContent />
      </motion.div>

      {/* Scroll indicator — desaparece primero */}
      <motion.div
        style={parallax ? { opacity: scrollBtnOpacity } : undefined}
        className="absolute bottom-0 left-0 right-0 z-20 flex justify-center"
      >
        <HeroScrollDown />
      </motion.div>
    </motion.section>
  )
}

export default Hero
