import {ArrowRight} from 'lucide-react';
import {siteConfig} from '../config';

interface SpecialtiesSectionProps {
  activeFilter: string;
  onFilterChange: (filterId: string) => void;
  onSelectInterest: (programaLabel: string) => void;
}

const FILTERS = [
  {id: 'todas', label: 'Todas'},
  {id: 'dt1', label: 'Diabetes tipo 1'},
  {id: 'dt2', label: 'Diabetes tipo 2'},
  {id: 'glp1', label: 'GLP1/GIP'},
  {id: 'bariatrica', label: 'Bariátrica'},
] as const;

export function SpecialtiesSection({
  activeFilter,
  onFilterChange,
  onSelectInterest,
}: SpecialtiesSectionProps) {
  const visibleSpecialties =
    activeFilter === 'todas'
      ? siteConfig.especialidades
      : siteConfig.especialidades.filter((esp) => esp.id === activeFilter);

  return (
    <section
      id="especialidades"
      className="scroll-mt-20 border-y border-[#E8E4DD] bg-[#FAF8F5] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#6B1D2F]">
              Especialidades
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#100D0C] sm:text-4xl">
              Áreas de <em className="font-normal text-[#6B1D2F] italic">acompañamiento</em>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#322A22]">
              Cada abordaje define con claridad a quién acompaña, qué trabajamos en consulta y qué queda en manos de tu equipo médico.
            </p>
          </div>

          {/* Filtro interactivo de especialidades */}
          <div
            role="group"
            aria-label="Filtrar especialidades"
            className="flex flex-wrap gap-1.5 rounded-lg border border-[#E8E4DD] bg-white p-1.5"
          >
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onFilterChange(filter.id)}
                  className={`min-h-[48px] rounded-md px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap sm:text-sm ${
                    isActive
                      ? 'bg-[#6B1D2F] text-white'
                      : 'bg-transparent text-[#322A22] hover:bg-[#FAF8F5] hover:text-[#6B1D2F]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`mt-8 grid gap-6 ${
            visibleSpecialties.length === 1 ? 'md:grid-cols-1 lg:max-w-2xl' : 'md:grid-cols-2'
          }`}
        >
          {visibleSpecialties.map((esp) => (
            <article
              key={esp.id}
              className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#E8E4DD] bg-white p-6 sm:p-7"
            >
              {esp.destacada && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-9 -right-9 h-20 w-20 rounded-full bg-[#6B1D2F]"
                />
              )}

              <div>
                <h3 className="pr-8 font-serif text-2xl font-semibold text-[#100D0C]">
                  {esp.titulo}{' '}
                  <em className="font-normal text-[#6B1D2F] italic">
                    {esp.acentoCursiva}
                  </em>
                </h3>

                <dl className="mt-5 space-y-4">
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-[#4F4438]">
                      A quién acompaña
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#100D0C] sm:text-base">
                      {esp.publico}
                    </dd>
                  </div>

                  <div className="border-t border-[#E8E4DD] pt-3">
                    <dt className="text-xs font-semibold tracking-wide text-[#4F4438]">
                      Qué se trabaja
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#322A22] sm:text-base">
                      {esp.queSeTrabaja}
                    </dd>
                  </div>

                  <div className="border-t border-[#E8E4DD] pt-3">
                    <dt className="text-xs font-semibold tracking-wide text-[#6B1D2F]">
                      Qué no hace
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#322A22]">
                      {esp.queNoHace}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 border-t border-[#E8E4DD] pt-3">
                <a
                  href="#programas"
                  onClick={() => onSelectInterest(esp.programaLabel)}
                  className="inline-flex min-h-[48px] items-center gap-2 text-sm font-semibold text-[#6B1D2F] underline-offset-4 transition-colors duration-150 hover:text-[#531423] hover:underline"
                >
                  <span>Me interesa</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
