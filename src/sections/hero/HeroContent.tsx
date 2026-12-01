import { useLanguage } from "@/context/LanguageContext"
import { logoNoBg } from "@/assets/logo"

const HeroContent = () => {
  const { t } = useLanguage()

  return (
    <div className="hero-content padding-x w-full">
      <div className="hero-content-split">

        {/* ── Columna izquierda: la marca ── */}
        <div className="hero-col hero-col--text">

          {/* Bloque — Marca: título + tagline */}
          <div className="hero-block hero-block--brand">
            <h1
              className="hero-title"
              style={{ animationDelay: "0.5s" }}
            >
              {/* El logo corona la marca: va encima de "Leña Quiteña". */}
              <img src={logoNoBg} alt="" aria-hidden="true" className="hero-title-logo" />
              <span className="hero-title-leña">{t("hero.title.line1")}</span>
              <span className="hero-title-quiteña">{t("hero.title.line2")}</span>
            </h1>

            <p
              className="hero-tagline hero-fade-up"
              style={{ animationDelay: "0.4s" }}
            >
              {t("hero.tagline")}
            </p>
          </div>

          {/* Bloque — Acciones. Reservar es la accion principal y va primero;
              el modal vive en el Navbar, asi que se abre con el mismo evento
              que ya usa el ChatBot. "Ver menu" es un ancla normal: funciona
              sin JS y Lenis la anima igual que el resto de enlaces internos. */}
          <div
            className="hero-cta-group hero-cta-group--hero"
            style={{ animationDelay: "0.7s" }}
          >
            <button
              type="button"
              className="btn-primary hero-cta"
              onClick={() => window.dispatchEvent(new CustomEvent("open-reservation-modal"))}
            >
              {t("hero.cta.reserve")}
            </button>
            <a href="#menu" className="btn-outline hero-cta">
              {t("hero.cta.menu")}
            </a>
          </div>

        </div>

        {/* ── Columna derecha: libre por ahora ── */}
        <div className="hero-col hero-col--cards" />

      </div>
    </div>
  )
}

export default HeroContent
