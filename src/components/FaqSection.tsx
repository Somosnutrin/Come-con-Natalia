import {ChevronDown, MessageCircle} from 'lucide-react';
import {useState} from 'react';
import {siteConfig} from '../config';
import {buildWhatsappUrl} from '../utils/links';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(
    siteConfig.preguntasFrecuentes[0]?.id ?? null,
  );

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const obrasSocialesWhatsappUrl = buildWhatsappUrl(
    siteConfig.whatsapp,
    'Hola, quiero consultar qué obras sociales atiende Natalia Sandoval',
  );

  return (
    <section
      id="preguntas"
      className="border-t border-[#E8E4DD] bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#6B1D2F]">
            Dudas habituales
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#100D0C] sm:text-4xl">
            Preguntas <em className="font-normal text-[#6B1D2F] italic">frecuentes</em>
          </h2>
        </div>

        <div className="mt-8 divide-y divide-[#E8E4DD] border-y border-[#E8E4DD]">
          {siteConfig.preguntasFrecuentes.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div key={item.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(item.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[#100D0C] transition-colors duration-150 hover:text-[#6B1D2F] sm:text-lg"
                  >
                    <span>{item.pregunta}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 text-[#6B1D2F] transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="pb-5 text-sm leading-relaxed text-[#322A22] sm:text-base"
                >
                  <p>{item.respuesta}</p>
                  {item.id === 'obra-social' && (
                    <a
                      href={obrasSocialesWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#6B1D2F] underline underline-offset-4 transition-colors duration-150 hover:text-[#531423]"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Consultar obras sociales por WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
