/**
 * Security rules verification checklist for Silicon Path (Phase 0 TDD spec).
 * Intended to run against the Firebase Firestore Rules emulator when installed.
 */
export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated read of /users/alice', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email write to /users/alice', expected: 'PERMISSION_DENIED' },
  { name: 'Identity spoofing: ownerId != request.auth.uid', expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user read: bob reads /users/alice/projects/p1', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field injection on profile create (isAdmin: true)', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field injection on project update (verified: true)', expected: 'PERMISSION_DENIED' },
  { name: 'Orphaned project create without parent /users/alice', expected: 'PERMISSION_DENIED' },
  { name: 'ID poisoning: invalid chars or >128 char document ID', expected: 'PERMISSION_DENIED' },
  { name: 'Grade boundary bypass (grade: 15 or grade: 2)', expected: 'PERMISSION_DENIED' },
  { name: 'Invalid enum track value', expected: 'PERMISSION_DENIED' },
  { name: 'Array flooding (skills > 8, completedLessonIds > 24)', expected: 'PERMISSION_DENIED' },
  { name: 'Client-spoofed updatedAt timestamp != request.time', expected: 'PERMISSION_DENIED' },
] as const;
