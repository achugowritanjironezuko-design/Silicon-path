import { useCallback, useEffect, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { OperationType, handleFirestoreError } from '../lib/firestoreError';
import {
  EngineerRole,
  GradeLevel,
  PortfolioEntry,
  SimulationId,
  StudentProgressState,
  TrackId,
} from '../types';

const STORAGE_KEY = 'silicon_path_progress_v1';

const VALID_TRACKS: TrackId[] = [
  'math-physics',
  'graphics',
  'parallel-cuda',
  'ai-tensor',
  'robotics-hardware',
];

const DEFAULT_STATE: StudentProgressState = {
  specialization: null,
  activeGrade: 5,
  completedLessonIds: [],
  quizScores: {},
  exploredSimulations: [],
  portfolioEntries: [
    {
      id: 'starter-pixel-grid',
      title: 'RGB Pixel Matrix Sketchbook',
      grade: 5,
      track: 'graphics',
      summary:
        'Mapped a 16×16 coordinate grid to RGB color values to understand how displays render images from numeric arrays.',
      referenceUrl: '',
      skills: ['Coordinates', 'RGB Arrays', 'Binary'],
      completedDate: '2026-09-14',
    },
  ],
  studentName: '',
};

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'item_1';
}

function clampGrade(grade: number): GradeLevel {
  const n = Math.round(grade);
  if (n < 5) return 5;
  if (n > 12) return 12;
  return n as GradeLevel;
}

