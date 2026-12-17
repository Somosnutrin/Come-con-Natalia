import {useState} from 'react';
import {siteConfig} from '../config';
import {formatMatriculaLabel} from '../utils/links';
import {PrivacyModal} from './PrivacyModal';

interface FooterProps {
  onOpenDatabase: () => void;
}

export function Footer({onOpenDatabase}: FooterProps) {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <footer className="bg-[#100D0C] py-12 text-[#D8D5D0]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 border-b border-[#322A22] pb-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-serif text-xl font-semibold text-white">
              {siteConfig.nombre}
            </p>
            <p className="mt-1.5 text-sm text-[#D8D5D0]">
              {siteConfig.tituloCompletoPie} · {formatMatriculaLabel(siteConfig.matricula)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <a
              href={siteConfig.nutrinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center text-white underline-offset-4 hover:underline"
            >
              {siteConfig.nutrinNombre} · somosnutrin.com
            </a>
            <span aria-hidden="true" className="text-[#7F7568]">
              ·
            </span>
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center text-white underline-offset-4 hover:underline"
            >
              Instagram {siteConfig.instagramUsuario}
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs leading-relaxed text-[#D8D5D0]">
            {siteConfig.avisoEducativo}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={onOpenDatabase}
              className="inline-flex min-h-[48px] shrink-0 items-center text-left text-xs font-medium text-[#D8D5D0] underline-offset-4 transition-colors duration-150 hover:text-white hover:underline"
            >
              Base de registros
            </button>
            <span aria-hidden="true" className="text-[#7F7568]">
              ·
            </span>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="inline-flex min-h-[48px] shrink-0 items-center text-left text-xs font-medium text-white underline underline-offset-4 transition-colors duration-150 hover:text-[#D8D5D0]"
            >
              Política de privacidad · Ley 25.326
            </button>
          </div>
        </div>
      </div>

      <PrivacyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />
    </footer>
  );
}
