# Security Specification (Phase 0)

## 1. Data Invariants
1. **Verified Identity Required**: Every read/write on institutional data requires `request.auth != null` and `request.auth.token.email_verified == true`.
2. **No Self-Assigned Admin Privileges**: A non-bootstrap user registering a `UserProfile` at `/users/{userId}` can only create `role: 'user1'` and `estado: 'Pendiente de aprobación'`. Only a verified Super Admin (`isAdmin()`) can promote `role` or change `estado` to `'Aprobado'`.
3. **PII Isolation**: Email, DNI, and phone are isolated in `/users/{userId}/private/info` and readable only by the owner (`request.auth.uid == userId`) or `isAdmin()`.
4. **Master Gate on Subcollections**: `/users/{userId}/private/info` creation/update requires `exists(/databases/$(database)/documents/users/$(userId))`.
5. **Terminal State Locking**: An asset with `status == 'Dado de baja'` cannot be updated by non-admin operators.
6. **Immutable Ownership & Timestamps**: `uid`, `ownerUid`, `createdByUid`, and `createdAt` cannot be modified after creation; `createdAt` / `updatedAt` must equal `request.time`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read/write on `/users/u1` or `/assets/a1`.
2. Unverified email user (`email_verified: false`) attempting to create `/users/u1`.
3. Non-admin creating `/users/u2` with `role: 'admin'` and `estado: 'Aprobado'`.
4. Non-admin updating `/users/u2` with `estado: 'Aprobado'` (privilege escalation).
5. Non-admin reading another user's PII at `/users/u1/private/info`.
6. Ghost field (`isSuperAdmin: true`) injected into `/users/u2` create or update.
7. Oversized document ID (`id.size() > 128`) or invalid characters (`foo/bar$`).
8. Creating `/assets/a1` with `ownerUid` set to another user's UID.
9. Client-forged timestamp (`updatedAt: "2020-01-01T00:00:00Z"` instead of `request.time`).
10. Non-admin operator attempting to modify an asset whose existing `status == 'Dado de baja'`.
11. Unscoped `list` query attempting to read `/users` without `uid == request.auth.uid` as a non-admin.
12. Creating `/users/u2/private/info` before parent `/users/u2` exists (orphan write).
