import {CheckCircle2, Loader2, X} from 'lucide-react';
import {type FormEvent, useEffect, useState} from 'react';
import {doc, serverTimestamp, setDoc} from 'firebase/firestore';
import {siteConfig} from '../config';
import {db, handleFirestoreError, OperationType} from '../firebase';
import {
  REGISTRATION_LIMITS,
  type RegistrationOrigin,
  type UsaGlp1Option,
  validateRegistrationInput,
} from '../utils/registrations';

interface RegistrationModalProps {
  isOpen: boolean;
  origen: RegistrationOrigin;
  initialProgram: string;
  onClose: () => void;
}

export function RegistrationModal({
  isOpen,
  origen,
  initialProgram,
  onClose,
}: RegistrationModalProps) {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [usaGlp1, setUsaGlp1] = useState<UsaGlp1Option | ''>('');
  const [programaInteres, setProgramaInteres] = useState(initialProgram);
  const [errors, setErrors] = useState<
    Partial<Record<'nombre' | 'apellido' | 'email' | 'usaGlp1' | 'submit', string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setProgramaInteres(initialProgram);
    setErrors({});
    setSubmittedEmail(null);
  }, [isOpen, origen, initialProgram]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isGuia = origen === 'guia_glp1';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const validation = validateRegistrationInput({
      nombre,
      apellido,
      email,
      usaGlp1,
      origen,
      programaInteres: isGuia ? programaInteres : programaInteres || '',
    });

    if (!validation.valid || !validation.payload) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const registrationId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `reg-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    const path = `registrations/${registrationId}`;

    try {
      await setDoc(doc(db, 'registrations', registrationId), {
        ...validation.payload,
        createdAt: serverTimestamp(),
      });
      setSubmittedEmail(validation.payload.email);
      setNombre('');
      setApellido('');
      setEmail('');
      setUsaGlp1('');
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.toLowerCase().includes('insufficient permissions')
      ) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
      setErrors({
        submit:
          'No pudimos guardar tu registro en este momento. Intentá nuevamente en unos segundos.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="registration-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#100D0C]/65 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#E8E4DD] bg-white p-6 shadow-xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar formulario de registro"
          className="absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-md text-[#4F4438] transition-colors hover:bg-[#FAF8F5] hover:text-[#100D0C]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {submittedEmail ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FAF8F5] text-[#6B1D2F]">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2
              id="registration-modal-title"
              className="mt-4 font-serif text-2xl font-semibold text-[#100D0C]"
            >
              ¡Registro completado!
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#322A22] sm:text-base">
              {isGuia
                ? `Guardamos tu mail (${submittedEmail}) para enviarte la guía “Fiestas con GLP1, sin restringir” en PDF.`
                : `Guardamos tu mail (${submittedEmail}) en la lista de espera para avisarte cuando lancen los programas online y enviarte las novedades.`}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#6B1D2F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#531423]"
            >
              Volver a la página
            </button>
          </div>
        ) : (
          <>
            <p className="pr-10 text-xs font-semibold tracking-wide text-[#6B1D2F]">
              {isGuia
                ? 'Ebook gratuito en PDF'
                : 'Lanzamiento 2027 · Lista de espera'}
            </p>
            <h2
              id="registration-modal-title"
              className="mt-2 pr-10 font-serif text-2xl font-semibold text-[#100D0C] sm:text-3xl"
            >
              {isGuia
                ? 'Recibí la guía Fiestas con GLP1'
                : 'Sumate a la lista de espera'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#322A22]">
              {isGuia
                ? 'Completá tus datos para registrarte y recibir el PDF por correo electrónico.'
                : 'Dejá tus datos para avisarte del lanzamiento y recibir los materiales en PDF por correo.'}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-nombre"
                    className="block text-xs font-semibold text-[#100D0C] sm:text-sm"
                  >
                    Nombre
                  </label>
                  <input
                    id="reg-nombre"
                    name="nombre"
                    type="text"
                    autoComplete="given-name"
                    maxLength={REGISTRATION_LIMITS.nombreMax}
                    value={nombre}
                    onChange={(event) => {
                      setNombre(event.target.value);
                      if (errors.nombre) {
                        setErrors((prev) => ({...prev, nombre: undefined}));
                      }
                    }}
                    placeholder="Tu nombre"
                    className="mt-1.5 min-h-[48px] w-full rounded-md border border-[#C9C3B8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#100D0C] placeholder:text-[#6D6357] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                  />
                  {errors.nombre && (
                    <p className="mt-1 text-xs font-medium text-[#8B1A2B]">
                      {errors.nombre}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-apellido"
                    className="block text-xs font-semibold text-[#100D0C] sm:text-sm"
                  >
                    Apellido
                  </label>
                  <input
                    id="reg-apellido"
                    name="apellido"
                    type="text"
                    autoComplete="family-name"
                    maxLength={REGISTRATION_LIMITS.apellidoMax}
                    value={apellido}
                    onChange={(event) => {
                      setApellido(event.target.value);
                      if (errors.apellido) {
                        setErrors((prev) => ({...prev, apellido: undefined}));
                      }
                    }}
                    placeholder="Tu apellido"
                    className="mt-1.5 min-h-[48px] w-full rounded-md border border-[#C9C3B8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#100D0C] placeholder:text-[#6D6357] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                  />
                  {errors.apellido && (
                    <p className="mt-1 text-xs font-medium text-[#8B1A2B]">
                      {errors.apellido}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-semibold text-[#100D0C] sm:text-sm"
                >
                  Correo electrónico
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={REGISTRATION_LIMITS.emailMax}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({...prev, email: undefined}));
                    }
                  }}
                  placeholder="nombre@ejemplo.com"
                  className="mt-1.5 min-h-[48px] w-full rounded-md border border-[#C9C3B8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#100D0C] placeholder:text-[#6D6357] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-[#8B1A2B]">
                    {errors.email}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="block text-xs font-semibold text-[#100D0C] sm:text-sm">
                  ¿Sos usuario/a actual de medicación GLP1?
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    aria-pressed={usaGlp1 === 'si'}
                    onClick={() => {
                      setUsaGlp1('si');
                      if (errors.usaGlp1) {
                        setErrors((prev) => ({...prev, usaGlp1: undefined}));
                      }
                    }}
                    className={`min-h-[48px] rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors ${
                      usaGlp1 === 'si'
                        ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                        : 'border-[#C9C3B8] bg-[#FAF8F5] text-[#322A22] hover:border-[#6B1D2F]'
                    }`}
                  >
                    Sí, uso GLP1
                  </button>
                  <button
                    type="button"
                    aria-pressed={usaGlp1 === 'no'}
                    onClick={() => {
                      setUsaGlp1('no');
                      if (errors.usaGlp1) {
                        setErrors((prev) => ({...prev, usaGlp1: undefined}));
                      }
                    }}
                    className={`min-h-[48px] rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors ${
                      usaGlp1 === 'no'
                        ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                        : 'border-[#C9C3B8] bg-[#FAF8F5] text-[#322A22] hover:border-[#6B1D2F]'
                    }`}
                  >
                    No
                  </button>
                </div>
                {errors.usaGlp1 && (
                  <p className="mt-1 text-xs font-medium text-[#8B1A2B]">
                    {errors.usaGlp1}
                  </p>
                )}
              </fieldset>

              {!isGuia && (
                <div>
                  <label
                    htmlFor="reg-programa"
                    className="block text-xs font-semibold text-[#100D0C] sm:text-sm"
                  >
                    Programa que te interesa (opcional)
                  </label>
                  <select
                    id="reg-programa"
                    name="programaInteres"
                    value={programaInteres}
                    onChange={(event) => setProgramaInteres(event.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-md border border-[#C9C3B8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#100D0C] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                  >
                    <option value="">Elegir o dejar abierto</option>
                    {siteConfig.programas.ejes.map((eje) => (
                      <option key={eje} value={eje}>
                        {eje}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {errors.submit && (
                <p
                  role="alert"
                  className="rounded-md border border-[#8B1A2B]/30 bg-[#FAF8F5] p-3 text-xs font-medium text-[#8B1A2B]"
                >
                  {errors.submit}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#6B1D2F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#531423] disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {submitting
                    ? 'Guardando registro...'
                    : isGuia
                      ? 'Registrarme para recibir la guía'
                      : 'Confirmar registro en la lista'}
                </span>
              </button>

              <p className="text-center text-xs leading-relaxed text-[#4F4438]">
                Tus datos se usan exclusivamente para enviarte el material en PDF
                y avisarte novedades. Ley 25.326.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
