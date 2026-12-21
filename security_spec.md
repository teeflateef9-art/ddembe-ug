# Ddembe Security Specification & Data Invariants

## Data Invariants
1. **Strict Owner Isolation (PII Protection)**: Every document under `/users/{userId}/...` belongs exclusively to `userId` (`request.auth.uid`). No authenticated user may read, list, create, update, or delete another user's contacts, recordings, SOS alerts, or safety profile.
2. **Verified Accounts Only**: All authenticated writes and reads require `request.auth != null && request.auth.token.email_verified == true`.
3. **Immutable Ownership & Timestamps**: `ownerId` must equal `request.auth.uid` on create and never change on update. `createdAt` must equal `request.time` on create and remain immutable on update. `updatedAt` must equal `request.time`.
4. **No Shadow Fields or Oversized Strings**: Every entity enforces `hasAll` + `hasOnly` on create, `affectedKeys().hasOnly()` on update, and explicit `.size()` limits on every string and array.
5. **Bounded Document IDs**: Single-document operations validate IDs against `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
6. **Append-Only Alert Logs**: SOS alert logs cannot be edited once created (prevents tampering with emergency timestamps/coordinates).

## Dirty Dozen Attack Payloads (All Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/alice/contacts/cnt_1`.
2. Authenticated user `bob` reading `/users/alice/contacts/cnt_1`.
3. Authenticated user `alice` creating a contact with `ownerId: "bob"`.
4. Unverified email user creating `/users/alice/contacts/cnt_1`.
5. Creating a contact with an extra shadow field `isAdmin: true`.
6. Creating a contact with invalid phone string `"not-a-phone-abc"` or 200-char phone.
7. Updating a contact's `ownerId` or `createdAt`.
8. Updating a recording with a 1MB `notes` payload.
9. Creating a recording with negative `durationSec: -10`.
10. Creating a profile with `completedSteps` array containing 200 elements (exceeds cap 80).
11. Listing `/users/alice/contacts` without matching owner (`bob` listing `alice`'s collection).
12. Updating an SOS alert log after creation (tamper attempt).
