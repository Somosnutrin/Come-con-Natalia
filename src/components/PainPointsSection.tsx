import {ArrowRight} from 'lucide-react';
import {useState} from 'react';
import {siteConfig} from '../config';

interface PainPointsSectionProps {
  onSelectSpecialty?: (specialtyId: string) => void;
}

export function PainPointsSection({onSelectSpecialty}: PainPointsSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(
    siteConfig.frasesPacientesInteractivas[0].id,
  );

  const selectedItem =
    siteConfig.frasesPacientesInteractivas.find((item) => item.id === selectedId) ??
    siteConfig.frasesPacientesInteractivas[0];

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#100D0C] sm:text-4xl">
              ¿Te pasa <em className="font-normal text-[#6B1D2F] italic">esto</em>?
            </h2>
          </div>
          <p className="text-xs font-medium text-[#4F4438] sm:text-sm">
            Tocá una frase para ver cómo lo abordamos en consulta
          </p>
        </div>

        {/* Tres frases seleccionables */}
        <div
          role="tablist"
          aria-label="Situaciones frecuentes en consulta"
          className="mt-8 grid gap-5 md:grid-cols-3"
        >
          {siteConfig.frasesPacientesInteractivas.map((item, index) => {
            const isSelected = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`tab-escenario-${item.id}`}
                aria-selected={isSelected}
                aria-controls="panel-escenario-activo"
                onClick={() => setSelectedId(item.id)}
                className={`relative flex min-h-[140px] flex-col justify-between overflow-hidden rounded-xl border p-6 pt-8 text-left transition-colors duration-150 ${
                  isSelected
                    ? 'border-[#6B1D2F] bg-[#FAF8F5] shadow-sm'
                    : 'border-[#E8E4DD] bg-white hover:border-[#B4AFA6]'
                }`}
              >
                {index === 0 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-9 -right-9 h-20 w-20 rounded-full bg-[#6B1D2F]"
                  />
                )}
                <p className="relative z-10 pr-6 font-serif text-xl leading-snug text-[#100D0C]">
                  “{item.frase}”
                </p>
                <span
                  className={`mt-5 inline-flex items-center gap-1.5 border-t border-[#E8E4DD] pt-3 text-xs font-semibold ${
                    isSelected ? 'text-[#6B1D2F]' : 'text-[#4F4438]'
                  }`}
                >
                  <span>{isSelected ? `Enfoque: ${item.enfoque}` : 'Ver cómo lo trabajamos'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Panel de respuesta interactiva */}
        <div
          id="panel-escenario-activo"
          role="tabpanel"
          aria-labelledby={`tab-escenario-${selectedItem.id}`}
          className="mt-5 rounded-xl border border-[#E8E4DD] bg-[#FAF8F5] p-6 sm:p-8"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-wide text-[#6B1D2F]">
                Cómo lo trabajamos · {selectedItem.enfoque}
              </p>
              <p className="mt-2 text-base leading-relaxed text-[#322A22] sm:text-lg">
                {selectedItem.respuesta}
              </p>
            </div>

            <a
              href="#especialidades"
              onClick={() => onSelectSpecialty?.(selectedItem.especialidadRelacionadaId)}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-md border-2 border-[#6B1D2F] bg-transparent px-5 py-2.5 text-sm font-semibold text-[#6B1D2F] transition-colors duration-150 hover:bg-[#6B1D2F]/8 whitespace-nowrap"
            >
              <span>Ver esta especialidad</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
