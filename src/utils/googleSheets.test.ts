import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildNutrinSheetRows,
  NUTRIN_SHEET_TITLE,
  quoteSheetTabName,
} from './googleSheets';
import type {RegistrationRecord} from './registrations';

test('buildNutrinSheetRows formats header and Spanish registration rows', () => {
  const items: RegistrationRecord[] = [
    {
      id: 'reg-1',
      nombre: 'Sofía',
      apellido: 'Martínez',
      email: 'sofia@example.com',
      usaGlp1: 'si',
      origen: 'guia_glp1',
      programaInteres: '',
      estado: 'pendiente',
      createdAtIso: '2026-12-17T23:00:00.000Z',
    },
  ];

  const rows = buildNutrinSheetRows(items);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], [
    'Nombre',
    'Apellido',
    'Mail',
    'Usuario GLP1',
    'Solicitud',
    'Programa de interés',
    'Estado envío PDF',
    'Fecha de registro',
  ]);
  assert.equal(rows[1][0], 'Sofía');
  assert.equal(rows[1][2], 'sofia@example.com');
  assert.equal(rows[1][3], 'Sí');
  assert.equal(rows[1][4], 'Guía Fiestas GLP1');
  assert.equal(rows[1][5], '-');
  assert.equal(rows[1][6], 'Pendiente');
});

test('quoteSheetTabName safely escapes quotes and preserves title', () => {
  assert.equal(quoteSheetTabName('Hoja 1'), "'Hoja 1'");
  assert.equal(quoteSheetTabName("Datos 'Nutrin'"), "'Datos ''Nutrin'''");
  assert.equal(NUTRIN_SHEET_TITLE, 'Registros Nutrin · Natalia Sandoval');
});
