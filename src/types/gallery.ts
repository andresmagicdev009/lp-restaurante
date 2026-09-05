/** Altura de la tarjeta dentro del grid. `full` ademas cruza las 3 columnas. */
export type GalleryItemSize = "sm" | "md" | "lg" | "full"

export interface GalleryItem {
  image:   string
  label:   string
  caption: string
  /** Por defecto `md`. */
  size?:   GalleryItemSize
}
