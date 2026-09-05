import { useState, useEffect } from "react"
import { motion } from "motion/react"
import { X, MapPin, Minus, Plus, Trash2, ChevronRight, ChevronLeft } from "lucide-react"
import { useCart } from "@/context/CartContext"
import { palette } from "@/lib/palette"
import { WhatsAppIcon } from "@/components/ui/icons/WhatsAppIcon"
import { whatsappURL } from "@/lib/whatsapp"

function buildWhatsAppURL(location: string, items: { name: string; price: string; quantity: number }[], total: number) {
  const lines = [
    "🔥 *Pedido Leña Quiteña*",
    "",
    `📍 *Dirección:* ${location}`,
    "",
    "*🍽️ Platos:*",
    ...items.map((i) => `• ${i.name} ×${i.quantity}  —  ${i.price}`),
    "",
    `*Total platos: ${total}*`,
    "",
    "_Pedido realizado desde lenaquitena.com_",
  ]
  return whatsappURL(lines.join("\n"))
}

interface Props {
  isOpen:         boolean
  onClose:        () => void
  onScrollToMenu: () => void
}

type Step = "location" | "cart"

const style = {
  bg:          palette.cafe,
  bgCard:      "rgba(255,255,255,0.05)",
  border:      `rgba(232,165,87,0.18)`,
  text:        palette.crema,
  textMuted:   "rgba(245,240,232,0.55)",
  accent:      palette.dorado,
  vino:        palette.vino,
  inputBg:     "rgba(255,255,255,0.07)",
  inputBorder: `rgba(232,165,87,0.25)`,
}

