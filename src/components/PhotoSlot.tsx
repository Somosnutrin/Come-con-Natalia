import {useState} from 'react';
import {resolvePublicImagePath} from '../utils/links';

interface PhotoSlotProps {
  filename: string;
  alt: string;
  aspectClass?: string;
  priority?: boolean;
  className?: string;
  objectPositionClass?: string;
  showBordoCorner?: boolean;
  arched?: boolean;
}

/**
 * Muestra la fotografía configurada (ruta local o public/img/<archivo>).
 * Mientras el archivo no exista, presenta un recuadro color arena (#B4AFA6)
 * con el nombre exacto del archivo, garantizando contraste >= 4.5:1 con texto oscuro.
 */
export function PhotoSlot({
  filename,
  alt,
  aspectClass = 'aspect-[4/5]',
  priority = false,
  className = '',
  objectPositionClass = 'object-center',
  showBordoCorner = false,
  arched = false,
}: PhotoSlotProps) {
  const [unavailable, setUnavailable] = useState(false);
  const src = resolvePublicImagePath(filename, import.meta.env.BASE_URL);
  const radiusClass = arched ? 'rounded-t-[160px] rounded-b-xl' : 'rounded-xl';

  return (
    <div
      className={`relative overflow-hidden border border-[#E8E4DD] ${
        unavailable ? 'bg-[#B4AFA6]' : 'bg-[#FAF8F5]'
      } ${radiusClass} ${aspectClass} ${className}`}
    >
      {showBordoCorner && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 h-24 w-24 rounded-full bg-[#6B1D2F] ${
            arched ? '-right-8 -bottom-8' : '-top-10 -right-10'
          }`}
        />
      )}

      {!unavailable ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setUnavailable(true)}
          className={`h-full w-full object-cover ${objectPositionClass}`}
        />
      ) : (
        <div
          role="img"
          aria-label={`${alt} (archivo pendiente: ${filename})`}
          className="flex h-full w-full flex-col items-center justify-center bg-[#B4AFA6] p-6 text-center text-[#100D0C]"
        >
          <div className="mb-3 h-px w-12 bg-[#4F4438]" aria-hidden="true" />
          <p className="font-mono text-sm font-semibold tracking-tight text-[#100D0C] sm:text-base">
            {filename}
          </p>
          <p className="mt-1.5 max-w-[26ch] text-xs leading-relaxed text-[#322A22]">
            {alt}
          </p>
          <div className="mt-3 h-px w-12 bg-[#4F4438]" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
