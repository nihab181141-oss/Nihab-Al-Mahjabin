# Photography Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Public Read Without PII**: Both `/categories/{categoryId}` and `/photos/{photoId}` contain exclusively public portfolio media metadata (no emails, UIDs, phone numbers, or personal PII) so public visitors can browse and filter the photography gallery safely.
2. **Single Verified Administrator Gate**: All mutations (`create`, `update`, `delete`) on `/categories`, `/photos`, and `/photographyMeta`, plus reads on `/photographyMeta`, require `request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'nihabalmahjabin@gmail.com'`.
3. **Referential Integrity**: Every document in `/photos/{photoId}` MUST reference an existing `/categories/$(incoming().categoryId)` document at `create` time and whenever `categoryId` changes on `update`.
4. **Immutable Creation Timestamp & Server Time Authority**: `createdAt` and `updatedAt` MUST equal `request.time` on `create`, and on `update` `createdAt` MUST remain identical to `existing().createdAt` while `updatedAt == request.time`.
5. **Strict Key & Bounds Enforcement**: No shadow/unknown fields (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update), strict string lengths, valid HTTPS/HTTP image URLs (`^https?://.+`), valid category slugs, and hardened ID syntax (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)

1. Unauthenticated `create` on `/photos/photo-1` with valid schema -> Denied (`!isAdmin()`).
2. Signed-in non-admin Google user (`other@gmail.com`, verified) attempting `create` on `/categories/cat-1` -> Denied (`email != 'nihabalmahjabin@gmail.com'`).
3. Unverified email spoofing (`nihabalmahjabin@gmail.com` with `email_verified: false`) attempting `update` on `/photos/photo-1` -> Denied (`email_verified != true`).
4. Admin attempting `create` on `/photos/photo-1` with an extra shadow field `featuredSecret: true` -> Denied (`keys().hasOnly(...)`).
5. Admin attempting `update` on `/photos/photo-1` altering immutable `createdAt` -> Denied (`incoming().createdAt == existing().createdAt`).
6. Admin attempting `create` on `/photos/photo-1` with client-forged `createdAt` (`Timestamp.fromMillis(0)`) -> Denied (`incoming().createdAt == request.time`).
7. Admin attempting `create` on `/photos/photo-1` with non-existent `categoryId: 'ghost-cat'` -> Denied (`exists(/categories/ghost-cat)`).
8. Admin attempting `create` on `/photos/photo-1` with XSS `imageUrl: 'javascript:alert(1)'` or `data:image/png;base64,...` -> Denied (`imageUrl.matches('^https?://.+')`).
9. Admin attempting `create` on `/photos/invalid$id!` with poisoned document ID -> Denied (`isValidId(photoId)`).
10. Admin attempting `create` on `/categories/cat-1` with uppercase/invalid slug `'Nature Photos!'` -> Denied (`slug.matches('^[a-z0-9]+(?:-[a-z0-9]+)*$')`).
11. Unauthenticated or non-admin user attempting `get` or `list` on `/photographyMeta/init` -> Denied (`isAdmin()` + `allow list: if false`).
12. Any user attempting `create` or `update` on an unmapped collection `/users/hacker` -> Denied by global catch-all deny rule.
