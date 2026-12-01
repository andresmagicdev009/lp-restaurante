import "../App.css"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"
import { FloatButtonWhatsApp } from "@/components/ui/FloatButtonWhatsApp"
import Hero from "../sections/Hero"
import HistoriaChapters from "../sections/HistoriaChapters"
import Menu from "../sections/Menu"
import Galeria from "../sections/Galeria"
import Resenas from "../sections/Resenas"
import Locales from "../sections/Locales"
import "./Home.css"


export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <HistoriaChapters />
      <Menu />
      <Galeria />
      <Resenas />
      <Locales />
      <Footer />
      <FloatButtonWhatsApp
        message="¡Hola! Quiero más información sobre Leña Quiteña."
        size={56}
        iconSize={28}
        pulse
      />
    </main>
  )
}
