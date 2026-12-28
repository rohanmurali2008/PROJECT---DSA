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
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type {
  AttemptRecord,
  BookmarkRecord,
  DailyLogRecord,
  Difficulty,
  PracticeFormat,
  ProblemSummary,
  ScrapeSnapshotRecord,
  UserProfile,
} from '../types/dsa';
import { db, handleFirestoreError, OperationType } from './firebase';

const GUEST_STORAGE_KEY = 'algoharvest_guest_state_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || 'doc';
}

function clampInt(val: number, min: number, max: number): number {
  const rounded = Math.round(Number.isFinite(val) ? val : 0);
  return Math.max(min, Math.min(max, rounded));
}

function tsToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export interface PersistedUserState {
  profile: UserProfile;
  attempts: AttemptRecord[];
  dailyLogs: DailyLogRecord[];
  bookmarks: BookmarkRecord[];
  scrapeHistory: ScrapeSnapshotRecord[];
}

export function createDefaultProfile(uid: string, displayName: string): UserProfile {
  return {
    uid: sanitizeDocId(uid),
    displayName: (displayName || 'Developer').slice(0, 80),
    dailyGoal: 5,
    targetDifficulty: 'all',
    streakCount: 0,
    longestStreak: 0,
    lastPracticeDate: '',
    totalSolved: 0,
    totalAttempted: 0,
    totalTimeSec: 0,
  };
}

export function loadGuestState(): PersistedUserState {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedUserState>;
      return {
        profile: parsed.profile ?? createDefaultProfile('guest', 'Guest Learner'),
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts.slice(0, 200) : [],
        dailyLogs: Array.isArray(parsed.dailyLogs) ? parsed.dailyLogs.slice(0, 180) : [],
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.slice(0, 100) : [],
        scrapeHistory: Array.isArray(parsed.scrapeHistory) ? parsed.scrapeHistory.slice(0, 30) : [],
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    profile: createDefaultProfile('guest', 'Guest Learner'),
    attempts: [],
    dailyLogs: [],
    bookmarks: [],
    scrapeHistory: [],
  };
}

