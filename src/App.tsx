import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { DailyView } from './components/DailyView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PracticeWorkspace } from './components/PracticeWorkspace';
import { ProblemsView } from './components/ProblemsView';
import { ScraperView } from './components/ScraperView';
import { fetchDailyQueue, fetchProblemDetail, fetchScraperStatus } from './lib/api';
import { auth, googleProvider, testConnection } from './lib/firebase';
import {
  getTodayKey,
  getYesterdayKey,
  loadGuestState,
  loadUserStateFromFirestore,
  recordAttemptInFirestore,
  saveGuestState,
  saveScrapeSnapshotInFirestore,
  toggleBookmarkInFirestore,
  updateUserPreferencesInFirestore,
  type PersistedUserState,
} from './lib/progressStore';
import type {
  AppView,
  DailyLogRecord,
  Difficulty,
  ProblemDetail,
  ProblemSource,
  ProblemSummary,
  ScraperStatusResponse,
} from './types/dsa';

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'daily', label: 'Daily' },
  { id: 'problems', label: 'Problems' },
  { id: 'practice', label: 'Practice' },
  { id: 'scraper', label: 'Scraper' },
  { id: 'analytics', label: 'Analytics' },
];

function AlgoHarvestApp() {
  const [view, setView] = useState<AppView>('daily');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const [userState, setUserState] = useState<PersistedUserState>(() => loadGuestState());
  const [scraperStatus, setScraperStatus] = useState<ScraperStatusResponse | null>(null);
  const [catalogVersion, setCatalogVersion] = useState(0);

  const [selectedTopic, setSelectedTopic] = useState('all');
  const [dailyDifficulty, setDailyDifficulty] = useState<'all' | Difficulty>('all');
  const [dailyDateKey, setDailyDateKey] = useState(getTodayKey());
  const [dailyItems, setDailyItems] = useState<ProblemSummary[]>([]);
  const [dailyLoading, setDailyLoading] = useState(true);

  const [activeProblem, setActiveProblem] = useState<ProblemDetail | null>(null);
  const [problemLoading, setProblemLoading] = useState(false);

  // Startup connectivity check
  useEffect(() => {
    testConnection();
  }, []);

  // Auth listener & state hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          const loaded = await loadUserStateFromFirestore(
            nextUser.uid,
            nextUser.displayName || nextUser.email?.split('@')[0] || 'Developer'
          );
          setUserState(loaded);
          setDailyDifficulty(loaded.profile.targetDifficulty);
          setAuthError(null);
        } catch (err) {
          setAuthError(
            err instanceof Error ? err.message : 'Unable to sync account progress.'
          );
        }
      } else {
        setUserState(loadGuestState());
      }
    });
    return unsub;
  }, []);

  const refreshScraperStatus = useCallback(async () => {
    try {
      const next = await fetchScraperStatus();
      setScraperStatus(next);
      setCatalogVersion((v) => v + 1);
    } catch {
      // Non-fatal startup error; user can retry in Scraper tab
    }
  }, []);

  useEffect(() => {
    void refreshScraperStatus();
  }, [refreshScraperStatus]);

  // Daily queue loader
  useEffect(() => {
    let active = true;
    setDailyLoading(true);
    void fetchDailyQueue({ difficulty: dailyDifficulty })
      .then((res) => {
        if (!active) return;
        setDailyDateKey(res.dateKey);
        setDailyItems(res.items);
      })
      .catch(() => {
        if (active) setDailyItems([]);
      })
      .finally(() => {
        if (active) setDailyLoading(false);
      });
    return () => {
      active = false;
    };
  }, [dailyDifficulty, catalogVersion]);

  const solvedIds = useMemo(() => {
    const set = new Set<string>();
    for (const a of userState.attempts) {
      if (a.passed) set.add(a.problemId);
    }
    return set;
  }, [userState.attempts]);

  const bookmarkedIds = useMemo(
    () => new Set(userState.bookmarks.map((b) => b.problemId)),
    [userState.bookmarks]
  );

  const todayLog = useMemo(() => {
    const today = getTodayKey();
    return userState.dailyLogs.find((d) => d.dateKey === today);
  }, [userState.dailyLogs]);

  const showToast = (msg: string) => {
    setSyncNotice(msg);
    window.setTimeout(() => {
      setSyncNotice((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in — progress now syncs to your account.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in was cancelled.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Signed out — local preview mode active.');
  };

  const openProblem = useCallback(async (summary: ProblemSummary) => {
    setView('practice');
    setProblemLoading(true);
    try {
      const detail = await fetchProblemDetail(summary.id);
      setActiveProblem(detail);
    } catch {
      setActiveProblem(null);
      showToast('Could not load problem details.');
    } finally {
      setProblemLoading(false);
    }
  }, []);

  const handleNextProblem = useCallback(() => {
    if (dailyItems.length === 0) return;
    if (!activeProblem) {
      void openProblem(dailyItems[0]);
      return;
    }
    const idx = dailyItems.findIndex((item) => item.id === activeProblem.id);
    const next = dailyItems[(idx + 1) % dailyItems.length];
    if (next) void openProblem(next);
  }, [activeProblem, dailyItems, openProblem]);

  const handleRecordAttempt = useCallback(
    async (payload: {
      problem: ProblemSummary;
      passed: boolean;
      timeSpentSec: number;
      testsPassed: number;
      testsTotal: number;
      codeSnippet: string;
    }) => {
      const isFirstSolveForProblem = payload.passed && !solvedIds.has(payload.problem.id);

      if (user) {
        try {
          const result = await recordAttemptInFirestore(
            user.uid,
            userState.profile,
            userState.dailyLogs,
            { ...payload, isFirstSolveForProblem }
          );
          setUserState((prev) => ({
            ...prev,
            profile: result.profile,
            attempts: [result.attempt, ...prev.attempts].slice(0, 100),
            dailyLogs: [
              result.dailyLog,
              ...prev.dailyLogs.filter((d) => d.dateKey !== result.dailyLog.dateKey),
            ],
          }));
          if (payload.passed) {
            showToast(isFirstSolveForProblem ? 'Solved and saved to cloud.' : 'Passed again and logged.');
          }
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Could not save attempt.');
        }
        return;
      }

      // Guest local fallback
      const today = getTodayKey();
      const yesterday = getYesterdayKey();
      const safeTime = Math.max(1, Math.round(payload.timeSpentSec));
      const newAttempt = {
        id: `local-${Date.now()}`,
        ownerId: 'guest',
        problemId: payload.problem.id,
        problemTitle: payload.problem.title,
        topic: payload.problem.topic,
        difficulty: payload.problem.difficulty,
        format: payload.problem.format,
        passed: payload.passed,
        timeSpentSec: safeTime,
        testsPassed: payload.testsPassed,
        testsTotal: payload.testsTotal,
        codeSnippet: payload.codeSnippet,
        createdAtMs: Date.now(),
      };

      setUserState((prev) => {
        const existingDay = prev.dailyLogs.find((d) => d.dateKey === today);
        const solvedDelta = isFirstSolveForProblem ? 1 : 0;
        const nextDay: DailyLogRecord = {
          ownerId: 'guest',
          dateKey: today,
          solvedCount: (existingDay?.solvedCount ?? 0) + solvedDelta,
          attemptedCount: (existingDay?.attemptedCount ?? 0) + 1,
          mcqSolved:
            (existingDay?.mcqSolved ?? 0) + (solvedDelta && payload.problem.format === 'mcq' ? 1 : 0),
          debugSolved:
            (existingDay?.debugSolved ?? 0) + (solvedDelta && payload.problem.format === 'debug' ? 1 : 0),
          codeSolved:
            (existingDay?.codeSolved ?? 0) + (solvedDelta && payload.problem.format === 'code' ? 1 : 0),
          timeSpentSec: (existingDay?.timeSpentSec ?? 0) + safeTime,
        };

        let nextStreak = prev.profile.streakCount;
        if (payload.passed) {
          if (prev.profile.lastPracticeDate === today) nextStreak = Math.max(1, nextStreak);
          else if (prev.profile.lastPracticeDate === yesterday) nextStreak += 1;
          else nextStreak = 1;
        }

        const nextState: PersistedUserState = {
          ...prev,
          profile: {
            ...prev.profile,
            streakCount: nextStreak,
            longestStreak: Math.max(prev.profile.longestStreak, nextStreak),
            lastPracticeDate: payload.passed ? today : prev.profile.lastPracticeDate,
            totalSolved: prev.profile.totalSolved + solvedDelta,
            totalAttempted: prev.profile.totalAttempted + 1,
            totalTimeSec: prev.profile.totalTimeSec + safeTime,
          },
          attempts: [newAttempt, ...prev.attempts].slice(0, 200),
          dailyLogs: [nextDay, ...prev.dailyLogs.filter((d) => d.dateKey !== today)],
        };
        saveGuestState(nextState);
        return nextState;
      });
    },
    [solvedIds, user, userState.dailyLogs, userState.profile]
  );

  const handleToggleBookmark = useCallback(
    async (problem: ProblemSummary) => {
      const saved = bookmarkedIds.has(problem.id);
      if (user) {
        try {
          const result = await toggleBookmarkInFirestore(user.uid, problem, saved);
          setUserState((prev) => ({
            ...prev,
            bookmarks: result
              ? [result, ...prev.bookmarks.filter((b) => b.problemId !== problem.id)]
              : prev.bookmarks.filter((b) => b.problemId !== problem.id),
          }));
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Could not update bookmark.');
        }
        return;
      }

      setUserState((prev) => {
        const nextBookmarks = saved
          ? prev.bookmarks.filter((b) => b.problemId !== problem.id)
          : [
              {
                ownerId: 'guest',
                problemId: problem.id,
                title: problem.title,
                topic: problem.topic,
                difficulty: problem.difficulty,
                format: problem.format,
                source: problem.source,
                externalUrl: problem.externalUrl ?? '',
                createdAtMs: Date.now(),
              },
              ...prev.bookmarks,
            ];
        const nextState = { ...prev, bookmarks: nextBookmarks };
        saveGuestState(nextState);
        return nextState;
      });
    },
    [bookmarkedIds, user]
  );

  const handleUpdateGoal = async (goal: number) => {
    setUserState((prev) => {
      const nextState = { ...prev, profile: { ...prev.profile, dailyGoal: goal } };
      if (!user) saveGuestState(nextState);
      return nextState;
    });
    if (user) {
      try {
        await updateUserPreferencesInFirestore(user.uid, {
          dailyGoal: goal,
          targetDifficulty: userState.profile.targetDifficulty,
          displayName: userState.profile.displayName,
        });
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Could not update daily goal.');
      }
    }
  };

  const handleDifficultyPreference = async (diff: 'all' | Difficulty) => {
    setDailyDifficulty(diff);
    setUserState((prev) => {
      const nextState = { ...prev, profile: { ...prev.profile, targetDifficulty: diff } };
      if (!user) saveGuestState(nextState);
      return nextState;
    });
    if (user) {
      try {
        await updateUserPreferencesInFirestore(user.uid, {
          dailyGoal: userState.profile.dailyGoal,
          targetDifficulty: diff,
          displayName: userState.profile.displayName,
        });
      } catch {
        // Non-fatal preference sync error
      }
    }
  };

  const handleRecordScrapeSnapshot = async (snap: {
    source: Exclude<ProblemSource, 'curated'>;
    label: string;
    fetchedCount: number;
    topicsCount: number;
  }) => {
    if (user) {
      try {
        const created = await saveScrapeSnapshotInFirestore(user.uid, snap);
        setUserState((prev) => ({
          ...prev,
          scrapeHistory: [created, ...prev.scrapeHistory].slice(0, 25),
        }));
      } catch {
        // Ignore history write error
      }
      return;
    }

    setUserState((prev) => {
      const localSnap = {
        id: `local-run-${Date.now()}`,
        ownerId: 'guest',
        ...snap,
        createdAtMs: Date.now(),
      };
      const nextState = {
        ...prev,
        scrapeHistory: [localSnap, ...prev.scrapeHistory].slice(0, 25),
      };
      saveGuestState(nextState);
      return nextState;
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView('daily')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            AlgoHarvest
          </button>

          <nav className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-slate-900 border-blue-700'
                      : 'text-slate-500 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            {!authReady ? (
              <span className="text-xs text-slate-400 whitespace-nowrap">Loading...</span>
            ) : user ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Sign in
              </button>
            )}
          </div>
        </div>

        {/* Mobile navigation strip */}
        <nav className="md:hidden border-t border-slate-100 px-4 flex items-center gap-4 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 ${
                  active ? 'text-slate-900 border-blue-700' : 'text-slate-500 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {authError && (
          <div className="mb-6 px-4 py-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center justify-between gap-4">
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              className="font-medium underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {syncNotice && (
          <div className="mb-6 px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xs font-medium text-blue-900">
            {syncNotice}
          </div>
        )}

        {view === 'daily' && (
          <DailyView
            dateKey={dailyDateKey}
            dailyItems={dailyItems}
            loading={dailyLoading}
            difficultyFilter={dailyDifficulty}
            onDifficultyFilterChange={(d) => void handleDifficultyPreference(d)}
            solvedIds={solvedIds}
            profile={userState.profile}
            todayLog={todayLog}
            scraperStatus={scraperStatus}
            onOpenProblem={(p) => void openProblem(p)}
            onBrowseTopic={(topicId) => {
              setSelectedTopic(topicId);
              setView('problems');
            }}
            onGoToScraper={() => setView('scraper')}
            onUpdateGoal={(g) => void handleUpdateGoal(g)}
          />
        )}

        {view === 'problems' && (
          <ProblemsView
            initialTopic={selectedTopic}
            onTopicChange={setSelectedTopic}
            solvedIds={solvedIds}
            bookmarkedIds={bookmarkedIds}
            catalogVersion={catalogVersion}
            onOpenProblem={(p) => void openProblem(p)}
            onToggleBookmark={(p) => void handleToggleBookmark(p)}
            onGoToScraper={() => setView('scraper')}
          />
        )}

        {view === 'practice' && (
          <PracticeWorkspace
            problem={activeProblem}
            loading={problemLoading}
            isBookmarked={activeProblem ? bookmarkedIds.has(activeProblem.id) : false}
            onToggleBookmark={(p) => void handleToggleBookmark(p)}
            onBack={() => setView('daily')}
            onNextProblem={handleNextProblem}
            onRecordAttempt={handleRecordAttempt}
          />
        )}

        {view === 'scraper' && (
          <ScraperView
            status={scraperStatus}
            scrapeHistory={userState.scrapeHistory}
            onRefreshStatus={refreshScraperStatus}
            onRecordScrapeSnapshot={handleRecordScrapeSnapshot}
          />
        )}

        {view === 'analytics' && (
          <AnalyticsView
            profile={userState.profile}
            attempts={userState.attempts}
            dailyLogs={userState.dailyLogs}
            onStartPractice={() => setView('daily')}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>AlgoHarvest · Daily DSA scraper, practice studio & progress analytics</span>
          <span>
            {user ? 'Synced to Firebase account' : 'Guest preview mode — sign in to sync across devices'}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AlgoHarvestApp />
    </ErrorBoundary>
  );
}
