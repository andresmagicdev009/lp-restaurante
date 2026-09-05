import type { Translator } from '@/types/chatBot';

export const OPT_PROMOS   = 'Promociones';
export const OPT_HORARIOS = 'Horarios';
export const OPT_CONTACTO = 'Contacto';
export const OPT_UBICACION = 'Ubicación';
export const OPT_RESERVAS = 'Reservas';
export const MAIN_OPTIONS = [OPT_PROMOS, OPT_HORARIOS, OPT_CONTACTO, OPT_UBICACION, OPT_RESERVAS];

export function getBotResponse(
  userMessage: string,
  t: Translator
): { text: string; options?: string[]; action?: string } {
  const msg = userMessage.toLowerCase();

  if (msg.match(/^(hola|hey|buenas|buenos|buen\s*d[ií]a|saludos|buenas\s*tardes|buenas\s*noches|hi|hello|greetings)/))
    return { text: t('chat.bot.greeting'), options: MAIN_OPTIONS };

  if (msg.match(/promo|promoci[oó]n|descuento|oferta|especial|deal/))
    return {
      text: '🔥 *Promociones Leña Quiteña:*\n\n• Lunes a jueves: 10% de descuento en grupos de 4+\n• Happy Hour: 17h00–19h00, bebidas 2x1\n• Menú ejecutivo: $12.90 (lunes a viernes al almuerzo)\n• Cumpleaños: postre de cortesía presentando tu cédula',
      options: MAIN_OPTIONS,
    };

  if (msg.match(/horario|hora|abierto|abren|cierran|cuando|cu[aá]ndo|hours|time|open/))
    return { text: t('chat.bot.hours'), options: MAIN_OPTIONS };

  if (msg.match(/contacto|tel[eé]fono|whatsapp|email|correo|instagram|redes|llamar|contact|phone|call/))
    return { text: t('chat.bot.contact'), options: MAIN_OPTIONS };

  if (msg.match(/ubicaci[oó]n|direcci[oó]n|donde|d[oó]nde|c[oó]mo\s*llegar|mapa|maps|parqueadero|location|address|where/))
    return { text: t('chat.bot.location'), options: MAIN_OPTIONS };

  if (msg.match(/rese[nñ]a|review|opini[oó]n|calificar|valorar|google/))
    return {
      text: '⭐ *¡Gracias por querer compartir tu experiencia!*\n\nTu opinión nos ayuda a crecer. Puedes dejarnos tu reseña directamente en Google Maps haciendo clic en el botón de abajo.',
      options: MAIN_OPTIONS,
      action: 'open_review',
    };

  if (msg.match(/inicio|volver|regresar|men[uú]\s*principal|home|main\s*menu|back/))
    return { text: t('chat.bot.fallback'), options: MAIN_OPTIONS };

  if (msg.match(/adi[oó]s|chao|chau|bye|hasta\s*luego|nos\s*vemos|goodbye/))
    return { text: t('chat.bot.bye') };

  if (msg.match(/gracias|muchas\s*gracias|excelente|perfecto|genial|thanks|thank\s*you/))
    return { text: t('chat.bot.thanks'), options: MAIN_OPTIONS };

  return { text: t('chat.bot.fallback'), options: MAIN_OPTIONS };
}
