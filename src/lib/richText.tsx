import { Fragment, type ReactNode } from "react"

/**
 * Convierte los tramos marcados con `**...**` de una cadena del diccionario en
 * `<strong>`.
 *
 * El texto de la web vive en `src/locals/*.json`, que solo admite cadenas. Sin
 * esto, resaltar un nombre obligaria a partir cada frase en varias claves y a
 * recomponerla en el componente —fragil de traducir y peor de mantener—, o a
 * inyectar HTML con `dangerouslySetInnerHTML`, que abre la puerta a que una
 * traduccion acabe ejecutando marcado. Aqui solo existe una marca y el
 * resultado son nodos de React, nunca HTML crudo.
 *
 * Se admite unicamente negrita: el diccionario es para redactar, no un editor.
 */
export function renderRichText(text: string): ReactNode {
  /* El grupo capturante hace que `split` conserve tambien los tramos marcados,
     asi que el array alterna: normal, marcado, normal, marcado… */
  const parts = text.split(/\*\*(.+?)\*\*/g)

  return parts.map((part, i) =>
    /* Los indices impares son lo que venia entre asteriscos. */
    i % 2 === 1
      ? <strong key={i} className="font-semibold">{part}</strong>
      : <Fragment key={i}>{part}</Fragment>,
  )
}
