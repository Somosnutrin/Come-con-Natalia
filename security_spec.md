# Security Specification — Base de Registros Nutrin (Natalia Sandoval)

## 1. Data Invariants

1. Every registration document in `/registrations/{registrationId}` MUST have a valid document ID (`^[a-zA-Z0-9_-]+$`, max 128 chars).
2. Every registration MUST contain the exact 8 allowed fields (`nombre`, `apellido`, `email`, `usaGlp1`, `origen`, `programaInteres`, `estado`, `createdAt`) — no extra or ghost fields.
3. String length ceilings are enforced symmetrically on client and Firestore rules (`nombre <= 80`, `apellido <= 80`, `email <= 160`, `programaInteres <= 100`).
4. `usaGlp1` MUST be strictly `'si'` or `'no'`; `origen` MUST be `'guia_glp1'` or `'lista_espera'`; `estado` MUST be `'pendiente'` at creation.
5. `createdAt` MUST equal `request.time` on `create` and remain immutable on `update`.
6. Personally Identifiable Information (`nombre`, `apellido`, `email`, `usaGlp1`) MUST NEVER be readable, listable, updatable, or deletable by unauthenticated visitors or non-admin users.
7. Admin privileges require `request.auth != null && request.auth.token.email_verified == true` AND either `request.auth.token.email == 'natalia@somosnutrin.com'` or membership in `/admins/{uid}`.

## 2. The "Dirty Dozen" Payloads

1. **Ghost Field Injection**: Adding `{ role: 'admin', isVerified: true }` on create -> REJECTED by `keys().hasOnly(...)`.
2. **Oversized Name DoS**: `nombre` with 1,000 characters -> REJECTED by `nombre.size() <= 80`.
3. **Oversized Email DoS**: `email` with 300 characters -> REJECTED by `email.size() <= 160`.
4. **Malformed Email**: `email: "not-an-email"` -> REJECTED by `email.matches(...)`.
5. **Invalid GLP1 Enum**: `usaGlp1: "tal vez"` -> REJECTED by `usaGlp1 in ['si', 'no']`.
6. **Invalid Origin Enum**: `origen: "admin_panel"` -> REJECTED by `origen in ['guia_glp1', 'lista_espera']`.
7. **Status Shortcutting on Create**: `estado: "enviado"` on initial submission -> REJECTED by `incoming().estado == 'pendiente'`.
8. **Spoofed Timestamp**: Client-supplied past/future `createdAt` -> REJECTED by `incoming().createdAt == request.time`.
9. **Path ID Poisoning**: Document ID containing `/` or spaces or >128 chars -> REJECTED by `isValidId(registrationId)`.
10. **PII Read / List Scraping**: Anonymous or non-admin `get`/`list` on `/registrations` -> REJECTED by `isAdmin()`.
11. **Unverified Admin Email Spoof**: User with `email == 'natalia@somosnutrin.com'` and `email_verified == false` -> REJECTED by `email_verified == true`.
12. **Immutable Field Tampering on Update**: Admin updating `email` or `createdAt` -> REJECTED by `affectedKeys().hasOnly(['estado']) && incoming().createdAt == existing().createdAt`.
