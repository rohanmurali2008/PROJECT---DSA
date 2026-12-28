import { CheckCircle2, XCircle } from 'lucide-react';
import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getTopicName } from '../data/topics';
import type {
  AttemptRecord,
  DailyLogRecord,
  Difficulty,
  PracticeFormat,
  UserProfile,
} from '../types/dsa';

interface AnalyticsViewProps {
  profile: UserProfile;
  attempts: AttemptRecord[];
  dailyLogs: DailyLogRecord[];
  onStartPractice: () => void;
}

const FORMAT_LABELS: Record<PracticeFormat, string> = {
  mcq: 'MCQ',
  debug: 'Debugging',
  code: 'Full Code',
};

const DIFF_COLORS: Record<Difficulty, string> = {
  easy: '#16A34A',
  medium: '#D97706',
  hard: '#DC2626',
};

export function AnalyticsView({
  profile,
  attempts,
  dailyLogs,
  onStartPractice,
}: AnalyticsViewProps) {
  const logByDate = useMemo(() => {
    const map = new Map<string, DailyLogRecord>();
    for (const log of dailyLogs) map.set(log.dateKey, log);
    return map;
  }, [dailyLogs]);

  // 84-day (12-week) activity heatmap
  const heatmapDays = useMemo(() => {
    const days: Array<{ key: string; label: string; count: number }> = [];
    const today = new Date();
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${day}`;
      days.push({
        key,
        label: `${m}/${day}`,
        count: logByDate.get(key)?.solvedCount ?? 0,
      });
    }
    return days;
  }, [logByDate]);

  // 14-day stacked velocity chart
  const last14Days = useMemo(() => {
    const rows: Array<{ day: string; mcq: number; debug: number; code: number }> = [];
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const log = logByDate.get(key);
      rows.push({
        day: `${d.getMonth() + 1}/${d.getDate()}`,
        mcq: log?.mcqSolved ?? 0,
        debug: log?.debugSolved ?? 0,
        code: log?.codeSolved ?? 0,
      });
    }
    return rows;
  }, [logByDate]);

  // Topic performance stats derived from real attempt records
  const topicStats = useMemo(() => {
    const map = new Map<string, { topic: string; attempted: number; passed: number }>();
    for (const a of attempts) {
      const existing = map.get(a.topic) ?? { topic: getTopicName(a.topic), attempted: 0, passed: 0 };
      existing.attempted += 1;
      if (a.passed) existing.passed += 1;
      map.set(a.topic, existing);
    }
    return Array.from(map.values())
      .map((row) => ({
        ...row,
        passRate: row.attempted > 0 ? Math.round((row.passed / row.attempted) * 100) : 0,
      }))
      .sort((a, b) => b.attempted - a.attempted);
  }, [attempts]);

  const difficultyBreakdown = useMemo(() => {
    const solvedSet = new Set<string>();
    const counts: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 };
    for (const a of attempts) {
      if (a.passed && !solvedSet.has(a.problemId)) {
        solvedSet.add(a.problemId);
        counts[a.difficulty] += 1;
      }
    }
    return (['easy', 'medium', 'hard'] as Difficulty[]).map((d) => ({
      name: d.charAt(0).toUpperCase() + d.slice(1),
      difficulty: d,
      value: counts[d],
    }));
  }, [attempts]);

  const passRate =
    attempts.length > 0
      ? Math.round((attempts.filter((a) => a.passed).length / attempts.length) * 100)
      : 0;

  const heatCellColor = (count: number) => {
    if (count === 0) return 'bg-slate-100';
    if (count === 1) return 'bg-blue-200';
    if (count <= 3) return 'bg-blue-400';
    if (count <= 5) return 'bg-blue-600';
    return 'bg-blue-800';
  };

  if (attempts.length === 0 && dailyLogs.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Progress Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track streaks, daily velocity, topic accuracy, and submission history over time.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">No practice data recorded yet</h2>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            Complete your first MCQ check, debugging repair, or coding problem to unlock your live heatmap, velocity charts, and topic mastery breakdown.
          </p>
          <button
            type="button"
            onClick={onStartPractice}
            className="mt-6 px-5 py-2.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
          >
            Start practicing
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Progress Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Real-time performance metrics aggregated from your recorded practice submissions
        </p>
      </div>

      {/* KPI Summary */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
        <div className="p-5">
          <span className="text-xs font-medium text-slate-500">Total solved</span>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {profile.totalSolved}
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {profile.totalAttempted} total submissions
          </p>
        </div>
        <div className="p-5">
          <span className="text-xs font-medium text-slate-500">Submission pass rate</span>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {passRate}%
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {attempts.filter((a) => a.passed).length} passed checks
          </p>
        </div>
        <div className="p-5">
          <span className="text-xs font-medium text-slate-500">Streak</span>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {profile.streakCount}d
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Best · {profile.longestStreak} days
          </p>
        </div>
        <div className="p-5">
          <span className="text-xs font-medium text-slate-500">Practice time</span>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {Math.max(1, Math.round(profile.totalTimeSec / 60))}m
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Avg {attempts.length ? Math.round(profile.totalTimeSec / attempts.length) : 0}s / submission
          </p>
        </div>
      </section>

      {/* 12-Week Heatmap */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">12-week practice consistency</h2>
            <p className="text-xs text-slate-500 mt-0.5">Daily solved problems over the past 84 days</p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <span>Less</span>
            <span className="w-3 h-3 rounded-sm bg-slate-100 inline-block" />
            <span className="w-3 h-3 rounded-sm bg-blue-200 inline-block" />
            <span className="w-3 h-3 rounded-sm bg-blue-400 inline-block" />
            <span className="w-3 h-3 rounded-sm bg-blue-600 inline-block" />
            <span className="w-3 h-3 rounded-sm bg-blue-800 inline-block" />
            <span>More</span>
          </div>
        </div>
        <div className="grid grid-cols-12 sm:grid-cols-14 md:grid-cols-[repeat(21,minmax(0,1fr))] lg:grid-cols-[repeat(28,minmax(0,1fr))] gap-1.5">
          {heatmapDays.map((day) => (
            <div
              key={day.key}
              title={`${day.key}: ${day.count} solved`}
              className={`aspect-square rounded-[3px] ${heatCellColor(day.count)}`}
            />
          ))}
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900">Daily solved velocity (last 14 days)</h2>
          <p className="text-xs text-slate-500 mt-0.5">Breakdown by MCQ, debugging, and full-code formats</p>
          <div className="h-64 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last14Days} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#475569' }} tickLine={false} axisLine={{ stroke: '#CBD5E1' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', borderColor: '#E2E8F0', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="mcq" name="MCQ" stackId="a" fill="#0EA5E9" />
                <Bar dataKey="debug" name="Debugging" stackId="a" fill="#D97706" />
                <Bar dataKey="code" name="Full Code" stackId="a" fill="#1D4ED8" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900">Solved by difficulty</h2>
          <p className="text-xs text-slate-500 mt-0.5">Unique problems passed</p>
          <div className="h-64 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={difficultyBreakdown.filter((d) => d.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {difficultyBreakdown
                    .filter((d) => d.value > 0)
                    .map((entry) => (
                      <Cell key={entry.difficulty} fill={DIFF_COLORS[entry.difficulty]} />
                    ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', borderColor: '#E2E8F0', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Topic Accuracy Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Topic accuracy</h2>
          <p className="text-xs text-slate-500 mt-0.5">Identify weaker topics to prioritize in your daily queue</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 pl-6 pr-3">Topic</th>
                <th className="py-3 px-3 text-right">Attempts</th>
                <th className="py-3 px-3 text-right">Passed</th>
                <th className="py-3 pl-3 pr-6 text-right">Pass rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {topicStats.map((row) => (
                <tr key={row.topic} className="hover:bg-slate-50/60">
                  <td className="py-3 pl-6 pr-3 font-medium text-slate-900">{row.topic}</td>
                  <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                    {row.attempted}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                    {row.passed}
                  </td>
                  <td className="py-3 pl-3 pr-6 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {row.passRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Submissions */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Recent submissions</h2>
        </div>
        <div className="divide-y divide-slate-200">
          {attempts.slice(0, 15).map((a) => (
            <div key={a.id} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <p className="font-medium text-slate-900 truncate">{a.problemTitle}</p>
                <p className="text-slate-500 mt-0.5 tabular-nums">
                  {getTopicName(a.topic)} · {FORMAT_LABELS[a.format]} · <span className="capitalize">{a.difficulty}</span> · {new Date(a.createdAtMs).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0 tabular-nums">
                <span className="font-mono text-slate-600">
                  {a.testsPassed}/{a.testsTotal} passed
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    a.passed ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {a.passed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  {a.passed ? 'Passed' : 'Failed'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
