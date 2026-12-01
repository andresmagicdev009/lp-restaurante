import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import "./App.css"
import Lenis from 'lenis'
import { setLenis } from './lib/lenis'

/* Code-splitting: el visitante de la landing no descarga el panel Admin
   (~1000 lineas + formularios) ni las paginas de preview de desarrollo. Cada
   ruta baja su propio chunk solo cuando se visita. Home va estatico: es la
   pagina de entrada y no debe esperar a un segundo fetch. */
const Admin              = lazy(() => import('./pages/Admin'))
const ChatBotPreview     = lazy(() => import('./pages/previews/ChatBotPreview'))
const ButtonPreview      = lazy(() => import('./pages/previews/ButtonPreview'))
const ChatBubblesPreview = lazy(() => import('./pages/previews/ChatBubblesPreview'))

export default function App() {
  useEffect(() => {
    /* Lenis lleva su propio requestAnimationFrame (autoRaf). Antes lo movia
       el ticker de GSAP para sincronizar ScrollTrigger, pero ya no queda
       ninguna animacion de ScrollTrigger: GSAP solo sumaba peso al bundle. */
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      autoRaf: true,
    })
    setLenis(lenis)

    return () => {
      setLenis(null)
      lenis.destroy()
    }
  }, [])

  return (
    <Router>
      <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/preview/chatbot" element={<ChatBotPreview />} />
        <Route path="/preview/button" element={<ButtonPreview />} />
        <Route path="/preview/chatbubbles" element={<ChatBubblesPreview />} />
      </Routes>
      </Suspense>
    </Router>
  );
}
