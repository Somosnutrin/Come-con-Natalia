import {MapPin, MessageCircle, Video} from 'lucide-react';
import {useState} from 'react';
import {siteConfig} from '../config';
import {
  buildConsultaWhatsappMessage,
  buildWhatsappUrl,
  type ConsultaModalidad,
} from '../utils/links';

export function ConsultationAndDoctorsSection() {
  const [modalidad, setModalidad] = useState<ConsultaModalidad>('presencial');

  const whatsappMessage = buildConsultaWhatsappMessage(
    siteConfig.whatsappMensaje,
    modalidad,
  );
  const whatsappUrl = buildWhatsappUrl(siteConfig.whatsapp, whatsappMessage);
  const activeDetalle = siteConfig.consultas.detalleModalidades[modalidad];

  return (
    <section
      id="consultas"
      className="scroll-mt-20 border-t border-[#E8E4DD] bg-[#FAF8F5] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-xl border border-[#E8E4DD] bg-white p-6 sm:p-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-[#6B1D2F]">
              Atención individual
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#100D0C] sm:text-4xl">
              Consultas en{' '}
              <em className="font-normal text-[#6B1D2F] italic">Nutrin</em>
            </h2>
            <p className="mt-3 max-w-[54ch] text-base leading-relaxed text-[#322A22]">
              {siteConfig.consultas.modalidades}
            </p>

            {/* Selector interactivo de modalidad */}
            <div
              role="group"
              aria-label="Elegir modalidad de consulta"
              className="mt-5 inline-flex flex-wrap gap-1.5 rounded-lg border border-[#E8E4DD] bg-[#FAF8F5] p-1"
            >
              <button
                type="button"
                aria-pressed={modalidad === 'presencial'}
                onClick={() => setModalidad('presencial')}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap sm:text-sm ${
                  modalidad === 'presencial'
                    ? 'bg-[#6B1D2F] text-white'
                    : 'text-[#322A22] hover:text-[#6B1D2F]'
                }`}
              >
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Presencial en Neuquén</span>
              </button>
              <button
                type="button"
                aria-pressed={modalidad === 'online'}
                onClick={() => setModalidad('online')}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap sm:text-sm ${
                  modalidad === 'online'
                    ? 'bg-[#6B1D2F] text-white'
                    : 'text-[#322A22] hover:text-[#6B1D2F]'
                }`}
              >
                <Video className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Teleconsulta online</span>
              </button>
            </div>

            <div className="mt-5 border-t border-[#E8E4DD] pt-4">
              <p className="text-sm font-semibold text-[#100D0C]">
                {activeDetalle.titulo}
              </p>
              <p className="mt-1.5 max-w-[54ch] text-sm leading-relaxed text-[#322A22]">
                {activeDetalle.descripcion}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#4F4438] sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#100D0C]">
                <MapPin className="h-3.5 w-3.5 text-[#6B1D2F]" aria-hidden="true" />
                {siteConfig.consultas.direccion}
              </span>
              <span aria-hidden="true" className="text-[#C8C0B4]">
                ·
              </span>
              <span>Teleconsulta</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-lg border border-[#E8E4DD] bg-[#FAF8F5] p-6">
              <p className="text-xs font-semibold tracking-wide text-[#6B1D2F]">
                Solicitud de turnos
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#322A22]">
                {modalidad === 'presencial'
                  ? `Consultá disponibilidad presencial en ${siteConfig.consultas.direccion}.`
                  : 'Consultá disponibilidad para tu sesión por teleconsulta.'}
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-md bg-[#6B1D2F] px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#531423] sm:text-base"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{siteConfig.consultas.cta}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
