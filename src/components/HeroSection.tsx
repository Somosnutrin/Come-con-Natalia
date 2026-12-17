import {siteConfig} from '../config';
import {PhotoSlot} from './PhotoSlot';

export function HeroSection() {
  return (
    <section
      id="inicio"
      className="bg-white pt-7 pb-12 sm:pt-10 sm:pb-16 lg:py-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Columna de mensaje y conversión (visible sin scroll en 390px) */}
        <div className="lg:col-span-7">
          <h1 className="font-serif text-[2rem] leading-[1.12] font-semibold tracking-tight text-[#100D0C] sm:text-5xl lg:text-[3.5rem]">
            Comer con diabetes, sin prohibiciones y con{' '}
            <em className="font-normal text-[#6B1D2F] italic">criterio.</em>
          </h1>

          <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#322A22] sm:mt-6 sm:text-lg">
            {siteConfig.portada.bajada}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <a
              href="#consultas"
              className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#6B1D2F] px-6 py-3 text-center text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#531423] sm:text-base"
            >
              {siteConfig.portada.ctaPrincipal}
            </a>

            <a
              href="#programas"
              className="inline-flex min-h-[48px] items-center justify-center rounded-md border-2 border-[#6B1D2F] bg-transparent px-6 py-3 text-center text-sm font-semibold text-[#6B1D2F] transition-colors duration-150 hover:bg-[#6B1D2F]/8 sm:text-base"
            >
              {siteConfig.portada.ctaSecundario}
            </a>
          </div>
        </div>

        {/* Columna de retrato principal con arco mediterráneo */}
        <div className="lg:col-span-5">
          <figure className="mx-auto max-w-md lg:max-w-none">
            <PhotoSlot
              filename={siteConfig.imagenes.portada.archivo}
              alt={siteConfig.imagenes.portada.alt}
              aspectClass="aspect-[4/5]"
              objectPositionClass="object-top"
              priority
              arched
              showBordoCorner
            />
            <figcaption className="mt-3 flex items-center justify-between gap-4 border-t border-[#E8E4DD] pt-2.5">
              <span className="font-serif text-base text-[#322A22] italic sm:text-lg">
                {siteConfig.portada.fraseManuscrita}
              </span>
              <span className="shrink-0 text-xs font-medium text-[#4F4438]">
                {siteConfig.nutrinNombre}
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
