import {Menu, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {siteConfig} from '../config';

const NAV_LINKS = [
  {href: '#especialidades', label: 'Especialidades'},
  {href: '#sobre-mi', label: 'Sobre mí'},
  {href: '#programas', label: 'Programas'},
  {href: '#consultas', label: 'Consultas'},
] as const;

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8E4DD] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:gap-8 lg:px-8">
        {/* Marca: nombre + etiqueta limpia sin cápsulas */}
        <a
          href="#inicio"
          className="flex min-h-[48px] shrink-0 flex-col justify-center text-[#100D0C] focus-visible:rounded-sm sm:flex-row sm:items-center sm:gap-2"
        >
          <span className="font-serif text-[17px] leading-tight font-semibold tracking-tight whitespace-nowrap sm:text-xl">
            {siteConfig.nombre}
          </span>
          <span
            aria-hidden="true"
            className="hidden text-[#9A9183] sm:inline"
          >
            ·
          </span>
          <span className="text-[11px] leading-tight font-medium text-[#4F4438] whitespace-nowrap sm:text-xs">
            {siteConfig.tituloCorto}
          </span>
        </a>

        {/* Navegación de escritorio */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-[48px] shrink-0 items-center text-sm font-medium text-[#322A22] underline-offset-4 transition-colors duration-150 hover:text-[#6B1D2F] hover:underline whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Acciones: botón siempre visible + hamburguesa en móvil */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="#consultas"
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-md bg-[#6B1D2F] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#531423] whitespace-nowrap sm:px-5 sm:text-sm"
          >
            Quiero comenzar
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="menu-movil"
            aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-md border border-[#B4AFA6] text-[#100D0C] transition-colors duration-150 hover:border-[#6B1D2F] hover:text-[#6B1D2F] lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Menú desplegable móvil */}
      {menuOpen && (
        <nav
          id="menu-movil"
          aria-label="Menú móvil"
          className="border-t border-[#D8D5D0] bg-[#F5F3EF] px-4 py-3 lg:hidden"
        >
          <p className="pb-2 text-xs font-medium text-[#4F4438]">
            {siteConfig.nombre} · {siteConfig.tituloCorto}
          </p>
          <ul className="flex flex-col divide-y divide-[#D8D5D0]">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[48px] items-center justify-between text-base font-medium text-[#100D0C] transition-colors duration-150 hover:text-[#6B1D2F]"
                >
                  <span>{link.label}</span>
                  <span aria-hidden="true" className="text-sm text-[#6B1D2F]">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
