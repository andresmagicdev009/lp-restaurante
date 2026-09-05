import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Admin from './pages/Admin';
import ChatBotPreview from './pages/previews/ChatBotPreview';
import "./App.css"
import Lenis from 'lenis'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import ButtonPreview from './pages/previews/ButtonPreview';
import ChatBubbles from './components/ui/ChatBubbles';
import ChatBubblesPreview from './pages/previews/ChatBubblesPreview';

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })

    lenis.on('scroll', ScrollTrigger.update)

    const ticker = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(ticker)
    gsap.ticker.lagSmoothing(0)

    return () => {
      lenis.destroy()
      gsap.ticker.remove(ticker)
    }
  }, [])

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/preview/chatbot" element={<ChatBotPreview />} />
        <Route path="/preview/button" element={<ButtonPreview />} />
        <Route path="/preview/chatbubbles" element={<ChatBubblesPreview />} />
      </Routes>
    </Router>
  );
}
