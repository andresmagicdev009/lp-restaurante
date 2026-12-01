import type Lenis from "lenis"

/**
 * Instancia unica de Lenis, compartida fuera del arbol de React.
 *
 * App la crea y la registra; los componentes que necesitan pausar el scroll
 * suave (un modal, el menu movil) la piden aqui. `overflow: hidden` no basta
 * con Lenis activo: Lenis captura la rueda y desplaza la pagina el mismo, asi
 * que hay que detenerlo explicitamente con stop()/start().
 */
let instance: Lenis | null = null

export const setLenis = (lenis: Lenis | null) => { instance = lenis }
export const getLenis = () => instance
