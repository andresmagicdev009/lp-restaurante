import { useLanguage } from "@/context/LanguageContext"
import { logoGeneral } from "@/assets/logo"
import { SectionHeader } from "@/components/ui/SectionHeader"
import { palette } from "@/lib/palette"
import { CHAPTERS } from "@/data/historiaChapters.data"
import { renderRichText } from "@/lib/richText"

/**
 * Relato de Historia en cuatro capitulos.
 *
 * Cada capitulo son dos contenedores —media y texto— y el zig-zag (imagen a la
 * izquierda / a la derecha) lo resuelve el CSS con `nth-child`, asi que el
 * markup de todos es identico.
 *
 * Tipografia: la misma escala que Resenas. El badge y el titulo salen de
 * `SectionHeader`, y los parrafos suben de `text-lg` a `text-2xl` — el mismo
 * tamano que la cita de Resenas en pantalla grande. Todo alineado a la
 * izquierda: en bloques largos el texto centrado obliga al ojo a buscar el
 * inicio de cada linea.
 */
export default function HistoriaChapters() {
  const { t } = useLanguage()

  return (
    <section id="historia" className="historia-relato">
      {CHAPTERS.map((chapter, chapterIdx) => {
        const paragraphs = Array.from(
          { length: chapter.paragraphs },
          (_, i) => t(`${chapter.i18nPrefix}.p${i + 1}`),
        )

        return (
          <article key={chapter.id} className="historia-chapter">
            <div className="historia-chapter__media">
              {/* La primera foto se carga desde el arranque: con `lazy` empezaba
                  a descargarse justo al entrar en la seccion, asi que su
                  decodificacion caia encima del scroll que venia del hero. Las
                  demas siguen perezosas, que para eso estan mas abajo. */}
              <img
                src={chapter.image}
                alt={`${t(`${chapter.i18nPrefix}.title`)} ${t(`${chapter.i18nPrefix}.title_em`)}`}
                className="historia-chapter__img"
                loading={chapterIdx === 0 ? "eager" : "lazy"}
                fetchPriority={chapterIdx === 0 ? "high" : "auto"}
                decoding="async"
              />
              <span className="historia-chapter__veil" aria-hidden="true" />
            </div>

            <div className="historia-chapter__body">
              <div className="historia-chapter__inner">
                {/* El primer capitulo abre el relato: lleva el logo junto al titulo. */}
                <div className="historia-chapter__head">
                  <SectionHeader
                    badge={t(`${chapter.i18nPrefix}.badge`)}
                    title={t(`${chapter.i18nPrefix}.title`)}
                    titleEm={t(`${chapter.i18nPrefix}.title_em`)}
                    font="playfair"
                    align="left"
                    badgeColor={palette.goldMuted}
                    titleColor={palette.cafeClaro}
                  />

                  {chapter.id === "origen" && (
                    <img
                      src={logoGeneral}
                      alt={t("brand.name")}
                      className="historia-chapter__logo"
                    />
                  )}
                </div>

                {/* Los tramos entre ** ** del diccionario salen en negrita: dan
                    puntos de anclaje al ojo en un bloque largo de texto. */}
                {paragraphs.map((text, i) => (
                  <p
                    key={i}
                    className="text-lg md:text-xl lg:text-2xl leading-relaxed mb-6 last:mb-0"
                    style={{ color: palette.chocolate }}
                  >
                    {renderRichText(text)}
                  </p>
                ))}

                {chapter.hasQuote && (
                  <blockquote
                    className="historia-chapter__quote text-2xl md:text-3xl font-playfair italic leading-tight mt-10"
                    style={{ color: palette.vino }}
                  >
                    {t(`${chapter.i18nPrefix}.quote`)}
                  </blockquote>
                )}
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}
