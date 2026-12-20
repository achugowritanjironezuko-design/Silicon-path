# Silicon Path — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}` (profile, `quizAnswers`, `projects`) is readable and writable exclusively by the authenticated, email-verified user whose `request.auth.uid == userId` and `data.ownerId == userId`.
2. **Master Gate Parent Sync**: No `quizAnswers` or `projects` document can be created unless the parent `/users/{userId}` profile document exists.
3. **Zero PII in Profiles**: Email addresses are managed strictly by Firebase Auth and never written to Firestore profile documents.
4. **Bounded Payloads**: All strings enforce exact min/max length bounds; `completedLessonIds` <= 24, `exploredSimulations` <= 4, `skills` <= 8.
5. **Immutable Identity & Timestamps**: `ownerId`, `createdAt`, and `lessonId` cannot change after creation; `createdAt` and `updatedAt` must equal `request.time`.
6. **Exact Key Allowlists**: Every `create` enforces both `hasAll` and `hasOnly`; every `update` enforces `isValid[Entity]()` and `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated read of `/users/alice`** -> Must return `PERMISSION_DENIED`.
2. **Unverified email write to `/users/alice`** (`email_verified: false`) -> Must return `PERMISSION_DENIED`.
3. **Identity spoofing on create**: Alice creates `/users/alice` with `ownerId: "bob"` -> `PERMISSION_DENIED`.
4. **Cross-user read**: Bob reads `/users/alice/projects/p1` -> `PERMISSION_DENIED`.
5. **Shadow field injection on create**: Alice creates `/users/alice` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
6. **Shadow field injection on update**: Alice updates `/users/alice/projects/p1` adding `verified: true` -> `PERMISSION_DENIED`.
7. **Orphaned subcollection create**: Alice creates `/users/alice/projects/p1` when `/users/alice` does not exist -> `PERMISSION_DENIED`.
8. **ID poisoning**: Document ID longer than 128 chars or containing spaces/slashes (`bad id!`) -> `PERMISSION_DENIED`.
9. **Grade boundary bypass**: Creating project with `grade: 15` or `grade: 2` -> `PERMISSION_DENIED`.
10. **Invalid enum track**: Creating project with `track: "crypto"` -> `PERMISSION_DENIED`.
11. **Array flooding**: Sending `skills` with 12 entries (max 8) or `completedLessonIds` with 50 entries (max 24) -> `PERMISSION_DENIED`.
12. **Client-spoofed timestamp**: Writing `updatedAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` (`request.time`) -> `PERMISSION_DENIED`.
