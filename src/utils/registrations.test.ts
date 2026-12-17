import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRegistrationsCsv,
  filterRegistrations,
  isValidRegistrationId,
  REGISTRATION_LIMITS,
  validateRegistrationInput,
  type RegistrationRecord,
} from './registrations';

test('validateRegistrationInput accepts valid data and normalizes email', () => {
  const res = validateRegistrationInput({
    nombre: '  Lucía ',
    apellido: ' Fernández ',
    email: ' LucIA@Example.COM ',
    usaGlp1: 'si',
    origen: 'guia_glp1',
    programaInteres: '',
  });
  assert.equal(res.valid, true);
  assert.deepEqual(res.payload, {
    nombre: 'Lucía',
    apellido: 'Fernández',
    email: 'lucia@example.com',
    usaGlp1: 'si',
    origen: 'guia_glp1',
    programaInteres: '',
    estado: 'pendiente',
  });
});

test('validateRegistrationInput enforces required nombre, apellido, email, and GLP1 choice', () => {
  const res = validateRegistrationInput({
    nombre: '',
    apellido: '  ',
    email: 'no-es-mail',
    usaGlp1: '',
    origen: 'lista_espera',
    programaInteres: 'Diabetes tipo 2',
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.nombre);
  assert.ok(res.errors.apellido);
  assert.ok(res.errors.email);
  assert.ok(res.errors.usaGlp1);
});

test('validateRegistrationInput truncates strings to blueprint maxLength limits', () => {
  const res = validateRegistrationInput({
    nombre: 'A'.repeat(120),
    apellido: 'B'.repeat(120),
    email: 'test@example.com',
    usaGlp1: 'no',
    origen: 'lista_espera',
    programaInteres: 'P'.repeat(150),
  });
  assert.equal(res.valid, true);
  assert.equal(res.payload?.nombre.length, REGISTRATION_LIMITS.nombreMax);
  assert.equal(res.payload?.apellido.length, REGISTRATION_LIMITS.apellidoMax);
  assert.equal(
    res.payload?.programaInteres.length,
    REGISTRATION_LIMITS.programaInteresMax,
  );
});

test('isValidRegistrationId validates safe document IDs', () => {
  assert.equal(isValidRegistrationId('a1b2c3-d4e5_f6'), true);
  assert.equal(isValidRegistrationId('bad/id'), false);
  assert.equal(isValidRegistrationId('bad id'), false);
  assert.equal(isValidRegistrationId('x'.repeat(200)), false);
});

test('filterRegistrations and buildRegistrationsCsv work cleanly', () => {
  const items: RegistrationRecord[] = [
    {
      id: '1',
      nombre: 'Ana',
      apellido: 'Pérez',
      email: 'ana@test.com',
      usaGlp1: 'si',
      origen: 'guia_glp1',
      programaInteres: 'Obesidad y GLP1/GIP',
      estado: 'pendiente',
      createdAtIso: '2026-12-17T20:00:00.000Z',
    },
    {
      id: '2',
      nombre: 'Juan',
      apellido: 'Gómez',
      email: 'juan@test.com',
      usaGlp1: 'no',
      origen: 'lista_espera',
      programaInteres: 'Diabetes tipo 1 y conteo de hidratos',
      estado: 'enviado',
      createdAtIso: '2026-12-17T21:00:00.000Z',
    },
  ];

  assert.equal(filterRegistrations(items, 'todos').length, 2);
  assert.equal(filterRegistrations(items, 'guia_glp1').length, 1);
  assert.equal(filterRegistrations(items, 'lista_espera').length, 1);
  assert.equal(filterRegistrations(items, 'glp1_si').length, 1);

  const csv = buildRegistrationsCsv(items);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"Nombre","Apellido","Email","Usuario GLP1"'));
  assert.ok(csv.includes('"Ana","Pérez","ana@test.com","Sí"'));
});