export function saveGuestState(state: PersistedUserState): void {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadUserStateFromFirestore(
  uid: string,
  displayName: string
): Promise<PersistedUserState> {
  const userPath = `users/${uid}`;
  let profile: UserProfile;

  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      profile = {
        uid: String(data.uid ?? uid),
        displayName: String(data.displayName ?? displayName ?? 'Developer'),
        dailyGoal: clampInt(Number(data.dailyGoal ?? 5), 1, 50),
        targetDifficulty: (['all', 'easy', 'medium', 'hard'].includes(data.targetDifficulty)
          ? data.targetDifficulty
          : 'all') as 'all' | Difficulty,
        streakCount: clampInt(Number(data.streakCount ?? 0), 0, 10000),
        longestStreak: clampInt(Number(data.longestStreak ?? 0), 0, 10000),
        lastPracticeDate: String(data.lastPracticeDate ?? ''),
        totalSolved: clampInt(Number(data.totalSolved ?? 0), 0, 1000000),
        totalAttempted: clampInt(Number(data.totalAttempted ?? 0), 0, 1000000),
        totalTimeSec: clampInt(Number(data.totalTimeSec ?? 0), 0, 100000000),
      };
    } else {
      profile = createDefaultProfile(uid, displayName);
      await setDoc(userRef, {
        ...profile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  const attemptsPath = `users/${uid}/attempts`;
  let attempts: AttemptRecord[] = [];
  try {
    const q = query(
      collection(db, 'users', uid, 'attempts'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    attempts = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: String(data.ownerId ?? uid),
          problemId: String(data.problemId ?? ''),
          problemTitle: String(data.problemTitle ?? ''),
          topic: String(data.topic ?? 'arrays-hashing'),
          difficulty: (['easy', 'medium', 'hard'].includes(data.difficulty)
            ? data.difficulty
            : 'medium') as Difficulty,
          format: (['mcq', 'debug', 'code'].includes(data.format)
            ? data.format
            : 'code') as PracticeFormat,
          passed: Boolean(data.passed),
          timeSpentSec: Number(data.timeSpentSec ?? 0),
          testsPassed: Number(data.testsPassed ?? 0),
          testsTotal: Number(data.testsTotal ?? 0),
          codeSnippet: String(data.codeSnippet ?? ''),
          createdAtMs: tsToMs(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, attemptsPath);
  }

  const dailyPath = `users/${uid}/dailyLogs`;
  let dailyLogs: DailyLogRecord[] = [];
  try {
    const q = query(
      collection(db, 'users', uid, 'dailyLogs'),
      where('ownerId', '==', uid),
      limit(120)
    );
    const snap = await getDocs(q);
    dailyLogs = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ownerId: String(data.ownerId ?? uid),
          dateKey: String(data.dateKey ?? d.id),
          solvedCount: Number(data.solvedCount ?? 0),
          attemptedCount: Number(data.attemptedCount ?? 0),
          mcqSolved: Number(data.mcqSolved ?? 0),
          debugSolved: Number(data.debugSolved ?? 0),
          codeSolved: Number(data.codeSolved ?? 0),
          timeSpentSec: Number(data.timeSpentSec ?? 0),
        };
      })
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, dailyPath);
  }

  const bookmarkPath = `users/${uid}/bookmarks`;
  let bookmarks: BookmarkRecord[] = [];
  try {
    const q = query(
      collection(db, 'users', uid, 'bookmarks'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    bookmarks = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ownerId: String(data.ownerId ?? uid),
          problemId: String(data.problemId ?? d.id),
          title: String(data.title ?? ''),
          topic: String(data.topic ?? 'arrays-hashing'),
          difficulty: (['easy', 'medium', 'hard'].includes(data.difficulty)
            ? data.difficulty
            : 'medium') as Difficulty,
          format: (['mcq', 'debug', 'code'].includes(data.format)
            ? data.format
            : 'code') as PracticeFormat,
          source: (data.source ?? 'curated') as BookmarkRecord['source'],
          externalUrl: String(data.externalUrl ?? ''),
          createdAtMs: tsToMs(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, bookmarkPath);
  }

  const scrapePath = `users/${uid}/scrapeConfigs`;
  let scrapeHistory: ScrapeSnapshotRecord[] = [];
  try {
    const q = query(
      collection(db, 'users', uid, 'scrapeConfigs'),
      where('ownerId', '==', uid),
      limit(25)
    );
    const snap = await getDocs(q);
    scrapeHistory = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: String(data.ownerId ?? uid),
          source: data.source as ScrapeSnapshotRecord['source'],
          label: String(data.label ?? ''),
          fetchedCount: Number(data.fetchedCount ?? 0),
          topicsCount: Number(data.topicsCount ?? 0),
          createdAtMs: tsToMs(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, scrapePath);
  }

  return { profile, attempts, dailyLogs, bookmarks, scrapeHistory };
}

export async function updateUserPreferencesInFirestore(
  uid: string,
  prefs: { dailyGoal: number; targetDifficulty: 'all' | Difficulty; displayName: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      dailyGoal: clampInt(prefs.dailyGoal, 1, 50),
      targetDifficulty: prefs.targetDifficulty,
      displayName: prefs.displayName.slice(0, 80) || 'Developer',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function recordAttemptInFirestore(
  uid: string,
  currentProfile: UserProfile,
  currentDailyLogs: DailyLogRecord[],
  payload: {
    problem: ProblemSummary;
    passed: boolean;
    timeSpentSec: number;
    testsPassed: number;
    testsTotal: number;
    codeSnippet: string;
    isFirstSolveForProblem: boolean;
  }
): Promise<{
  attempt: AttemptRecord;
  profile: UserProfile;
  dailyLog: DailyLogRecord;
}> {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const safeTime = clampInt(payload.timeSpentSec, 1, 86400);
  const attemptId = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const attemptData = {
    ownerId: uid,
    problemId: sanitizeDocId(payload.problem.id),
    problemTitle: payload.problem.title.slice(0, 160),
    topic: payload.problem.topic.slice(0, 60),
    difficulty: payload.problem.difficulty,
    format: payload.problem.format,
    passed: payload.passed,
    timeSpentSec: safeTime,
    testsPassed: clampInt(payload.testsPassed, 0, 200),
    testsTotal: clampInt(payload.testsTotal, 0, 200),
    codeSnippet: payload.codeSnippet.slice(0, 20000),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'attempts', attemptId), {
      ...attemptData,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${uid}/attempts/${attemptId}`);
  }

  const existingDay = currentDailyLogs.find((d) => d.dateKey === today);
  const solvedDelta = payload.passed && payload.isFirstSolveForProblem ? 1 : 0;

  const updatedDay: DailyLogRecord = {
    ownerId: uid,
    dateKey: today,
    solvedCount: clampInt((existingDay?.solvedCount ?? 0) + solvedDelta, 0, 1000),
    attemptedCount: clampInt((existingDay?.attemptedCount ?? 0) + 1, 0, 5000),
    mcqSolved: clampInt(
      (existingDay?.mcqSolved ?? 0) + (solvedDelta && payload.problem.format === 'mcq' ? 1 : 0),
      0,
      1000
    ),
    debugSolved: clampInt(
      (existingDay?.debugSolved ?? 0) + (solvedDelta && payload.problem.format === 'debug' ? 1 : 0),
      0,
      1000
    ),
    codeSolved: clampInt(
      (existingDay?.codeSolved ?? 0) + (solvedDelta && payload.problem.format === 'code' ? 1 : 0),
      0,
      1000
    ),
    timeSpentSec: clampInt((existingDay?.timeSpentSec ?? 0) + safeTime, 0, 86400),
  };

  const dayRef = doc(db, 'users', uid, 'dailyLogs', today);
  try {
    if (existingDay) {
      await updateDoc(dayRef, {
        solvedCount: updatedDay.solvedCount,
        attemptedCount: updatedDay.attemptedCount,
        mcqSolved: updatedDay.mcqSolved,
        debugSolved: updatedDay.debugSolved,
        codeSolved: updatedDay.codeSolved,
        timeSpentSec: updatedDay.timeSpentSec,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(dayRef, {
        ...updatedDay,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(
      err,
      existingDay ? OperationType.UPDATE : OperationType.CREATE,
      `users/${uid}/dailyLogs/${today}`
    );
  }

  let nextStreak = currentProfile.streakCount;
  if (payload.passed) {
    if (currentProfile.lastPracticeDate === today) {
      nextStreak = Math.max(1, currentProfile.streakCount);
    } else if (currentProfile.lastPracticeDate === yesterday) {
      nextStreak = currentProfile.streakCount + 1;
    } else {
      nextStreak = 1;
    }
  }

  const nextProfile: UserProfile = {
    ...currentProfile,
    streakCount: clampInt(nextStreak, 0, 10000),
    longestStreak: clampInt(Math.max(currentProfile.longestStreak, nextStreak), 0, 10000),
    lastPracticeDate: payload.passed ? today : currentProfile.lastPracticeDate,
    totalSolved: clampInt(currentProfile.totalSolved + solvedDelta, 0, 1000000),
    totalAttempted: clampInt(currentProfile.totalAttempted + 1, 0, 1000000),
    totalTimeSec: clampInt(currentProfile.totalTimeSec + safeTime, 0, 100000000),
  };

  try {
    await updateDoc(doc(db, 'users', uid), {
      streakCount: nextProfile.streakCount,
      longestStreak: nextProfile.longestStreak,
      lastPracticeDate: nextProfile.lastPracticeDate,
      totalSolved: nextProfile.totalSolved,
      totalAttempted: nextProfile.totalAttempted,
      totalTimeSec: nextProfile.totalTimeSec,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }

  return {
    attempt: {
      id: attemptId,
      ...attemptData,
      createdAtMs: Date.now(),
    },
    profile: nextProfile,
    dailyLog: updatedDay,
  };
}

export async function toggleBookmarkInFirestore(
  uid: string,
  problem: ProblemSummary,
  currentlySaved: boolean
): Promise<BookmarkRecord | null> {
  const docId = sanitizeDocId(problem.id);
  const path = `users/${uid}/bookmarks/${docId}`;
  const ref = doc(db, 'users', uid, 'bookmarks', docId);

  if (currentlySaved) {
    try {
      await deleteDoc(ref);
      return null;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }

  const safeExternalUrl =
    problem.externalUrl && problem.externalUrl.startsWith('https://')
      ? problem.externalUrl.slice(0, 500)
      : '';

  const payload = {
    ownerId: uid,
    problemId: docId,
    title: problem.title.slice(0, 160),
    topic: problem.topic.slice(0, 60),
    difficulty: problem.difficulty,
    format: problem.format,
    source: problem.source,
    externalUrl: safeExternalUrl,
  };

  try {
    await setDoc(ref, {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return {
      ...payload,
      createdAtMs: Date.now(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveScrapeSnapshotInFirestore(
  uid: string,
  snapshot: {
    source: Exclude<ProblemSummary['source'], 'curated'>;
    label: string;
    fetchedCount: number;
    topicsCount: number;
  }
): Promise<ScrapeSnapshotRecord> {
  const configId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${uid}/scrapeConfigs/${configId}`;
  const payload = {
    ownerId: uid,
    source: snapshot.source,
    label: snapshot.label.slice(0, 120),
    fetchedCount: clampInt(snapshot.fetchedCount, 0, 100000),
    topicsCount: clampInt(snapshot.topicsCount, 0, 100),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'scrapeConfigs', configId), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return {
      id: configId,
      ...payload,
      createdAtMs: Date.now(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}
