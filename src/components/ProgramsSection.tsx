import {siteConfig} from '../config';

interface ProgramsSectionProps {
  selectedProgram: string;
  onSelectProgram: (programLabel: string) => void;
  onOpenWaitlistForm: () => void;
}

export function ProgramsSection({
  selectedProgram,
  onSelectProgram,
  onOpenWaitlistForm,
}: ProgramsSectionProps) {
  return (
    <section
      id="programas"
      className="scroll-mt-20 bg-[#6B1D2F] py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-semibold tracking-wide text-[#E8E4DD] sm:text-sm">
          Próximamente · Lanzamiento 2027 · Lista de espera
        </p>

        <h2 className="mx-auto mt-3 max-w-2xl font-serif text-3xl leading-tight font-semibold tracking-tight text-white sm:text-5xl">
          Mis programas online, para todo el{' '}
          <em className="font-normal italic">país.</em>
        </h2>

        <p className="mx-auto mt-5 max-w-3xl text-balance text-base leading-relaxed text-[#FAF8F5] sm:text-lg">
          {siteConfig.programas.subtitulo}
        </p>

        {/* Selector interactivo de ejes del programa */}
        <div
          role="group"
          aria-label="Elegí el programa que más te interesa"
          className="mx-auto mt-7 flex max-w-4xl flex-wrap items-center justify-center gap-2.5 border-y border-white/25 py-5"
        >
          {siteConfig.programas.ejes.map((eje) => {
            const isSelected = selectedProgram === eje;
            return (
              <button
                key={eje}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectProgram(eje)}
                className={`min-h-[48px] rounded-md border px-4 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap sm:text-base ${
                  isSelected
                    ? 'border-white bg-white text-[#6B1D2F] font-semibold'
                    : 'border-white/35 bg-transparent text-white hover:border-white hover:bg-white/10'
                }`}
              >
                {eje}
              </button>
            );
          })}
        </div>

        <p
          aria-live="polite"
          className="mt-4 text-sm font-medium text-[#FAF8F5]"
        >
          {selectedProgram
            ? `Programa marcado: ${selectedProgram}. Elegilo también al completar el formulario.`
            : 'Tocá un programa arriba si ya sabés cuál te interesa priorizar.'}
        </p>

        <div className="mt-6 flex flex-col items-center">
          <button
            type="button"
            onClick={onOpenWaitlistForm}
            className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-white px-8 py-3.5 text-base font-semibold text-[#6B1D2F] transition-colors duration-150 hover:bg-[#FAF8F5] sm:text-lg"
          >
            {siteConfig.programas.cta}
          </button>

          <p className="mt-4 text-xs leading-relaxed text-[#FAF8F5]">
            {siteConfig.programas.avisoDatos}
          </p>
        </div>
      </div>
    </section>
  );
}