function sanitizeUrl(url: string): string {
  const trimmed = url.trim().slice(0, 300);
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

function sanitizeSkills(skills: string[]): string[] {
  return skills
    .map((s) => s.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 8);
}

function sanitizeDate(dateStr: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? dateStr
    : new Date().toISOString().slice(0, 10);
}

function sanitizeTrack(track: string): TrackId {
  return VALID_TRACKS.includes(track as TrackId) ? (track as TrackId) : 'graphics';
}

function sanitizeSpecialization(spec: unknown): EngineerRole | null {
  if (spec === 'hardware' || spec === 'software') return spec;
  return null;
}

function toFirestoreSpecialization(spec: EngineerRole | null): 'hardware' | 'software' | 'undecided' {
  return spec === 'hardware' || spec === 'software' ? spec : 'undecided';
}

function loadInitialState(): StudentProgressState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
    return {
      specialization: sanitizeSpecialization(parsed.specialization),
      activeGrade:
        parsed.activeGrade && parsed.activeGrade >= 5 && parsed.activeGrade <= 12
          ? clampGrade(parsed.activeGrade)
          : DEFAULT_STATE.activeGrade,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds.slice(0, 40)
        : DEFAULT_STATE.completedLessonIds,
      quizScores:
        parsed.quizScores && typeof parsed.quizScores === 'object'
          ? parsed.quizScores
          : DEFAULT_STATE.quizScores,
      exploredSimulations: Array.isArray(parsed.exploredSimulations)
        ? parsed.exploredSimulations.slice(0, 5)
        : DEFAULT_STATE.exploredSimulations,
      portfolioEntries: Array.isArray(parsed.portfolioEntries)
        ? parsed.portfolioEntries
        : DEFAULT_STATE.portfolioEntries,
      studentName: typeof parsed.studentName === 'string' ? parsed.studentName.slice(0, 80) : '',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useProgressStore() {
  const [state, setState] = useState<StudentProgressState>(loadInitialState);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const nameTimerRef = useRef<number | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted browser contexts.
    }
  }, [state]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setSyncError(null);

      if (!nextUser) {
        setAuthReady(true);
        return;
      }

      if (!nextUser.emailVerified) {
        setSyncError('Please verify your email address before syncing to cloud storage.');
        setAuthReady(true);
        return;
      }

      setSyncing(true);
      const uid = nextUser.uid;
      const profilePath = `users/${uid}`;

      try {
        const profileRef = doc(db, 'users', uid);
        const profileSnap = await getDoc(profileRef);

        if (!profileSnap.exists()) {
          const local = stateRef.current;
          const displayName = (local.studentName || nextUser.displayName || '').slice(0, 80);
          await setDoc(profileRef, {
            ownerId: uid,
            studentName: displayName,
            specialization: toFirestoreSpecialization(local.specialization),
            activeGrade: clampGrade(local.activeGrade),
            completedLessonIds: local.completedLessonIds.slice(0, 40),
            exploredSimulations: local.exploredSimulations.slice(0, 5),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setState((prev) => ({ ...prev, studentName: displayName }));
        } else {
          const data = profileSnap.data();
          const quizPath = `users/${uid}/quizAnswers`;
          const projectsPath = `users/${uid}/projects`;

          let quizScores: Record<string, { selectedIndex: number; correct: boolean }> = {};
          try {
            const quizSnap = await getDocs(
              query(collection(db, 'users', uid, 'quizAnswers'), where('ownerId', '==', uid), limit(50)),
            );
            quizSnap.forEach((d) => {
              const qData = d.data();
              if (typeof qData.selectedIndex === 'number' && typeof qData.correct === 'boolean') {
                quizScores[d.id] = {
                  selectedIndex: qData.selectedIndex,
                  correct: qData.correct,
                };
              }
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, quizPath);
          }

          let portfolioEntries: PortfolioEntry[] = [];
          try {
            const projSnap = await getDocs(
              query(collection(db, 'users', uid, 'projects'), where('ownerId', '==', uid), limit(50)),
            );
            projSnap.forEach((d) => {
              const pData = d.data();
              portfolioEntries.push({
                id: d.id,
                title: String(pData.title ?? ''),
                grade: clampGrade(Number(pData.grade ?? 5)),
                track: sanitizeTrack(String(pData.track ?? 'graphics')),
                summary: String(pData.summary ?? ''),
                referenceUrl: String(pData.referenceUrl ?? ''),
                skills: Array.isArray(pData.skills) ? pData.skills.map(String) : [],
                completedDate: String(pData.completedDate ?? ''),
              });
            });
            portfolioEntries.sort((a, b) => b.completedDate.localeCompare(a.completedDate));
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, projectsPath);
          }

          const remoteSpec = sanitizeSpecialization(data.specialization);
          const mergedSpec = remoteSpec ?? stateRef.current.specialization;

          setState({
            specialization: mergedSpec,
            activeGrade: clampGrade(Number(data.activeGrade ?? 5)),
            studentName: String(data.studentName ?? ''),
            completedLessonIds: Array.isArray(data.completedLessonIds)
              ? data.completedLessonIds.map(String).slice(0, 40)
              : [],
            exploredSimulations: Array.isArray(data.exploredSimulations)
              ? (data.exploredSimulations.map(String).slice(0, 5) as SimulationId[])
              : [],
            quizScores,
            portfolioEntries,
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, profilePath);
      } finally {
        setSyncing(false);
        setAuthReady(true);
      }
    });

    return () => {
      unsub();
      if (nameTimerRef.current) window.clearTimeout(nameTimerRef.current);
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setSyncError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setSyncError('Sign-in did not complete. Please allow pop-ups and try again.');
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    setSyncError(null);
    await firebaseSignOut(auth);
  }, []);

  const persistProfilePatch = useCallback(
    async (patch: Record<string, unknown>) => {
      const uid = auth.currentUser?.uid;
      if (!uid || !auth.currentUser?.emailVerified) return;
      const profilePath = `users/${uid}`;
      const local = stateRef.current;
      try {
        await setDoc(
          doc(db, 'users', uid),
          {
            ownerId: uid,
            studentName: local.studentName.slice(0, 80),
            specialization: toFirestoreSpecialization(local.specialization),
            activeGrade: clampGrade(local.activeGrade),
            completedLessonIds: local.completedLessonIds.slice(0, 40),
            exploredSimulations: local.exploredSimulations.slice(0, 5),
            ...patch,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        ).catch(async () => {
          await updateDoc(doc(db, 'users', uid), {
            ...patch,
            updatedAt: serverTimestamp(),
          });
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, profilePath);
      }
    },
    [],
  );

  const setSpecialization = useCallback(
    (specialization: EngineerRole) => {
      setState((prev) => ({ ...prev, specialization }));
      const uid = auth.currentUser?.uid;
      if (!uid || !auth.currentUser?.emailVerified) return;
      void (async () => {
        const profilePath = `users/${uid}`;
        try {
          await updateDoc(doc(db, 'users', uid), {
            specialization,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, profilePath);
        }
      })();
    },
    [],
  );

  const setActiveGrade = useCallback((grade: GradeLevel) => {
    const safe = clampGrade(grade);
    setState((prev) => ({ ...prev, activeGrade: safe }));
    const uid = auth.currentUser?.uid;
    if (!uid || !auth.currentUser?.emailVerified) return;
    void (async () => {
      const profilePath = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          activeGrade: safe,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, profilePath);
      }
    })();
  }, []);

  const toggleLessonComplete = useCallback((lessonId: string) => {
    const prevIds = stateRef.current.completedLessonIds;
    const exists = prevIds.includes(lessonId);
    const nextIds = (
      exists
        ? prevIds.filter((id) => id !== lessonId)
        : [...prevIds, lessonId]
    ).slice(0, 40);
    setState((prev) => ({ ...prev, completedLessonIds: nextIds }));
    const uid = auth.currentUser?.uid;
    if (!uid || !auth.currentUser?.emailVerified) return;
    void (async () => {
      const profilePath = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          completedLessonIds: nextIds,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, profilePath);
      }
    })();
  }, []);

  const recordQuizAnswer = useCallback(
    (lessonId: string, selectedIndex: number, correct: boolean) => {
      const safeLessonId = sanitizeId(lessonId);
      const safeIndex = Math.max(0, Math.min(10, Math.round(selectedIndex)));
      const prevIds = stateRef.current.completedLessonIds;
      const isCurriculumLesson = !lessonId.startsWith('sim_');
      const nextCompleted = (
        correct && isCurriculumLesson && !prevIds.includes(lessonId)
          ? [...prevIds, lessonId]
          : prevIds
      ).slice(0, 40);

      setState((prev) => ({
        ...prev,
        completedLessonIds: nextCompleted,
        quizScores: {
          ...prev.quizScores,
          [lessonId]: { selectedIndex: safeIndex, correct },
        },
      }));

      const uid = auth.currentUser?.uid;
      if (!uid || !auth.currentUser?.emailVerified) return;

      void (async () => {
        const quizPath = `users/${uid}/quizAnswers/${safeLessonId}`;
        try {
          await setDoc(doc(db, 'users', uid, 'quizAnswers', safeLessonId), {
            ownerId: uid,
            lessonId: safeLessonId,
            selectedIndex: safeIndex,
            correct,
            updatedAt: serverTimestamp(),
          });
          if (correct && isCurriculumLesson) {
            await updateDoc(doc(db, 'users', uid), {
              completedLessonIds: nextCompleted,
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, quizPath);
        }
      })();
    },
    [],
  );

  const markSimulationExplored = useCallback((simId: SimulationId) => {
    const prevSims = stateRef.current.exploredSimulations;
    if (prevSims.includes(simId)) return;
    const nextSims = [...prevSims, simId].slice(0, 5) as SimulationId[];
    setState((prev) => ({ ...prev, exploredSimulations: nextSims }));
    const uid = auth.currentUser?.uid;
    if (!uid || !auth.currentUser?.emailVerified) return;
    void (async () => {
      const profilePath = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          exploredSimulations: nextSims,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, profilePath);
      }
    })();
  }, []);

  const addPortfolioEntry = useCallback((entry: Omit<PortfolioEntry, 'id'>) => {
    const safeId = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const safeEntry: PortfolioEntry = {
      id: safeId,
      title: entry.title.trim().slice(0, 120),
      grade: clampGrade(entry.grade),
      track: sanitizeTrack(entry.track),
      summary: entry.summary.trim().slice(0, 1000),
      referenceUrl: sanitizeUrl(entry.referenceUrl),
      skills: sanitizeSkills(entry.skills),
      completedDate: sanitizeDate(entry.completedDate),
    };

    setState((prev) => ({
      ...prev,
      portfolioEntries: [safeEntry, ...prev.portfolioEntries],
    }));

    const uid = auth.currentUser?.uid;
    if (!uid || !auth.currentUser?.emailVerified) return;

    void (async () => {
      const path = `users/${uid}/projects/${safeId}`;
      try {
        await setDoc(doc(db, 'users', uid, 'projects', safeId), {
          ownerId: uid,
          title: safeEntry.title,
          grade: safeEntry.grade,
          track: safeEntry.track,
          summary: safeEntry.summary,
          referenceUrl: safeEntry.referenceUrl,
          skills: safeEntry.skills,
          completedDate: safeEntry.completedDate,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    })();
  }, []);

  const updatePortfolioEntry = useCallback(
    (id: string, patch: Partial<Omit<PortfolioEntry, 'id'>>) => {
      const safePatch: Record<string, unknown> = {};
      if (typeof patch.title === 'string') safePatch.title = patch.title.trim().slice(0, 120);
      if (typeof patch.grade === 'number') safePatch.grade = clampGrade(patch.grade);
      if (typeof patch.track === 'string') safePatch.track = sanitizeTrack(patch.track);
      if (typeof patch.summary === 'string') safePatch.summary = patch.summary.trim().slice(0, 1000);
      if (typeof patch.referenceUrl === 'string') {
        safePatch.referenceUrl = sanitizeUrl(patch.referenceUrl);
      }
      if (Array.isArray(patch.skills)) safePatch.skills = sanitizeSkills(patch.skills);
      if (typeof patch.completedDate === 'string') {
        safePatch.completedDate = sanitizeDate(patch.completedDate);
      }

      setState((prev) => ({
        ...prev,
        portfolioEntries: prev.portfolioEntries.map((entry) =>
          entry.id === id ? { ...entry, ...(safePatch as Partial<PortfolioEntry>) } : entry,
        ),
      }));

      const uid = auth.currentUser?.uid;
      if (!uid || !auth.currentUser?.emailVerified) return;

      void (async () => {
        const path = `users/${uid}/projects/${id}`;
        try {
          await updateDoc(doc(db, 'users', uid, 'projects', id), {
            ...safePatch,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      })();
    },
    [],
  );

  const deletePortfolioEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      portfolioEntries: prev.portfolioEntries.filter((entry) => entry.id !== id),
    }));

    const uid = auth.currentUser?.uid;
    if (!uid || !auth.currentUser?.emailVerified) return;

    void (async () => {
      const path = `users/${uid}/projects/${id}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'projects', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    })();
  }, []);

  const setStudentName = useCallback(
    (studentName: string) => {
      const safe = studentName.slice(0, 80);
      setState((prev) => ({ ...prev, studentName: safe }));
      if (nameTimerRef.current) window.clearTimeout(nameTimerRef.current);
      nameTimerRef.current = window.setTimeout(() => {
        const uid = auth.currentUser?.uid;
        if (!uid || !auth.currentUser?.emailVerified) return;
        void (async () => {
          try {
            await updateDoc(doc(db, 'users', uid), {
              studentName: safe,
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
          }
        })();
      }, 1000);
    },
    [],
  );

  const resetProgress = useCallback(() => {
    setState({
      ...DEFAULT_STATE,
      portfolioEntries: [],
    });
  }, []);

  // Keep persistProfilePatch reference clean
  void persistProfilePatch;

  return {
    state,
    user,
    authReady,
    syncing,
    syncError,
    signInWithGoogle,
    signOut,
    setSpecialization,
    setActiveGrade,
    toggleLessonComplete,
    recordQuizAnswer,
    markSimulationExplored,
    addPortfolioEntry,
    updatePortfolioEntry,
    deletePortfolioEntry,
    setStudentName,
    resetProgress,
  };
}
