import {ArrowRight} from 'lucide-react';
import {useState} from 'react';
import {siteConfig} from '../config';
import {resolvePublicImagePath} from '../utils/links';

interface GuideSectionProps {
  onOpenGuideForm: () => void;
}

export function GuideSection({onOpenGuideForm}: GuideSectionProps) {
  const [activeTabId, setActiveTabId] = useState<'tapa' | 'incluye' | 'paraque'>('tapa');

  const activeTab =
    siteConfig.guia.vistas.find((v) => v.id === activeTabId) ??
    siteConfig.guia.vistas[0];
  const ebookCoverSrc = resolvePublicImagePath(
    siteConfig.imagenes.ebookFiestas.archivo,
    import.meta.env.BASE_URL,
  );

  return (
    <section
      id="guia"
      aria-label="Especial Fiestas: ebook gratuito"
      className="scroll-mt-20 relative overflow-hidden border-y border-[#E8E4DD] bg-[#FAF8F5] py-14 sm:py-20"
    >
      {/* Motivo botánico mediterráneo sutil de Fiestas */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 220"
        fill="none"
        className="pointer-events-none absolute -bottom-10 -left-10 hidden h-56 w-56 text-[#C9C3B8]/50 sm:block"
      >
        <path
          d="M28 190C64 132 108 86 176 42"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M72 132C58 112 62 94 76 86C84 102 82 120 72 132Z"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M110 96C126 98 140 88 144 74C128 74 114 82 110 96Z"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <circle cx="96" cy="112" r="3.5" fill="#6B1D2F" fillOpacity="0.45" />
        <circle cx="136" cy="70" r="3" fill="#6B1D2F" fillOpacity="0.45" />
      </svg>

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold tracking-wide text-[#6B1D2F] sm:text-sm">
            Especial Navidad y Año Nuevo · Ebook gratuito
          </p>

          <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#100D0C] sm:text-4xl lg:text-[2.65rem]">
            Fiestas con GLP1, sin{' '}
            <em className="font-normal text-[#6B1D2F] italic">restringir.</em>
          </h2>

          <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[#322A22] sm:text-lg">
            {siteConfig.guia.descripcion}
          </p>

          <div className="mt-5 grid gap-3 border-y border-[#E8E4DD] py-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold text-[#6B1D2F]">En la mesa</p>
              <p className="mt-1 text-sm text-[#322A22]">
                Cómo armar el plato navideño sin pesadez.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#6B1D2F]">Bienestar</p>
              <p className="mt-1 text-sm text-[#322A22]">
                Qué hacer ante saciedad temprana o náuseas.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#6B1D2F]">Músculo</p>
              <p className="mt-1 text-sm text-[#322A22]">
                Priorizar proteína con porciones reales.
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenGuideForm}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#6B1D2F] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#531423] sm:text-base"
            >
              <span>{siteConfig.guia.cta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-xs font-medium text-[#4F4438]">
              Envío en PDF por mail · Sin costo
            </span>
          </div>
        </div>

        {/* Vista previa interactiva del ebook navideño */}
        <div className="lg:col-span-5">
          <div className="mx-auto max-w-sm">
            <div
              role="tablist"
              aria-label="Explorar contenido del ebook navideño"
              className="mb-3 grid grid-cols-3 gap-1 rounded-lg border border-[#E8E4DD] bg-white p-1"
            >
              {siteConfig.guia.vistas.map((vista) => {
                const isActive = vista.id === activeTabId;
                return (
                  <button
                    key={vista.id}
                    type="button"
                    role="tab"
                    id={`guia-tab-${vista.id}`}
                    aria-selected={isActive}
                    aria-controls="guia-panel-vista"
                    onClick={() => setActiveTabId(vista.id)}
                    className={`min-h-[44px] rounded-md px-2 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                      isActive
                        ? 'bg-[#6B1D2F] text-white'
                        : 'text-[#4F4438] hover:text-[#100D0C]'
                    }`}
                  >
                    {vista.label}
                  </button>
                );
              })}
            </div>

            {activeTab.id === 'tapa' ? (
              <div
                id="guia-panel-vista"
                role="tabpanel"
                aria-labelledby={`guia-tab-${activeTab.id}`}
                aria-label="Portada del ebook gratuito Fiestas con GLP1, sin restringir"
                className="overflow-hidden rounded-xl border border-[#E8E4DD] bg-[#F2E6D8] shadow-sm"
              >
                <img
                  src={ebookCoverSrc}
                  alt={siteConfig.imagenes.ebookFiestas.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover object-center"
                />
              </div>
            ) : (
              <div
                id="guia-panel-vista"
                role="tabpanel"
                aria-labelledby={`guia-tab-${activeTab.id}`}
                aria-label="Detalle del contenido del ebook gratuito"
                className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-t-[120px] rounded-b-xl border border-[#E8E4DD] bg-white p-7 text-[#100D0C] shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 -bottom-8 h-28 w-28 rounded-full bg-[#6B1D2F]"
                />

                <div className="relative z-10 pt-3 text-center">
                  <p className="text-[11px] font-semibold tracking-widest text-[#6B1D2F]">
                    Ebook gratuito · Edición Fiestas
                  </p>
                  <div className="mx-auto mt-2.5 h-px w-12 bg-[#C9C3B8]" aria-hidden="true" />
                </div>

                <div className="relative z-10 my-auto py-4">
                  <p className="font-serif text-2xl leading-tight font-semibold text-[#100D0C] sm:text-[1.75rem]">
                    {activeTab.titulo}
                  </p>

                  <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#322A22]">
                    {activeTab.puntos.map((punto) => (
                      <li key={punto} className="flex gap-2">
                        <span aria-hidden="true" className="font-semibold text-[#6B1D2F]">
                          ·
                        </span>
                        <span>{punto}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 border-t border-[#E8E4DD] pt-4 pr-16">
                  <p className="text-xs font-semibold text-[#100D0C]">
                    {siteConfig.guia.tapaAutor}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#4F4438]">
                    {siteConfig.nutrinNombre} · somosnutrin.com
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
