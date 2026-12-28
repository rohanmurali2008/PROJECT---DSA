import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Search,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DSA_TOPICS } from '../data/topics';
import { fetchProblems } from '../lib/api';
import type {
  Difficulty,
  PracticeFormat,
  ProblemSource,
  ProblemsListResponse,
  ProblemSummary,
} from '../types/dsa';

interface ProblemsViewProps {
  initialTopic: string;
  onTopicChange: (topic: string) => void;
  solvedIds: Set<string>;
  bookmarkedIds: Set<string>;
  catalogVersion: number;
  onOpenProblem: (problem: ProblemSummary) => void;
  onToggleBookmark: (problem: ProblemSummary) => void;
  onGoToScraper: () => void;
}

const SOURCE_LABEL: Record<ProblemSource, string> = {
  curated: 'Curated',
  codeforces: 'Codeforces',
  atcoder: 'AtCoder',
  custom_url: 'Custom URL',
  file_upload: 'Imported',
  variant_index: 'Variant',
};

const FORMAT_LABEL: Record<PracticeFormat, string> = {
  mcq: 'MCQ',
  debug: 'Debugging',
  code: 'Full Code',
};

const DIFF_TEXT: Record<Difficulty, string> = {
  easy: 'text-emerald-700',
  medium: 'text-amber-700',
  hard: 'text-rose-700',
};

export function ProblemsView({
  initialTopic,
  onTopicChange,
  solvedIds,
  bookmarkedIds,
  catalogVersion,
  onOpenProblem,
  onToggleBookmark,
  onGoToScraper,
}: ProblemsViewProps) {
  const [topic, setTopic] = useState(initialTopic);
  const [difficulty, setDifficulty] = useState<'all' | Difficulty>('all');
  const [format, setFormat] = useState<'all' | PracticeFormat>('all');
  const [source, setSource] = useState<'all' | ProblemSource>('all');
  const [queryText, setQueryText] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ProblemsListResponse | null>(null);

  useEffect(() => {
    setTopic(initialTopic);
    setPage(1);
  }, [initialTopic]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(queryText);
      setPage(1);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [queryText]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void fetchProblems({
      topic,
      difficulty,
      format,
      source,
      q: debouncedQuery,
      page,
      limit: 25,
    })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load problems.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [topic, difficulty, format, source, debouncedQuery, page, catalogVersion]);

  const handleTopicSelect = (next: string) => {
    setTopic(next);
    setPage(1);
    onTopicChange(next);
  };

  const exportUrl = (type: 'csv' | 'json') => {
    const sp = new URLSearchParams({ type });
    if (topic !== 'all') sp.set('topic', topic);
    if (difficulty !== 'all') sp.set('difficulty', difficulty);
    if (format !== 'all') sp.set('format', format);
    if (source !== 'all') sp.set('source', source);
    return `/api/export/problems?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Problem Library
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {data ? `${data.total.toLocaleString()} matching problems` : 'Loading catalog...'} · Filter by topic, difficulty, format, or scraped source
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={exportUrl('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </a>
          <a
            href={exportUrl('json')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </a>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search problem titles, topics, or tags..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <select
            aria-label="Filter by topic"
            value={topic}
            onChange={(e) => handleTopicSelect(e.target.value)}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All topics</option>
            {DSA_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by source"
            value={source}
            onChange={(e) => {
              setSource(e.target.value as 'all' | ProblemSource);
              setPage(1);
            }}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All sources</option>
            <option value="curated">Curated Executable</option>
            <option value="codeforces">Codeforces</option>
            <option value="atcoder">AtCoder</option>
            <option value="custom_url">Custom URL</option>
            <option value="file_upload">Imported File</option>
            <option value="variant_index">Practice Variants</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDifficulty(d);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 capitalize ${
                  difficulty === d ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {d === 'all' ? 'All difficulty' : d}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['all', 'mcq', 'debug', 'code'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFormat(f);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  format === f ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f === 'all' ? 'All formats' : FORMAT_LABEL[f]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {error ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-rose-700">{error}</p>
          </div>
        ) : loading ? (
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="px-5 py-3.5 flex items-center justify-between animate-pulse">
                <div className="h-4 w-1/3 bg-slate-200 rounded" />
                <div className="h-4 w-1/4 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900">No problems found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing filters or extract Codeforces & AtCoder problems in the Scraper tab.
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  handleTopicSelect('all');
                  setDifficulty('all');
                  setFormat('all');
                  setSource('all');
                  setQueryText('');
                }}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={onGoToScraper}
                className="px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
              >
                Open Scraper
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3">Problem</th>
                  <th className="py-3 px-3 whitespace-nowrap">Topic</th>
                  <th className="py-3 px-3 whitespace-nowrap">Format</th>
                  <th className="py-3 px-3 whitespace-nowrap">Difficulty</th>
                  <th className="py-3 px-3 whitespace-nowrap text-right">Rating</th>
                  <th className="py-3 px-3 whitespace-nowrap">Source</th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {data.items.map((item) => {
                  const solved = solvedIds.has(item.id);
                  const saved = bookmarkedIds.has(item.id);
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/90 transition-colors"
                    >
                      <td className="py-3 pl-5 pr-3 max-w-sm">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenProblem(item)}
                            className="font-medium text-slate-900 hover:text-blue-700 text-left truncate"
                          >
                            {item.title}
                          </button>
                          {solved && (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Solved
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                        {item.topicName}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                        {FORMAT_LABEL[item.format]}
                      </td>
                      <td className={`py-3 px-3 text-xs font-medium capitalize whitespace-nowrap ${DIFF_TEXT[item.difficulty]}`}>
                        {item.difficulty}
                      </td>
                      <td className="py-3 px-3 text-xs font-mono text-slate-600 text-right tabular-nums whitespace-nowrap">
                        {item.rating ?? '—'}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 whitespace-nowrap">
                        {item.externalUrl && item.externalUrl.startsWith('https://') ? (
                          <a
                            href={item.externalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 hover:text-blue-700"
                          >
                            {SOURCE_LABEL[item.source]}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          SOURCE_LABEL[item.source]
                        )}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(item)}
                            aria-label={saved ? 'Remove bookmark' : 'Bookmark problem'}
                            className={`p-1.5 rounded-md transition-colors ${
                              saved ? 'text-blue-700 bg-blue-50' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenProblem(item)}
                            className="px-3 py-1.5 text-xs font-medium text-blue-700 hover:text-white hover:bg-blue-700 border border-blue-200 hover:border-blue-700 rounded-md transition-colors"
                          >
                            Practice
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between gap-4 text-xs text-slate-600">
            <span className="tabular-nums">
              Page {data.page} of {data.totalPages.toLocaleString()} ({data.total.toLocaleString()} total)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
