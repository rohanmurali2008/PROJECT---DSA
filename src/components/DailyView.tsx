import { ArrowRight, CheckCircle2, Code2, Database, SlidersHorizontal } from 'lucide-react';
import { DSA_TOPICS } from '../data/topics';
import type {
  DailyLogRecord,
  Difficulty,
  PracticeFormat,
  ProblemSummary,
  ScraperStatusResponse,
  UserProfile,
} from '../types/dsa';

interface DailyViewProps {
  dateKey: string;
  dailyItems: ProblemSummary[];
  loading: boolean;
  difficultyFilter: 'all' | Difficulty;
  onDifficultyFilterChange: (diff: 'all' | Difficulty) => void;
  solvedIds: Set<string>;
  profile: UserProfile;
  todayLog: DailyLogRecord | undefined;
  scraperStatus: ScraperStatusResponse | null;
  onOpenProblem: (problem: ProblemSummary) => void;
  onBrowseTopic: (topicId: string) => void;
  onGoToScraper: () => void;
  onUpdateGoal: (goal: number) => void;
}

const FORMAT_LABEL: Record<PracticeFormat, string> = {
  mcq: 'MCQ',
  debug: 'Debugging',
  code: 'Full Code',
};

const DIFF_COLOR: Record<Difficulty, string> = {
  easy: 'text-emerald-700',
  medium: 'text-amber-700',
  hard: 'text-rose-700',
};

export function DailyView({
  dateKey,
  dailyItems,
  loading,
  difficultyFilter,
  onDifficultyFilterChange,
  solvedIds,
  profile,
  todayLog,
  scraperStatus,
  onOpenProblem,
  onBrowseTopic,
  onGoToScraper,
  onUpdateGoal,
}: DailyViewProps) {
  const solvedToday = todayLog?.solvedCount ?? 0;
  const goalPct = Math.min(100, Math.round((solvedToday / Math.max(1, profile.dailyGoal)) * 100));
  const passRate =
    profile.totalAttempted > 0
      ? Math.round((profile.totalSolved / Math.max(1, profile.totalAttempted)) * 100)
      : 0;
  const totalIndexed = scraperStatus?.totalProblems ?? 0;

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 tabular-nums">
            Daily Practice · {dateKey}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Focused drills across every core DSA topic
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
            Balance conceptual MCQ checks, debugging repairs, and full code solutions inside a single workspace synced to your progress log.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-auto">
          {(['all', 'easy', 'medium', 'hard'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => onDifficultyFilterChange(diff)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 capitalize ${
                difficultyFilter === diff
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {diff === 'all' ? 'All levels' : diff}
            </button>
          ))}
        </div>
      </section>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Today’s goal</span>
            <select
              aria-label="Daily solved goal"
              value={profile.dailyGoal}
              onChange={(e) => onUpdateGoal(Number(e.target.value))}
              className="text-xs font-medium text-slate-600 bg-transparent border border-slate-200 rounded px-1.5 py-0.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {[3, 5, 8, 10, 15, 20].map((g) => (
                <option key={g} value={g}>
                  {g}/day
                </option>
              ))}
            </select>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {solvedToday}/{profile.dailyGoal}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">{goalPct}%</span>
          </div>
          <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-700 rounded-full transition-all duration-300"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        <div className="p-5">
          <span className="text-xs font-medium text-slate-500">Current streak</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {profile.streakCount}
            </span>
            <span className="text-xs text-slate-500">
              {profile.streakCount === 1 ? 'day' : 'days'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            Longest streak · {profile.longestStreak} days
          </p>
        </div>

        <div className="p-5">
          <span className="text-xs font-medium text-slate-500">Problems indexed</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {totalIndexed.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">/ 100k</span>
          </div>
          <button
            type="button"
            onClick={onGoToScraper}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
          >
            <Database className="w-3.5 h-3.5" />
            Extract more sources
          </button>
        </div>

        <div className="p-5">
          <span className="text-xs font-medium text-slate-500">Total solved</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {profile.totalSolved}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {profile.totalAttempted > 0 ? `${passRate}% pass rate` : 'No attempts yet'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            Practice time · {Math.round(profile.totalTimeSec / 60)} min
          </p>
        </div>
      </section>

      {/* Today's Practice Queue */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Today’s practice set</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Balanced mix of MCQ, debugging, and full-code exercises refreshed daily
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
            {dailyItems.filter((p) => solvedIds.has(p.id)).length} of {dailyItems.length} solved
          </span>
        </div>

        {loading ? (
          <div className="divide-y divide-slate-100">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="px-6 py-5 flex items-center justify-between animate-pulse">
                <div className="space-y-2 w-2/3">
                  <div className="h-4 w-1/2 bg-slate-200 rounded" />
                  <div className="h-3 w-1/3 bg-slate-100 rounded" />
                </div>
                <div className="h-8 w-20 bg-slate-100 rounded-lg" />
              </div>
            ))}
          </div>
        ) : dailyItems.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <SlidersHorizontal className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="mt-3 text-sm font-medium text-slate-900">No drills match this difficulty</p>
            <p className="mt-1 text-xs text-slate-500">Switch back to all levels or extract additional problems from the Scraper tab.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {dailyItems.map((item, idx) => {
              const solved = solvedIds.has(item.id);
              return (
                <div
                  key={item.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.topicName}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium capitalize ${DIFF_COLOR[item.difficulty]}`}>
                        {item.difficulty}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{FORMAT_LABEL[item.format]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.estimatedMinutes} min</span>
                      {solved && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Solved
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 text-[15px] font-semibold text-slate-900 truncate">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-slate-600 line-clamp-1">{item.summary}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProblem(item)}
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      solved
                        ? 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-100'
                        : 'text-white bg-blue-700 hover:bg-blue-800'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    {solved ? 'Review' : item.format === 'mcq' ? 'Answer' : item.format === 'debug' ? 'Debug' : 'Solve'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Topic Directory */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Practice by topic</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              14 canonical DSA categories populated from the curated bank and any scraped external sources
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DSA_TOPICS.map((topic) => {
            const count = scraperStatus?.topicCounts[topic.id] ?? 0;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onBrowseTopic(topic.id)}
                className="group text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">{count.toLocaleString()} indexed</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <h3 className="mt-2 text-[15px] font-semibold text-slate-900">{topic.name}</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {topic.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
