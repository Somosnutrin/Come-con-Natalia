import blueprint from '../../firebase-blueprint.json';

export type UsaGlp1Option = 'si' | 'no';
export type RegistrationOrigin = 'guia_glp1' | 'lista_espera';
export type RegistrationStatus = 'pendiente' | 'enviado';

export interface RegistrationInput {
  nombre: string;
  apellido: string;
  email: string;
  usaGlp1: UsaGlp1Option | '';
  origen: RegistrationOrigin;
  programaInteres: string;
}

export interface RegistrationPayload {
  nombre: string;
  apellido: string;
  email: string;
  usaGlp1: UsaGlp1Option;
  origen: RegistrationOrigin;
  programaInteres: string;
  estado: RegistrationStatus;
}

export interface RegistrationRecord extends RegistrationPayload {
  id: string;
  createdAtIso: string;
}

const registrationProps = blueprint.entities.Registration.properties;

export const REGISTRATION_LIMITS = {
  nombreMin: registrationProps.nombre.minLength,
  nombreMax: registrationProps.nombre.maxLength,
  apellidoMin: registrationProps.apellido.minLength,
  apellidoMax: registrationProps.apellido.maxLength,
  emailMin: registrationProps.email.minLength,
  emailMax: registrationProps.email.maxLength,
  emailPattern: new RegExp(registrationProps.email.pattern),
  programaInteresMax: registrationProps.programaInteres.maxLength,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMax: 128,
} as const;

export function isValidRegistrationId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= REGISTRATION_LIMITS.idMax &&
    REGISTRATION_LIMITS.idPattern.test(id)
  );
}

export function validateRegistrationInput(input: RegistrationInput): {
  valid: boolean;
  errors: Partial<Record<'nombre' | 'apellido' | 'email' | 'usaGlp1', string>>;
  payload?: RegistrationPayload;
} {
  const errors: Partial<
    Record<'nombre' | 'apellido' | 'email' | 'usaGlp1', string>
  > = {};

  const nombre = input.nombre.trim().slice(0, REGISTRATION_LIMITS.nombreMax);
  const apellido = input.apellido.trim().slice(0, REGISTRATION_LIMITS.apellidoMax);
  const email = input.email.trim().toLowerCase().slice(0, REGISTRATION_LIMITS.emailMax);
  const programaInteres = input.programaInteres
    .trim()
    .slice(0, REGISTRATION_LIMITS.programaInteresMax);

  if (nombre.length < REGISTRATION_LIMITS.nombreMin) {
    errors.nombre = 'Ingresá tu nombre.';
  }
  if (apellido.length < REGISTRATION_LIMITS.apellidoMin) {
    errors.apellido = 'Ingresá tu apellido.';
  }
  if (
    email.length < REGISTRATION_LIMITS.emailMin ||
    !REGISTRATION_LIMITS.emailPattern.test(email)
  ) {
    errors.email = 'Ingresá un correo electrónico válido.';
  }
  if (input.usaGlp1 !== 'si' && input.usaGlp1 !== 'no') {
    errors.usaGlp1 = 'Indicá si usás medicación GLP1.';
  }

  if (Object.keys(errors).length > 0 || (input.usaGlp1 !== 'si' && input.usaGlp1 !== 'no')) {
    return {valid: false, errors};
  }

  return {
    valid: true,
    errors: {},
    payload: {
      nombre,
      apellido,
      email,
      usaGlp1: input.usaGlp1,
      origen: input.origen,
      programaInteres,
      estado: 'pendiente',
    },
  };
}

export type RegistrationFilter =
  | 'todos'
  | 'guia_glp1'
  | 'lista_espera'
  | 'glp1_si';

export function filterRegistrations(
  items: RegistrationRecord[],
  filter: RegistrationFilter,
): RegistrationRecord[] {
  if (filter === 'guia_glp1') {
    return items.filter((item) => item.origen === 'guia_glp1');
  }
  if (filter === 'lista_espera') {
    return items.filter((item) => item.origen === 'lista_espera');
  }
  if (filter === 'glp1_si') {
    return items.filter((item) => item.usaGlp1 === 'si');
  }
  return items;
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function buildRegistrationsCsv(items: RegistrationRecord[]): string {
  const header = [
    'Nombre',
    'Apellido',
    'Email',
    'Usuario GLP1',
    'Origen',
    'Programa de interés',
    'Estado envío',
    'Fecha de registro',
  ];

  const rows = items.map((item) => [
    item.nombre,
    item.apellido,
    item.email,
    item.usaGlp1 === 'si' ? 'Sí' : 'No',
    item.origen === 'guia_glp1' ? 'Guía Fiestas GLP1' : 'Lista de espera',
    item.programaInteres || '-',
    item.estado === 'enviado' ? 'Enviado' : 'Pendiente',
    item.createdAtIso,
  ]);

  const csvBody = [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  // UTF-8 BOM for clean Spanish accent rendering in Excel
  return `\uFEFF${csvBody}`;
}
