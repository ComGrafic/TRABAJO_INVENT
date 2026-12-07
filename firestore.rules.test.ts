/**
 * Firestore Security Rules Test Specification (Dirty Dozen Adversarial Suite)
 * Verifies all 12 adversarial payloads defined in security_spec.md against firestore.rules.
 */
export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated read/write on /users/u1 or /assets/a1', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified email user creating /users/u1', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Non-admin creating /users/u2 with role admin and Aprobado', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Non-admin escalating estado to Aprobado via update', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Non-admin reading another user PII at /users/u1/private/info', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Shadow update injecting ghost field isSuperAdmin', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Oversized or malformed document ID poisoning', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Spoofing ownerUid on asset create', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Client-forged timestamp bypassing request.time', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Operativo mutating asset in terminal state Dado de baja', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Non-admin issuing unscoped list query on /users', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Orphan write to /users/u2/private/info without parent /users/u2', expected: 'PERMISSION_DENIED' },
] as const;
