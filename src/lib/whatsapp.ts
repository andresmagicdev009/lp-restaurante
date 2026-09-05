/** Numero unico de WhatsApp del restaurante. */
export const WHATSAPP_PHONE = "593987579515"

/** Arma el enlace de wa.me con un mensaje ya codificado. */
export function whatsappURL(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_PHONE}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
