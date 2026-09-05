import type { LocalKey } from "@/types/restaurant"

export interface LocalStaticData {
  key:       LocalKey
  title:     string
  mapSrc:    string
  /** Enlace externo: el mapa embebido esta bloqueado, el clic lleva aqui. */
  mapLink:   string
  mapTitle:  string
  facebook:  string
  instagram: string
  parking?:  string
}

export const LOCALES_STATIC: LocalStaticData[] = [
  {
    key:       "san-marcos",
    title:     "San Marcos",
    mapSrc:    "https://www.google.com/maps?q=Juan+P%C3%ADo+Mont%C3%BAfar+N4-14+Quito&output=embed",
    mapLink:   "https://www.google.com/maps/search/?api=1&query=Juan+P%C3%ADo+Mont%C3%BAfar+N4-14+Quito",
    mapTitle:  "Ubicación Leña Quiteña San Marcos",
    facebook:  "https://www.facebook.com/p/Le%C3%B1a-Quite%C3%B1a-San-Marcos-61561033751397/",
    instagram: "https://www.instagram.com/lenaquitena_sanmarcos/",
    parking:   "Contamos con parqueadero privado para clientes.",
  },
  {
    key:       "la-ronda",
    title:     "La Ronda",
    mapSrc:    "https://www.google.com/maps?q=Calle+Guayaquil+S1-76+Quito&output=embed",
    mapLink:   "https://www.google.com/maps/search/?api=1&query=Calle+Guayaquil+S1-76+Quito",
    mapTitle:  "Ubicación Leña Quiteña La Ronda",
    facebook:  "https://www.facebook.com/lenaquitenalaronda/",
    instagram: "https://www.instagram.com/lena_quitena/",
    parking:   "Parqueadero cercano en la Ronda / Zona de parqueo disponible.",
  },
]
