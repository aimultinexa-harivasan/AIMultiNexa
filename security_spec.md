# AIMultiNexa Firestore Security Specification

## 1. Data Invariants
1. Public catalog collections (`modules`, `paths`, `courses`, `lessons`, `path_lessons`, `projects`, `posts`) allow unauthenticated reads strictly when `resource.data.published == true`. Only verified admins can write or read unpublished drafts.
2. User profiles (`profiles/{uid}`) store PII (`email`). Reads are restricted to `uid == request.auth.uid` or verified admin.
3. Users cannot assign or escalate their own `role` (`role` must remain `'learner'` on create and is immutable by non-admins on update).
4. `enrollments` and `lesson_progress` are strictly scoped to `resource.data.userId == request.auth.uid` (or admin). List queries enforce `resource.data.userId == request.auth.uid`.
5. `assistant_usage` is readable by owner or admin, and writable only by admin (server-enforced quota in Phase 5).
6. Document IDs match `^[a-zA-Z0-9_\-]+$` with max length 128.
7. Every string and bounded array enforces explicit size limits to prevent resource exhaustion.
8. Timestamp fields (`createdAt`, `updatedAt`) strictly verify `request.time` on create and update.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail)
1. **Self-Role Escalation (Create):** `profiles/u1` with `{ uid: "u1", role: "admin", ... }` -> PERMISSION_DENIED.
2. **Self-Role Escalation (Update):** `profiles/u1` updating `affectedKeys: ["role"]` -> PERMISSION_DENIED.
3. **Ghost Shadow Field:** `profiles/u1` adding `{ isVerified: true }` -> PERMISSION_DENIED.
4. **Cross-User Profile Read (PII Leak):** User `u2` reading `profiles/u1` -> PERMISSION_DENIED.
5. **Unverified Admin Spoof:** Token email equals `aimultinexa@gmail.com` with `email_verified: false` writing `modules/mod-01` -> PERMISSION_DENIED.
6. **Non-Admin Curriculum Write:** Regular learner creating `paths/fake-path` -> PERMISSION_DENIED.
7. **Unpublished Draft Read:** Anonymous user reading `posts/draft-1` where `published == false` -> PERMISSION_DENIED.
8. **ID Poisoning:** Creating `enrollments/` with a 500-char ID or invalid characters (`../bad`) -> PERMISSION_DENIED.
9. **Spoofed Owner Enrollment:** User `u2` creating `enrollments/e1` with `userId: "u1"` -> PERMISSION_DENIED.
10. **Blanket List Scraping:** User `u2` querying `lesson_progress` without scoping to `userId == u2` -> PERMISSION_DENIED.
11. **Value Poisoning:** User `u1` updating `lesson_progress/p1` with `completed: "yes"` (non-boolean) -> PERMISSION_DENIED.
12. **Client Timestamp Forgery:** User `u1` creating `enrollments/e1` with backdated `createdAt` != `request.time` -> PERMISSION_DENIED.
