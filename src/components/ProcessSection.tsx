import {useState} from 'react';
import {siteConfig} from '../config';
import {PhotoSlot} from './PhotoSlot';

export function ProcessSection() {
  const [activePaso, setActivePaso] = useState<string>(
    siteConfig.pasosTrabajo[0].numero,
  );

  const selectedStep =
    siteConfig.pasosTrabajo.find((p) => p.numero === activePaso) ??
    siteConfig.pasosTrabajo[0];

  return (
    <section className="bg-white py-14 text-[#100D0C] sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold tracking-wide text-[#6B1D2F]">
            Metodología
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#100D0C] sm:text-4xl">
            Cómo <em className="font-normal text-[#6B1D2F] italic">trabajo</em>
          </h2>

          <div
            role="tablist"
            aria-label="Etapas del acompañamiento"
            className="mt-8 space-y-3"
          >
            {siteConfig.pasosTrabajo.map((paso) => {
              const isSelected = paso.numero === activePaso;
              return (
                <button
                  key={paso.numero}
                  type="button"
                  role="tab"
                  id={`paso-tab-${paso.numero}`}
                  aria-selected={isSelected}
                  aria-controls={`paso-panel-${paso.numero}`}
                  onClick={() => setActivePaso(paso.numero)}
                  className={`flex min-h-[64px] w-full flex-col gap-1 rounded-xl border p-4 text-left transition-colors duration-150 sm:flex-row sm:items-baseline sm:gap-5 sm:p-5 ${
                    isSelected
                      ? 'border-[#6B1D2F] bg-[#FAF8F5]'
                      : 'border-[#E8E4DD] bg-white hover:border-[#B4AFA6]'
                  }`}
                >
                  <span
                    className={`font-serif text-xl font-semibold tabular-nums sm:text-2xl ${
                      isSelected ? 'text-[#6B1D2F]' : 'text-[#4F4438]'
                    }`}
                  >
                    {paso.numero}.
                  </span>
                  <div className="flex-1">
                    <h3 className="font-serif text-xl font-semibold text-[#100D0C]">
                      {paso.titulo}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#322A22]">
                      {paso.descripcion}
                    </p>
                    {isSelected && (
                      <p
                        id={`paso-panel-${paso.numero}`}
                        role="tabpanel"
                        aria-labelledby={`paso-tab-${paso.numero}`}
                        className="mt-3 border-t border-[#E8E4DD] pt-3 text-sm leading-relaxed text-[#4F4438]"
                      >
                        {selectedStep.detalle}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6">
          <PhotoSlot
            filename={siteConfig.imagenes.cocinaPlato.archivo}
            alt={siteConfig.imagenes.cocinaPlato.alt}
            aspectClass="aspect-[4/3] lg:aspect-[5/4]"
            objectPositionClass="object-[center_22%]"
          />
        </div>
      </div>
    </section>
  );
}
