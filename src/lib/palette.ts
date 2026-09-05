export const palette = {
  crema:      "#F5F0E8",
  cremaDark:  "#EDE5D8",
  cafe:       "#1C0A00",
  cafeClaro:  "#3D1F1F",
  chocolate:  "#5C3A2E",
  vino:       "#6B1F1F",
  vinoDark:   "#7C0F19",
  dorado:     "#E8A557",
  gold:       "#D4A13B",
  goldMuted:  "#BA7517",
  naranja:    "#E85D1A",
  amarillo:   "#F4D799",
} as const

export type PaletteKey = keyof typeof palette
