import {X} from 'lucide-react';
import {useEffect, useRef} from 'react';
import {siteConfig} from '../config';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PrivacyModal({isOpen, onClose}: PrivacyModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacidad-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#100D0C]/75 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-[#B4AFA6] bg-[#F5F3EF] p-6 text-[#100D0C] shadow-xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#D8D5D0] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#6B1D2F] uppercase">
              Ley 25.326 · Argentina
            </p>
            <h2
              id="privacidad-titulo"
              className="mt-1 font-serif text-2xl font-semibold text-[#100D0C]"
            >
              Política de privacidad
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar política de privacidad"
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-md border border-[#B4AFA6] text-[#100D0C] transition-colors duration-150 hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#322A22]">
          <p>
            Este sitio es informativo y no almacena datos personales ni historias clínicas en el navegador.
          </p>
          <p>
            Los datos que ingreses voluntariamente en los formularios externos de lista de espera o descarga de la guía se utilizan únicamente para avisarte sobre el lanzamiento de los programas o enviarte el material solicitado, conforme a la Ley N.º 25.326 de Protección de Datos Personales de la República Argentina.
          </p>
          <p>
            Podés solicitar el acceso, actualización o supresión de tus datos en cualquier momento escribiendo a{' '}
            <a
              href={`mailto:${siteConfig.emailContacto}`}
              className="font-semibold text-[#6B1D2F] underline underline-offset-4"
            >
              {siteConfig.emailContacto}
            </a>
            .
          </p>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#D8D5D0] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#6B1D2F] px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#531423]"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
