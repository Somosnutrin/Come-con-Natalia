import {siteConfig} from '../config';
import {PhotoSlot} from './PhotoSlot';

export function AboutSection() {
  return (
    <section
      id="sobre-mi"
      className="scroll-mt-20 border-t border-[#E8E4DD] bg-[#FAF8F5] py-14 sm:py-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-5">
          <PhotoSlot
            filename={siteConfig.imagenes.consultorio.archivo}
            alt={siteConfig.imagenes.consultorio.alt}
            aspectClass="aspect-[4/5]"
            objectPositionClass="object-top"
            arched
            showBordoCorner
          />
        </div>

        <div className="lg:col-span-7">
          <p className="text-xs font-semibold tracking-wide text-[#6B1D2F]">
            Trayectoria
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#100D0C] sm:text-4xl">
            Sobre <em className="font-normal text-[#6B1D2F] italic">mí</em>
          </h2>

          <div className="mt-6 max-w-[60ch] space-y-4 text-base leading-relaxed text-[#322A22] sm:text-lg">
            {siteConfig.sobreMi.parrafos.map((parrafo) => (
              <p key={parrafo}>{parrafo}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