export function OrderDrawer({ isOpen, onClose, onScrollToMenu }: Props) {
  const { items, totalItems, removeItem, updateQuantity, clearCart } = useCart()

  const [step,     setStep]     = useState<Step>("location")
  const [location, setLocation] = useState("")

  // Reset state each time drawer opens
  useEffect(() => {
    if (isOpen) { setStep("location"); setLocation("") }
  }, [isOpen])

  const handleConfirm = () => {
    window.open(buildWhatsAppURL(location, items, totalItems), "_blank")
    onClose()
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-50"
        style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <motion.aside
        className="fixed top-0 right-0 z-50 h-full w-full max-w-sm flex flex-col"
        style={{ backgroundColor: style.bg, borderLeft: `1px solid ${style.border}` }}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
        onClick={(e) => e.stopPropagation()}
        aria-label="Drawer de pedidos"
        role="dialog"
        aria-modal="true"
      >
        {/* Top accent bar */}
        <div className="h-[3px] shrink-0" style={{ background: `linear-gradient(90deg, ${palette.vino}, ${palette.dorado}, ${palette.vino})` }} />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 shrink-0" style={{ borderBottom: `1px solid ${style.border}` }}>
          <div>
            <p className="text-3xs uppercase tracking-[0.5em] font-cinzel mb-1" style={{ color: style.accent }}>
              Leña Quiteña
            </p>
            <h2 className="font-cinzel font-cinzel-semibold text-lg uppercase tracking-widest" style={{ color: style.text }}>
              {step === "location" ? "Tu Pedido" : "Resumen"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="cursor-pointer transition-colors duration-200 p-1"
            style={{ color: style.textMuted }}
            onMouseEnter={e => (e.currentTarget.style.color = style.accent)}
            onMouseLeave={e => (e.currentTarget.style.color = style.textMuted)}
          >
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex px-6 py-3 gap-2 shrink-0">
          {(["location", "cart"] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className="w-5 h-5 rounded-none flex items-center justify-center text-3xs font-bold transition-all duration-300"
                style={{
                  backgroundColor: step === s ? style.accent : "transparent",
                  border: `1px solid ${step === s ? style.accent : style.border}`,
                  color: step === s ? style.bg : style.textMuted,
                }}
              >
                {i + 1}
              </div>
              <span className="text-3xs uppercase tracking-[0.3em]" style={{ color: step === s ? style.accent : style.textMuted }}>
                {s === "location" ? "Dirección" : "Pedido"}
              </span>
              {i === 0 && <ChevronRight size={12} style={{ color: style.border }} />}
            </div>
          ))}
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">

          {/* ── STEP 1: Location ── */}
          {step === "location" && (
            <div className="flex flex-col gap-5">
              <div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: style.textMuted }}>
                  Ingresa tu dirección para coordinar la entrega.
                </p>
                <label className="block text-3xs uppercase tracking-[0.4em] mb-2" style={{ color: style.accent }}>
                  Dirección de entrega
                </label>
                <textarea
                  rows={3}
                  className="w-full resize-none px-4 py-3 text-sm outline-none transition-all duration-200"
                  style={{
                    backgroundColor: style.inputBg,
                    border: `1px solid ${style.inputBorder}`,
                    color: style.text,
                    caretColor: style.accent,
                  }}
                  placeholder="Ej: Av. Amazonas N23-45, cerca al Parque…"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  onFocus={e => (e.currentTarget.style.borderColor = style.accent)}
                  onBlur={e => (e.currentTarget.style.borderColor = style.inputBorder)}
                  autoFocus
                />
              </div>
              <p className="text-2xs" style={{ color: style.textMuted }}>
                Tu pedido se enviará por WhatsApp para confirmar disponibilidad y tiempo de entrega.
              </p>
            </div>
          )}

          {/* ── STEP 2: Cart ── */}
          {step === "cart" && (
            <div className="flex flex-col gap-5">
              {/* Location pill */}
              <button
                type="button"
                onClick={() => setStep("location")}
                className="cursor-pointer flex items-center gap-3 px-4 py-3 text-left w-full transition-all duration-200 group"
                style={{ backgroundColor: style.bgCard, border: `1px solid ${style.border}` }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = style.accent)}
                onMouseLeave={e => (e.currentTarget.style.borderColor = style.border)}
              >
                <MapPin size={14} style={{ color: style.accent, flexShrink: 0 }} />
                <span className="text-sm flex-1 truncate" style={{ color: style.textMuted }}>{location}</span>
                <ChevronLeft size={14} style={{ color: style.textMuted }} />
              </button>

              {/* Cart items */}
              {items.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-10 text-center">
                  <p className="text-sm" style={{ color: style.textMuted }}>
                    No hay platos en tu pedido.
                  </p>
                  <button
                    type="button"
                    onClick={onScrollToMenu}
                    className="cursor-pointer text-xs uppercase tracking-[0.4em] transition-colors duration-200"
                    style={{ color: style.accent }}
                  >
                    Ver menú →
                  </button>
                </div>
              ) : (
                <ul className="flex flex-col divide-y" style={{ borderColor: style.border }}>
                  {items.map((item) => (
                    <li key={item.name} className="flex items-center gap-3 py-4">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 object-cover shrink-0"
                          style={{ border: `1px solid ${style.border}` }}
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: style.text }}>{item.name}</p>
                        <p className="text-xs" style={{ color: style.accent }}>{item.price}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.name, item.quantity - 1)}
                          className="cursor-pointer w-7 h-7 flex items-center justify-center transition-colors duration-150"
                          style={{ border: `1px solid ${style.border}`, color: style.textMuted }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = style.accent; e.currentTarget.style.color = style.accent }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = style.border; e.currentTarget.style.color = style.textMuted }}
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold" style={{ color: style.text }}>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.name, item.quantity + 1)}
                          className="cursor-pointer w-7 h-7 flex items-center justify-center transition-colors duration-150"
                          style={{ border: `1px solid ${style.border}`, color: style.textMuted }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = style.accent; e.currentTarget.style.color = style.accent }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = style.border; e.currentTarget.style.color = style.textMuted }}
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.name)}
                          className="cursor-pointer w-7 h-7 flex items-center justify-center ml-1 transition-colors duration-150"
                          style={{ color: "rgba(255,100,100,0.5)" }}
                          onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,80,80,0.9)")}
                          onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,100,100,0.5)")}
                          aria-label={`Eliminar ${item.name}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Clear + total */}
              {items.length > 0 && (
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="cursor-pointer text-xs transition-colors duration-200"
                    style={{ color: "rgba(255,100,100,0.5)" }}
                    onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,80,80,0.9)")}
                    onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,100,100,0.5)")}
                  >
                    Vaciar pedido
                  </button>
                  <span className="text-xs uppercase tracking-[0.3em]" style={{ color: style.textMuted }}>
                    {totalItems} {totalItems === 1 ? "plato" : "platos"}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-5 shrink-0 flex flex-col gap-3" style={{ borderTop: `1px solid ${style.border}` }}>
          {step === "location" ? (
            <button
              type="button"
              disabled={!location.trim()}
              onClick={() => setStep("cart")}
              className="cursor-pointer w-full py-4 text-sm uppercase tracking-[0.3em] font-cinzel font-cinzel-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: style.accent, color: style.bg }}
              onMouseEnter={e => { if (location.trim()) e.currentTarget.style.opacity = "0.88" }}
              onMouseLeave={e => { e.currentTarget.style.opacity = "1" }}
            >
              Continuar →
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={items.length === 0}
                onClick={handleConfirm}
                className="cursor-pointer w-full py-4 text-sm font-semibold flex items-center justify-center gap-3 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ backgroundColor: "#25D366", color: "#fff" }}
                onMouseEnter={e => { if (items.length > 0) e.currentTarget.style.opacity = "0.9" }}
                onMouseLeave={e => { e.currentTarget.style.opacity = "1" }}
              >
                <WhatsAppIcon />
                Enviar por WhatsApp
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer w-full py-3 text-xs uppercase tracking-[0.4em] transition-colors duration-200"
                style={{ color: style.textMuted }}
                onMouseEnter={e => (e.currentTarget.style.color = style.text)}
                onMouseLeave={e => (e.currentTarget.style.color = style.textMuted)}
              >
                Seguir eligiendo
              </button>
            </>
          )}
        </div>
      </motion.aside>
    </>
  )
}
