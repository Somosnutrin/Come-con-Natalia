import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {siteConfig} from '../config';
import {
  buildConsultaWhatsappMessage,
  buildMailtoUrl,
  buildWhatsappUrl,
  formatMatriculaLabel,
  resolvePublicImagePath,
} from './links';

test('buildConsultaWhatsappMessage customizes message by modality', () => {
  assert.equal(
    buildConsultaWhatsappMessage('base', 'presencial'),
    'Hola, quiero pedir un turno presencial en Neuquén con Natalia Sandoval',
  );
  assert.equal(
    buildConsultaWhatsappMessage('base', 'online'),
    'Hola, quiero pedir un turno por teleconsulta con Natalia Sandoval',
  );
  assert.equal(buildConsultaWhatsappMessage('base'), 'base');
});

test('buildWhatsappUrl formats digits and encodes message', () => {
  const url = buildWhatsappUrl(
    '+54 9 299 412-3456',
    'Hola, quiero pedir un turno con Natalia Sandoval',
  );
  assert.equal(
    url,
    'https://wa.me/5492994123456?text=Hola%2C%20quiero%20pedir%20un%20turno%20con%20Natalia%20Sandoval',
  );
});

test('buildMailtoUrl builds encoded mailto link', () => {
  const url = buildMailtoUrl(
    'natalia@somosnutrin.com',
    'Derivación médica · Natalia Sandoval',
  );
  assert.equal(
    url,
    'mailto:natalia@somosnutrin.com?subject=Derivaci%C3%B3n%20m%C3%A9dica%20%C2%B7%20Natalia%20Sandoval',
  );
});

test('resolvePublicImagePath respects /natalia/ base path', () => {
  assert.equal(
    resolvePublicImagePath('natalia-cocina.jpg', '/natalia/'),
    '/natalia/img/natalia-cocina.jpg',
  );
  assert.equal(
    resolvePublicImagePath('/cocina-pan.jpg', '/natalia'),
    '/natalia/img/cocina-pan.jpg',
  );
  assert.equal(
    resolvePublicImagePath('/assets/aistudio/ejemplo.png', '/natalia/'),
    '/natalia/assets/aistudio/ejemplo.png',
  );
});

test('formatMatriculaLabel handles placeholder and numbers cleanly', () => {
  assert.equal(formatMatriculaLabel('[completar]'), 'Matrícula [completar]');
  assert.equal(formatMatriculaLabel('MP 1234'), 'Matrícula MP 1234');
  assert.equal(formatMatriculaLabel('Matrícula 555'), 'Matrícula 555');
});

test('siteConfig adheres to editorial voice and length rules', () => {
  const sobreMiWords = siteConfig.sobreMi.parrafos
    .join(' ')
    .trim()
    .split(/\s+/).length;
  assert.ok(
    sobreMiWords <= 90,
    `Sobre mí debe tener máximo 90 palabras (actual: ${sobreMiWords})`,
  );

  const fullText = JSON.stringify(siteConfig).toLowerCase();
  const forbidden = [
    'alimentos prohibidos',
    'sin esfuerzo',
    'azúcar es veneno',
    'tu médico se equivoca',
    '!!',
  ];
  for (const term of forbidden) {
    assert.ok(
      !fullText.includes(term),
      `El texto de configuración no debe contener "${term}"`,
    );
  }

  assert.equal(siteConfig.whatsapp, '5492994628300');
  assert.ok(siteConfig.consultas.direccion.includes('Candelaria 50'));
  assert.ok(!/\bpaz\b/i.test(fullText));
  assert.ok(!fullText.includes('[confirmar cuáles]'));
});

test('index.html has es-AR, exact 155-char meta description, and Schema.org Person', () => {
  const html = fs.readFileSync(
    path.resolve(process.cwd(), 'index.html'),
    'utf8',
  );
  assert.ok(html.includes('lang="es-AR"'));
  const descMatch = html.match(/name="description"\s+content="([^"]+)"/);
  assert.ok(descMatch, 'Debe existir meta description');
  assert.equal(
    descMatch[1].length,
    155,
    `Meta description debe tener 155 caracteres (actual: ${descMatch[1].length})`,
  );
  assert.ok(html.includes('"@type": "Person"'));
  assert.ok(html.includes('"jobTitle": "Nutricionista"'));
  assert.ok(html.includes('og-natalia.jpg'));
});
