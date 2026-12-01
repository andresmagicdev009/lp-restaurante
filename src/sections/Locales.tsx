import { useState } from "react"
import { useLanguage } from "@/context/LanguageContext"
import { useRestaurant } from "@/context/RestaurantContext"
import { useRestaurantSync } from "@/hooks/useRestaurantSync"
import { MapPin, Clock, Phone } from "lucide-react"
import type { LocalStaticData } from "@/data/locales.data"
import { LOCALES_STATIC } from "@/data/locales.data"
import type { LocalKey } from "@/types/restaurant"
import { logoNoBg } from "@/assets/logo"

const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
)

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
)

interface LocalData extends LocalStaticData {
  tabLabel:  string
  zoneLabel: string
  address:   string[]
  hours:     string[]
  phone?:    string
}

export default function Locales() {
  const { t } = useLanguage()
  const { selectedRestaurant } = useRestaurant()

  const [activeLocalKey, setActiveLocalKey] = useState<LocalKey>("san-marcos")

  useRestaurantSync(selectedRestaurant, setActiveLocalKey)

  const localizedLocales: LocalData[] = LOCALES_STATIC.map((local: LocalStaticData) => {
    if (local.key === "san-marcos") {
      return {
        ...local,
        tabLabel:  t("locales.tab.san_marcos"),
        zoneLabel: t("locales.san_marcos.zone"),
        address:   [t("locales.san_marcos.address1"), t("locales.san_marcos.address2")],
        hours:     [t("locales.san_marcos.hours1"), t("locales.san_marcos.hours2")],
        phone:     t("locales.san_marcos.phone"),
      }
    }
    return {
      ...local,
      tabLabel:  t("locales.tab.la_ronda"),
      zoneLabel: t("locales.la_ronda.zone"),
      address:   [t("locales.la_ronda.address1"), t("locales.la_ronda.address2")],
      hours:     [t("locales.la_ronda.hours1"), t("locales.la_ronda.hours2"), t("locales.la_ronda.hours3")],
    }
  })

  const activeLocal = localizedLocales.find((local) => local.key === activeLocalKey) ?? localizedLocales[0]

  return (
    <section id="locales" className="locales-section">

      {/* Mapa full-screen.
          El embed queda bloqueado a proposito: no se puede leer la posicion
          del marcador dentro del iframe (es cross-origin), asi que en cuanto
          el usuario desplaza el mapa el pin se va y el rotulo se queda donde
          estaba. Con el mapa fijo, pin y rotulo siempre coinciden; para
          explorar la zona esta el enlace a Google Maps. */}
      <div className="map-container">
        <a
          href={activeLocal.mapLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={activeLocal.mapTitle}
          style={{ position: "absolute", inset: 0, zIndex: 2, cursor: "pointer" }}
        />
        <iframe
          key={activeLocal.key}
          title={activeLocal.mapTitle}
          src={activeLocal.mapSrc}
          width="100%"
          height="100%"
          style={{ width: "100%", height: "100%", border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />

        {/* Rotulo del local sobre el pin.
            El embed de Google centra su marcador en el iframe, asi que el
            cartel se ancla al centro y se sube lo que mide el pin (~46px).
            Va con pointer-events none para no robarle el click al enlace. */}
        <div className="map-pin-label" aria-hidden="true">
          <span className="map-pin-label__text">
            <img src={logoNoBg} alt="" className="map-pin-label__logo" />
            {activeLocal.title}
          </span>
        </div>
      </div>

      {/* Tarjeta flotante */}
      <div className="locales-floating-card">

        {/* Encabezado + tabs */}
        <div className="flex flex-col gap-2 mb-1">
          <p className="text-3xs uppercase tracking-widest" style={{ fontFamily: "var(--font-cinzel)", color: "#E8A557" }}>
            Encuéntranos
          </p>
          <h3 className="locales-card-title">{activeLocal.title}</h3>
          <div className="flex flex-row gap-6">
            {localizedLocales.map((local) => (
              <button
                key={local.key}
                type="button"
                className={`map-selector-btn${local.key === activeLocal.key ? " map-selector-btn--active" : ""}`}
                onClick={() => setActiveLocalKey(local.key)}
              >
                {local.tabLabel}
              </button>
            ))}
          </div>
        </div>

        {/* DIRECCIÓN */}
        <div className="flex gap-3 items-start">
          <MapPin size={16} className="mt-1 shrink-0" style={{ color: "#E8A557" }} />
          <p className="text-sm leading-relaxed" style={{ color: "rgba(245,237,216,0.75)" }}>
            {activeLocal.address.map((line, idx) => (
              <span key={`${activeLocal.key}-addr-${idx}`}>
                {line}{idx < activeLocal.address.length - 1 && <br />}
              </span>
            ))}
          </p>
        </div>

        {/* HORARIOS */}
        <div className="flex gap-3 items-start">
          <Clock size={16} className="mt-1 shrink-0" style={{ color: "#E8A557" }} />
          <div className="flex flex-col gap-0.5">
            {activeLocal.hours.map((line, idx) => (
              <p key={`${activeLocal.key}-hr-${idx}`}
                 className="text-sm leading-snug"
                 style={{ color: "rgba(245,237,216,0.90)" }}>
                {line}
              </p>
            ))}
          </div>
        </div>

        {/* TELÉFONO — enlace tel: para que en movil se pueda llamar con un
            toque. El area tactil llega a 44px con el padding vertical. */}
        {activeLocal.phone && (
          <a
            href={`tel:${activeLocal.phone.replace(/[^\d+]/g, "")}`}
            className="locales-phone flex gap-3 items-center -my-2.5 py-2.5"
          >
            <Phone size={16} className="shrink-0" style={{ color: "#E8A557" }} />
            <span className="text-sm underline underline-offset-4 decoration-[rgba(232,165,87,0.4)]">
              {activeLocal.phone}
            </span>
          </a>
        )}

        {/* ACCIONES — lo que se busca en esta seccion desde el movil: llegar
            y llamar. "Como llegar" abre la ruta en Google Maps (en movil, la
            app). Si el local no tiene telefono, el boton ocupa toda la fila. */}
        <div className="flex gap-3">
          <a
            href={activeLocal.mapLink}
            target="_blank"
            rel="noopener noreferrer"
            className="locales-action locales-action--primary"
          >
            <MapPin size={16} aria-hidden="true" />
            {t("locales.cta.directions")}
          </a>
          {activeLocal.phone && (
            <a
              href={`tel:${activeLocal.phone.replace(/[^\d+]/g, "")}`}
              className="locales-action locales-action--outline"
            >
              <Phone size={16} aria-hidden="true" />
              {t("locales.cta.call")}
            </a>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3" style={{ borderTop: "1px solid rgba(232,165,87,0.15)" }}>
          <div className="flex gap-4">
            <a href={activeLocal.facebook} target="_blank" rel="noopener noreferrer"
               className="transition-colors duration-300"
               style={{ color: "rgba(245,237,216,0.5)" }}
               onMouseEnter={e => (e.currentTarget.style.color = "#E8A557")}
               onMouseLeave={e => (e.currentTarget.style.color = "rgba(245,237,216,0.5)")}>
              <FacebookIcon />
            </a>
            <a href={activeLocal.instagram} target="_blank" rel="noopener noreferrer"
               className="transition-colors duration-300"
               style={{ color: "rgba(245,237,216,0.5)" }}
               onMouseEnter={e => (e.currentTarget.style.color = "#E8A557")}
               onMouseLeave={e => (e.currentTarget.style.color = "rgba(245,237,216,0.5)")}>
              <InstagramIcon />
            </a>
          </div>
          {activeLocal.parking && (
            <span className="parking-shimmer text-sm uppercase tracking-widest text-right"
                  style={{ fontFamily: "var(--font-cinzel)", maxWidth: "160px", lineHeight: 1.3 }}>
              Incluimos parqueadero
            </span>
          )}
        </div>
      </div>

    </section>
  )
}