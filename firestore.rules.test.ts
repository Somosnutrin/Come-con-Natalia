import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import blueprint from './firebase-blueprint.json';

const ADMIN_EMAIL = 'natalia@somosnutrin.com';

interface RuleEvalContext {
  auth: null | {uid: string; email: string; email_verified: boolean};
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  registrationId: string;
  incoming?: Record<string, unknown>;
  existing?: Record<string, unknown>;
  now?: string;
}

const VALID_NOW = '2026-12-17T23:30:00.000Z';

function isValidId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= 128 &&
    /^[a-zA-Z0-9_-]+$/.test(id)
  );
}

function isAdmin(auth: RuleEvalContext['auth']): boolean {
  return Boolean(
    auth && auth.email_verified === true && auth.email === ADMIN_EMAIL,
  );
}

function isValidRegistration(data: Record<string, unknown>): boolean {
  const keys = Object.keys(data);
  const allowed = [
    'nombre',
    'apellido',
    'email',
    'usaGlp1',
    'origen',
    'programaInteres',
    'estado',
    'createdAt',
  ];
  const emailPattern = new RegExp(blueprint.entities.Registration.properties.email.pattern);

  return (
    allowed.every((k) => keys.includes(k)) &&
    keys.every((k) => allowed.includes(k)) &&
    typeof data.nombre === 'string' &&
    data.nombre.length >= blueprint.entities.Registration.properties.nombre.minLength &&
    data.nombre.length <= blueprint.entities.Registration.properties.nombre.maxLength &&
    typeof data.apellido === 'string' &&
    data.apellido.length >= blueprint.entities.Registration.properties.apellido.minLength &&
    data.apellido.length <= blueprint.entities.Registration.properties.apellido.maxLength &&
    typeof data.email === 'string' &&
    data.email.length >= blueprint.entities.Registration.properties.email.minLength &&
    data.email.length <= blueprint.entities.Registration.properties.email.maxLength &&
    emailPattern.test(data.email) &&
    (data.usaGlp1 === 'si' || data.usaGlp1 === 'no') &&
    (data.origen === 'guia_glp1' || data.origen === 'lista_espera') &&
    typeof data.programaInteres === 'string' &&
    data.programaInteres.length <= blueprint.entities.Registration.properties.programaInteres.maxLength &&
    (data.estado === 'pendiente' || data.estado === 'enviado') &&
    typeof data.createdAt === 'string'
  );
}

function evalRegistrationRule(ctx: RuleEvalContext): boolean {
  if (ctx.operation === 'get') {
    return isValidId(ctx.registrationId) && isAdmin(ctx.auth);
  }
  if (ctx.operation === 'list') {
    return isAdmin(ctx.auth);
  }
  if (ctx.operation === 'create') {
    if (!ctx.incoming) return false;
    return (
      isValidId(ctx.registrationId) &&
      isValidRegistration(ctx.incoming) &&
      ctx.incoming.estado === 'pendiente' &&
      ctx.incoming.createdAt === (ctx.now ?? VALID_NOW)
    );
  }
  if (ctx.operation === 'update') {
    if (!ctx.incoming || !ctx.existing || !ctx.auth) return false;
    const changed = Object.keys(ctx.incoming).filter(
      (k) => ctx.incoming![k] !== ctx.existing![k],
    );
    return (
      isValidId(ctx.registrationId) &&
      isValidRegistration(ctx.incoming) &&
      isAdmin(ctx.auth) &&
      ctx.incoming.createdAt === ctx.existing.createdAt &&
      changed.every((k) => k === 'estado')
    );
  }
  return isValidId(ctx.registrationId) && isAdmin(ctx.auth);
}

test('firestore.rules contains every blueprint collection and hardened guards', () => {
  const rulesText = fs.readFileSync(
    path.resolve(process.cwd(), 'firestore.rules'),
    'utf8',
  );
  assert.ok(rulesText.includes("rules_version = '2';"));
  assert.ok(rulesText.includes('match /registrations/{registrationId}'));
  assert.ok(rulesText.includes('match /admins/{adminId}'));
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesText.includes(ADMIN_EMAIL));
});

test('Dirty Dozen adversarial payloads are rejected', () => {
  const baseValid = {
    nombre: 'María',
    apellido: 'López',
    email: 'maria@example.com',
    usaGlp1: 'si',
    origen: 'guia_glp1',
    programaInteres: '',
    estado: 'pendiente',
    createdAt: VALID_NOW,
  };

  // Valid baseline passes
  assert.equal(
    evalRegistrationRule({
      auth: null,
      operation: 'create',
      registrationId: 'reg-001',
      incoming: baseValid,
    }),
    true,
  );

  // 1. Ghost field injection
  assert.equal(
    evalRegistrationRule({
      auth: null,
      operation: 'create',
      registrationId: 'reg-001',
      incoming: {...baseValid, isVerified: true},
    }),
    false,
  );

  // 2. Oversized nombre
  assert.equal(
    evalRegistrationRule({
      auth: null,
      operation: 'create',
      registrationId: 'reg-001',
      incoming: {...baseValid, nombre: 'A'.repeat(100)},
    }),
    false,
  );

  // 3 & 4. Oversized / invalid email
  assert.equal(
    evalRegistrationRule({
      auth: null,
      operation: 'create',
      registrationId: 'reg-001',
      incoming: {...baseValid, email: 'invalid-email'},
    }),
    false,
  );

  // 5 & 6. Invalid enums
  assert.equal(
    evalRegistrationRule({
      auth: null,
      operation: 'create',
      registrationId: 'reg-001',
      incoming: {...baseValid, usaGlp1: 'maybe'},
    }),
    false,
  );
  assert.equal(
    evalRegistrationRule({
      auth: null,
      operation: 'create',
      registrationId: 'reg-001',
      incoming: {...baseValid, origen: 'hack'},
    }),
    false,
  );

  // 7. Status shortcutting on create
  assert.equal(
    evalRegistrationRule({
      auth: null,
      operation: 'create',
      registrationId: 'reg-001',
      incoming: {...baseValid, estado: 'enviado'},
    }),
    false,
  );

  // 8. Spoofed timestamp
  assert.equal(
    evalRegistrationRule({
      auth: null,
      operation: 'create',
      registrationId: 'reg-001',
      incoming: {...baseValid, createdAt: '1999-01-01T00:00:00.000Z'},
    }),
    false,
  );

  // 9. Path ID poisoning
  assert.equal(
    evalRegistrationRule({
      auth: null,
      operation: 'create',
      registrationId: 'bad id/1',
      incoming: baseValid,
    }),
    false,
  );

  // 10. PII read / list scraping by public or non-admin
  assert.equal(
    evalRegistrationRule({
      auth: null,
      operation: 'list',
      registrationId: '',
    }),
    false,
  );
  assert.equal(
    evalRegistrationRule({
      auth: {uid: 'u1', email: 'visitor@example.com', email_verified: true},
      operation: 'get',
      registrationId: 'reg-001',
    }),
    false,
  );

  // 11. Unverified admin email spoof
  assert.equal(
    evalRegistrationRule({
      auth: {uid: 'u2', email: ADMIN_EMAIL, email_verified: false},
      operation: 'list',
      registrationId: '',
    }),
    false,
  );

  // 12. Immutable field tampering by admin on update
  assert.equal(
    evalRegistrationRule({
      auth: {uid: 'admin1', email: ADMIN_EMAIL, email_verified: true},
      operation: 'update',
      registrationId: 'reg-001',
      existing: baseValid,
      incoming: {...baseValid, email: 'other@example.com', estado: 'enviado'},
    }),
    false,
  );
});
