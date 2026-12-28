import {
  CheckCircle2,
  Database,
  Globe,
  Layers,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DSA_TOPICS } from '../data/topics';
import {
  clearScraperSource,
  expandVariants,
  importDataset,
  runScraperSource,
} from '../lib/api';
import type {
  ProblemSource,
  ScraperStatusResponse,
  ScrapeSnapshotRecord,
} from '../types/dsa';

interface ScraperViewProps {
  status: ScraperStatusResponse | null;
  scrapeHistory: ScrapeSnapshotRecord[];
  onRefreshStatus: () => Promise<void>;
  onRecordScrapeSnapshot: (snap: {
    source: Exclude<ProblemSource, 'curated'>;
    label: string;
    fetchedCount: number;
    topicsCount: number;
  }) => Promise<void>;
}

export function ScraperView({
  status,
  scrapeHistory,
  onRefreshStatus,
  onRecordScrapeSnapshot,
}: ScraperViewProps) {
  const [busySource, setBusySource] = useState<string | null>(null);
  const [customUrl, setCustomUrl] = useState('');
  const [importText, setImportText] = useState('');
  const [targetTotal, setTargetTotal] = useState(100000);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const handleRunSource = async (source: 'codeforces' | 'atcoder' | 'custom_url') => {
    setFeedback(null);
    setBusySource(source);
    try {
      const result = await runScraperSource({
        source,
        customUrl: source === 'custom_url' ? customUrl.trim() : undefined,
      });
      await onRefreshStatus();
      await onRecordScrapeSnapshot({
        source,
        label:
          source === 'codeforces'
            ? 'Codeforces Public API'
            : source === 'atcoder'
            ? 'AtCoder Problems API'
            : customUrl.trim().slice(0, 100) || 'Custom HTTPS Dataset',
        fetchedCount: result.fetchedCount,
        topicsCount: result.topicsCount,
      });
      setFeedback({
        kind: 'ok',
        text: `Extracted ${result.fetchedCount.toLocaleString()} problems across ${result.topicsCount} topics.`,
      });
      if (source === 'custom_url') setCustomUrl('');
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Extraction failed.',
      });
    } finally {
      setBusySource(null);
    }
  };

  const handleImportSubmit = async () => {
    if (!importText.trim()) return;
    setFeedback(null);
    setBusySource('file_upload');
    try {
      const result = await importDataset({ content: importText });
      await onRefreshStatus();
      await onRecordScrapeSnapshot({
        source: 'file_upload',
        label: 'Local JSON/CSV Import',
        fetchedCount: result.fetchedCount,
        topicsCount: result.topicsCount,
      });
      setFeedback({
        kind: 'ok',
        text: `Imported ${result.fetchedCount.toLocaleString()} problem records into your catalog.`,
      });
      setImportText('');
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not import dataset.',
      });
    } finally {
      setBusySource(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleExpandVariants = async () => {
    setFeedback(null);
    setBusySource('variant_index');
    try {
      const result = await expandVariants(targetTotal);
      await onRefreshStatus();
      await onRecordScrapeSnapshot({
        source: 'variant_index',
        label: `Drill Index Expanded to ${targetTotal.toLocaleString()}`,
        fetchedCount: result.fetchedCount,
        topicsCount: result.topicsCount,
      });
      setFeedback({
        kind: 'ok',
        text: `Generated ${result.fetchedCount.toLocaleString()} MCQ, debugging, and full-code drill entries. Total index: ${result.totalProblems.toLocaleString()}.`,
      });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Variant expansion failed.',
      });
    } finally {
      setBusySource(null);
    }
  };

  const handleClear = async (source: ProblemSource) => {
    setBusySource(`clear-${source}`);
    setFeedback(null);
    try {
      await clearScraperSource(source);
      await onRefreshStatus();
      setFeedback({ kind: 'ok', text: `Cleared ${source} index.` });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Could not clear source.',
      });
    } finally {
      setBusySource(null);
    }
  };

  const total = status?.totalProblems ?? 0;
  const capacity = status?.targetCapacity ?? 100000;
  const fillPct = Math.min(100, (total / capacity) * 100);

  const chartData = DSA_TOPICS.map((t) => ({
    topic: t.shortName,
    count: status?.topicCounts[t.id] ?? 0,
  })).sort((a, b) => b.count - a.count);

  const getSourceCount = (src: ProblemSource) =>
    status?.sources.find((s) => s.source === src)?.count ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Web Scraper & Problem Indexer
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Extract real DSA problems from public competitive programming APIs or import JSON/CSV datasets, then organize them into MCQ, debugging, and full-code drills up to 100,000 entries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onRefreshStatus()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 self-start md:self-auto whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh counts
        </button>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-lg border text-sm ${
            feedback.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Capacity Progress Overview */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <span className="text-xs font-medium text-slate-500">Catalog capacity</span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
                {total.toLocaleString()}
              </span>
              <span className="text-sm text-slate-500 font-mono tabular-nums">
                / {capacity.toLocaleString()} indexed
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 tabular-nums">
            <span>
              Curated executable: <strong className="text-slate-900 font-mono">{(status?.curatedCount ?? 0).toLocaleString()}</strong>
            </span>
            <span>
              External fetched: <strong className="text-slate-900 font-mono">{(status?.realFetchedCount ?? 0).toLocaleString()}</strong>
            </span>
            <span>
              Practice variants: <strong className="text-slate-900 font-mono">{(status?.variantCount ?? 0).toLocaleString()}</strong>
            </span>
          </div>
        </div>

        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
          <div
            className="bg-emerald-600 h-full transition-all duration-300"
            style={{ width: `${Math.min(100, ((status?.curatedCount ?? 0) / capacity) * 100)}%` }}
          />
          <div
            className="bg-blue-700 h-full transition-all duration-300"
            style={{ width: `${Math.min(100, ((status?.realFetchedCount ?? 0) / capacity) * 100)}%` }}
          />
          <div
            className="bg-slate-400 h-full transition-all duration-300"
            style={{ width: `${Math.min(100, ((status?.variantCount ?? 0) / capacity) * 100)}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 tabular-nums">
          {fillPct.toFixed(1)}% of 100,000 target filled. Live API extraction fetches authentic Codeforces & AtCoder tasks; the variant expander generates structured MCQ, debugging, and coding drills from your real fetched base.
        </p>
      </section>

      {/* Primary Live Extractors */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
              <span>Live Public API</span>
              <span className="font-mono tabular-nums">
                {getSourceCount('codeforces').toLocaleString()} indexed
              </span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">Codeforces Problemset</h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Fetches the official Codeforces problemset feed directly from the server, mapping algorithmic tags into all 14 DSA topics and difficulty ratings (800–3500) into Easy, Medium, and Hard tiers.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={busySource !== null}
              onClick={() => void handleRunSource('codeforces')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 transition-colors"
            >
              {busySource === 'codeforces' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Globe className="w-3.5 h-3.5" />
              )}
              {busySource === 'codeforces' ? 'Extracting...' : 'Extract Codeforces'}
            </button>
            {getSourceCount('codeforces') > 0 && (
              <button
                type="button"
                disabled={busySource !== null}
                onClick={() => void handleClear('codeforces')}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
              <span>Live Public API</span>
              <span className="font-mono tabular-nums">
                {getSourceCount('atcoder').toLocaleString()} indexed
              </span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">AtCoder Problems Archive</h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Pulls real ABC, ARC, AGC, and DP educational tasks with calibrated difficulty models via the public Kenkoooo AtCoder index and links directly to each task statement.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={busySource !== null}
              onClick={() => void handleRunSource('atcoder')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 transition-colors"
            >
              {busySource === 'atcoder' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
              {busySource === 'atcoder' ? 'Extracting...' : 'Extract AtCoder'}
            </button>
            {getSourceCount('atcoder') > 0 && (
              <button
                type="button"
                disabled={busySource !== null}
                onClick={() => void handleClear('atcoder')}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Expand to 100,000 Structured Drills */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-base font-semibold text-slate-900">
              Generate structured MCQ, debugging & coding drills up to 100,000
            </h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Multiplies your currently indexed real problems into distinct MCQ complexity checks, debugging repairs, and full-code practice entries organized across all topics and difficulty tiers.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <select
              aria-label="Target catalog size"
              value={targetTotal}
              onChange={(e) => setTargetTotal(Number(e.target.value))}
              className="px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
            >
              {[10000, 25000, 50000, 100000].map((v) => (
                <option key={v} value={v}>
                  {v.toLocaleString()} total
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={busySource !== null}
              onClick={() => void handleExpandVariants()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
            >
              {busySource === 'variant_index' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Layers className="w-3.5 h-3.5" />
              )}
              {busySource === 'variant_index' ? 'Indexing...' : 'Build drill index'}
            </button>
            {getSourceCount('variant_index') > 0 && (
              <button
                type="button"
                disabled={busySource !== null}
                onClick={() => void handleClear('variant_index')}
                className="px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Custom HTTPS URL + Local Dataset Importer */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Extract from public HTTPS URL</h2>
            <p className="mt-1 text-xs text-slate-600">
              Supports JSON or CSV endpoints from allowlisted public hosts (<span className="font-mono">raw.githubusercontent.com</span>, <span className="font-mono">gist.githubusercontent.com</span>, <span className="font-mono">codeforces.com</span>, <span className="font-mono">kenkoooo.com</span>).
            </p>
          </div>
          <div className="flex gap-2">
            <input
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://raw.githubusercontent.com/..."
              className="flex-1 min-w-0 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="button"
              disabled={!customUrl.trim() || busySource !== null}
              onClick={() => void handleRunSource('custom_url')}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              {busySource === 'custom_url' ? 'Fetching...' : 'Fetch'}
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Import local JSON or CSV</h2>
              <p className="mt-1 text-xs text-slate-600">
                Upload or paste rows containing <span className="font-mono">title</span>, <span className="font-mono">topic</span>, <span className="font-mono">difficulty</span>, and optional <span className="font-mono">url</span>.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0">
              <Upload className="w-3.5 h-3.5" />
              Choose file
              <input
                type="file"
                accept=".json,.csv,.txt"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={3}
            placeholder={'title,topic,difficulty,format\nWord Ladder,graphs,hard,code'}
            className="w-full p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="button"
            disabled={!importText.trim() || busySource !== null}
            onClick={() => void handleImportSubmit()}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-45"
          >
            {busySource === 'file_upload' ? 'Importing...' : 'Import dataset'}
          </button>
        </div>
      </section>

      {/* Topic Index Distribution */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">Topic distribution in current index</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live problem counts organized across all 14 canonical DSA categories
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="topic"
                tick={{ fontSize: 11, fill: '#475569' }}
                angle={-25}
                textAnchor="end"
                height={52}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#475569' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#F1F5F9' }}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" name="Problems" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Sync History */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Extraction history</h2>
          <p className="text-xs text-slate-500 mt-0.5">Saved runs synced to your account</p>
        </div>
        {scrapeHistory.length === 0 ? (
          <p className="px-6 py-8 text-xs text-slate-500">
            No extraction runs logged yet. Run Codeforces, AtCoder, or a local import above to begin building your index.
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {scrapeHistory.map((run) => (
              <div key={run.id} className="px-6 py-3.5 flex items-center justify-between gap-4 text-xs">
                <div className="min-w-0">
                  <div className="font-medium text-slate-900 inline-flex items-center gap-1.5 truncate">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="truncate">{run.label}</span>
                  </div>
                  <p className="text-slate-500 mt-0.5">
                    {new Date(run.createdAtMs).toLocaleString()} · {run.topicsCount} topics mapped
                  </p>
                </div>
                <span className="font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap shrink-0">
                  +{run.fetchedCount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
