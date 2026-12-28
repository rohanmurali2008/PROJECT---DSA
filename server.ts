import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { CURATED_PROBLEMS } from './src/data/curatedProblems.ts';
import { hydrateProblemDetail } from './src/data/problemGenerator.ts';
import {
  DSA_TOPICS,
  getTopicName,
  mapAtCoderDifficulty,
  mapRatingToDifficulty,
  normalizeTagToTopic,
} from './src/data/topics.ts';
import type {
  Difficulty,
  PracticeFormat,
  ProblemDetail,
  ProblemSource,
  ProblemSummary,
  ScraperSourceStatus,
} from './src/types/dsa.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TARGET_CAPACITY = 100000;
const ALLOWED_EXTERNAL_HOSTS = new Set([
  'codeforces.com',
  'kenkoooo.com',
  'raw.githubusercontent.com',
  'gist.githubusercontent.com',
  'leetcode.com',
]);

// Security: SSRF protection for user-supplied scraper URLs
function validateSafeExternalUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL format.');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Only HTTPS URLs are permitted.');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  ) {
    throw new Error('Private or loopback hosts are blocked.');
  }

  if (!ALLOWED_EXTERNAL_HOSTS.has(host)) {
    throw new Error(
      `Host "${host}" is not on the supported public DSA allowlist (${Array.from(ALLOWED_EXTERNAL_HOSTS).join(', ')}).`
    );
  }

  return parsed;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').slice(0, 110) || 'item';
}

function sanitizeExternalHref(raw?: string): string | undefined {
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:') {
      return parsed.toString().slice(0, 500);
    }
  } catch {
    return undefined;
  }
  return undefined;
}

// CSV cell formula-injection escaping
function escapeCsvCell(value: string | number | undefined): string {
  const raw = String(value ?? '');
  const guarded = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${guarded.replace(/"/g, '""')}"`;
}

// In-memory indexed problem catalog partitioned by source
const curatedSummaries: ProblemSummary[] = CURATED_PROBLEMS.map((p) => {
  const { description: _d, constraints: _c, examples: _e, hints: _h, mcq: _m, starterCode: _s, solutionCode: _sol, pythonTemplate: _py, cppTemplate: _cpp, testCases: _tc, ...summary } = p;
  return summary;
});
const curatedDetailMap = new Map<string, ProblemDetail>(CURATED_PROBLEMS.map((p) => [p.id, p]));

const sourceBuckets = new Map<ProblemSource, ProblemSummary[]>([
  ['curated', curatedSummaries],
  ['codeforces', []],
  ['atcoder', []],
  ['custom_url', []],
  ['file_upload', []],
  ['variant_index', []],
]);

const sourceMeta = new Map<ProblemSource, ScraperSourceStatus>([
  [
    'curated',
    {
      source: 'curated',
      label: 'Curated Executable Bank',
      count: curatedSummaries.length,
      lastSyncedAt: new Date().toISOString(),
      status: 'ready',
      message: 'Handcrafted MCQ, debugging, and coding drills with verified test suites.',
    },
  ],
  [
    'codeforces',
    {
      source: 'codeforces',
      label: 'Codeforces Public API',
      count: 0,
      lastSyncedAt: null,
      status: 'idle',
      message: 'Extracts real competitive programming problems with ratings and topic tags.',
      originUrl: 'https://codeforces.com/api/problemset.problems',
    },
  ],
  [
    'atcoder',
    {
      source: 'atcoder',
      label: 'AtCoder Problems API',
      count: 0,
      lastSyncedAt: null,
      status: 'idle',
      message: 'Extracts real AtCoder tasks mapped with difficulty ratings via Kenkoooo API.',
      originUrl: 'https://kenkoooo.com/atcoder/resources/problems.json',
    },
  ],
  [
    'custom_url',
    {
      source: 'custom_url',
      label: 'Custom HTTPS JSON / CSV',
      count: 0,
      lastSyncedAt: null,
      status: 'idle',
      message: 'Ingests public JSON or CSV problem sets from GitHub or supported DSA hosts.',
    },
  ],
  [
    'file_upload',
    {
      source: 'file_upload',
      label: 'Uploaded Local Dataset',
      count: 0,
      lastSyncedAt: null,
      status: 'idle',
      message: 'Direct JSON or CSV upload of DSA problem catalogs.',
    },
  ],
  [
    'variant_index',
    {
      source: 'variant_index',
      label: 'Generated Practice Variants',
      count: 0,
      lastSyncedAt: null,
      status: 'idle',
      message: 'Expands fetched problems into MCQ, Debug, and Full Code drill entries toward 100,000.',
    },
  ],
]);

let allProblemsCache: ProblemSummary[] = [];
let allProblemsById = new Map<string, ProblemSummary>();

function rebuildIndex() {
  const combined: ProblemSummary[] = [];
  const byId = new Map<string, ProblemSummary>();

  for (const [src, list] of sourceBuckets.entries()) {
    const meta = sourceMeta.get(src);
    if (meta) {
      meta.count = list.length;
    }
    for (const item of list) {
      if (!byId.has(item.id)) {
        byId.set(item.id, item);
        combined.push(item);
      }
    }
  }

  allProblemsCache = combined;
  allProblemsById = byId;
}

rebuildIndex();

function computeFacets(items: ProblemSummary[]) {
  const topicCounts: Record<string, number> = {};
  for (const t of DSA_TOPICS) topicCounts[t.id] = 0;

  const difficultyCounts: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 };
  const formatCounts: Record<PracticeFormat, number> = { mcq: 0, debug: 0, code: 0 };

  for (const p of items) {
    topicCounts[p.topic] = (topicCounts[p.topic] || 0) + 1;
    difficultyCounts[p.difficulty] = (difficultyCounts[p.difficulty] || 0) + 1;
    formatCounts[p.format] = (formatCounts[p.format] || 0) + 1;
  }

  return { topicCounts, difficultyCounts, formatCounts };
}

function assignDeterministicFormat(seed: string): PracticeFormat {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum = (sum + seed.charCodeAt(i) * (i + 1)) % 10;
  if (sum < 4) return 'code';
  if (sum < 7) return 'mcq';
  return 'debug';
}

async function fetchWithTimeout(url: string, timeoutMs = 15000): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'AlgoHarvest-DSA-Indexer/1.0',
        Accept: 'application/json,text/csv,text/plain;q=0.9,*/*;q=0.8',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function scrapeCodeforces(): Promise<ProblemSummary[]> {
  const res = await fetchWithTimeout('https://codeforces.com/api/problemset.problems', 20000);
  if (!res.ok) {
    throw new Error(`Codeforces API returned HTTP ${res.status}.`);
  }
  const json = (await res.json()) as {
    status?: string;
    result?: {
      problems?: Array<{
        contestId?: number;
        index?: string;
        name?: string;
        rating?: number;
        tags?: string[];
      }>;
    };
  };

  if (json.status !== 'OK' || !Array.isArray(json.result?.problems)) {
    throw new Error('Unexpected payload structure from Codeforces API.');
  }

  const out: ProblemSummary[] = [];
  for (const p of json.result.problems) {
    if (!p.contestId || !p.index || !p.name) continue;
    const rawId = `cf-${p.contestId}-${p.index}`;
    const id = sanitizeId(rawId);
    const tags = Array.isArray(p.tags) ? p.tags.slice(0, 6).map(String) : [];
    const topic = normalizeTagToTopic(tags);
    const difficulty = mapRatingToDifficulty(p.rating);
    const format = assignDeterministicFormat(id);

    out.push({
      id,
      title: String(p.name).slice(0, 140),
      topic,
      topicName: getTopicName(topic),
      difficulty,
      format,
      source: 'codeforces',
      rating: typeof p.rating === 'number' ? p.rating : undefined,
      tags,
      externalUrl: `https://codeforces.com/problemset/problem/${encodeURIComponent(String(p.contestId))}/${encodeURIComponent(String(p.index))}`,
      estimatedMinutes: format === 'mcq' ? 4 : difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 35,
      isExecutable: true,
      summary: `${getTopicName(topic)} problem from Codeforces Contest ${p.contestId}${p.rating ? ` · Rating ${p.rating}` : ''}.`,
    });
  }

  return out;
}

async function scrapeAtCoder(): Promise<ProblemSummary[]> {
  const [problemsRes, modelsRes] = await Promise.all([
    fetchWithTimeout('https://kenkoooo.com/atcoder/resources/problems.json', 20000),
    fetchWithTimeout('https://kenkoooo.com/atcoder/resources/problem-models.json', 20000).catch(() => null),
  ]);

  if (!problemsRes.ok) {
    throw new Error(`AtCoder API returned HTTP ${problemsRes.status}.`);
  }

  const problems = (await problemsRes.json()) as Array<{
    id?: string;
    contest_id?: string;
    title?: string;
    problem_index?: string;
  }>;

  if (!Array.isArray(problems)) {
    throw new Error('Unexpected payload structure from AtCoder API.');
  }

  const models: Record<string, { difficulty?: number }> =
    modelsRes && modelsRes.ok ? ((await modelsRes.json()) as Record<string, { difficulty?: number }>) : {};

  const out: ProblemSummary[] = [];
  for (const p of problems) {
    if (!p.id || !p.contest_id || !p.title) continue;
    const id = sanitizeId(`ac-${p.id}`);
    const model = models[p.id];
    const { difficulty, normalizedRating } = mapAtCoderDifficulty(model?.difficulty);
    const topicIdx = Math.abs(
      p.id.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 0)
    ) % DSA_TOPICS.length;
    const contestKind = p.contest_id.startsWith('dp')
      ? 'dynamic-programming'
      : p.contest_id.startsWith('arc')
      ? DSA_TOPICS[topicIdx].id
      : p.contest_id.startsWith('agc')
      ? 'greedy'
      : DSA_TOPICS[topicIdx].id;

    const format = assignDeterministicFormat(id);

    out.push({
      id,
      title: String(p.title).replace(/^[A-H]\.\s*/i, '').slice(0, 140),
      topic: contestKind,
      topicName: getTopicName(contestKind),
      difficulty,
      format,
      source: 'atcoder',
      rating: normalizedRating,
      tags: [p.contest_id.toUpperCase(), getTopicName(contestKind).toLowerCase()],
      externalUrl: `https://atcoder.jp/contests/${encodeURIComponent(p.contest_id)}/tasks/${encodeURIComponent(p.id)}`,
      estimatedMinutes: format === 'mcq' ? 4 : difficulty === 'easy' ? 12 : difficulty === 'medium' ? 22 : 35,
      isExecutable: true,
      summary: `${getTopicName(contestKind)} task from AtCoder ${p.contest_id.toUpperCase()} · Est. Rating ${normalizedRating}.`,
    });
  }

  return out;
}

function parseGenericRecords(rawText: string, source: 'custom_url' | 'file_upload'): ProblemSummary[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  let rows: Array<Record<string, unknown>> = [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed) as unknown;
    if (Array.isArray(parsed)) {
      rows = parsed.filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'));
    } else if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      const candidate = obj.problems ?? obj.items ?? obj.data ?? obj.stat_status_pairs;
      if (Array.isArray(candidate)) {
        rows = candidate.filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'));
      }
    }
  } else {
    // Simple safe CSV parser supporting quoted commas
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) return [];
    const splitCsvLine = (line: string): string[] => {
      const cols: string[] = [];
      let cur = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            cur += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === ',' && !inQuotes) {
          cols.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      cols.push(cur.trim());
      return cols;
    };

    const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
    for (let i = 1; i < Math.min(lines.length, 25001); i++) {
      const vals = splitCsvLine(lines[i]);
      const obj: Record<string, unknown> = {};
      headers.forEach((h, idx) => {
        obj[h] = vals[idx] ?? '';
      });
      rows.push(obj);
    }
  }

  const out: ProblemSummary[] = [];
  for (let i = 0; i < Math.min(rows.length, 25000); i++) {
    const r = rows[i];
    const title = String(r.title ?? r.name ?? r.question ?? '').trim();
    if (!title) continue;

    const rawTopic = r.topic ?? r.category ?? r.tags ?? '';
    const tags = Array.isArray(rawTopic)
      ? rawTopic.map(String).slice(0, 6)
      : String(rawTopic)
          .split(/[;|,]/)
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 6);

    const topic = normalizeTagToTopic(tags.length ? tags : [title]);
    const diffRaw = String(r.difficulty ?? r.level ?? '').toLowerCase();
    const ratingNum = Number(r.rating);
    const difficulty: Difficulty =
      diffRaw === 'easy' || diffRaw === 'medium' || diffRaw === 'hard'
        ? diffRaw
        : !Number.isNaN(ratingNum) && ratingNum > 0
        ? mapRatingToDifficulty(ratingNum)
        : 'medium';

    const formatRaw = String(r.format ?? r.type ?? '').toLowerCase();
    const format: PracticeFormat =
      formatRaw === 'mcq' || formatRaw === 'debug' || formatRaw === 'code'
        ? formatRaw
        : assignDeterministicFormat(`${source}-${i}-${title}`);

    const id = sanitizeId(`${source === 'custom_url' ? 'url' : 'imp'}-${i + 1}-${title.slice(0, 28)}`);
    const externalUrl = sanitizeExternalHref(typeof r.url === 'string' ? r.url : typeof r.link === 'string' ? r.link : undefined);

    out.push({
      id,
      title: title.slice(0, 140),
      topic,
      topicName: getTopicName(topic),
      difficulty,
      format,
      source,
      rating: !Number.isNaN(ratingNum) && ratingNum > 0 ? ratingNum : undefined,
      tags,
      externalUrl,
      estimatedMinutes: format === 'mcq' ? 4 : difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 30,
      isExecutable: true,
      summary: `${getTopicName(topic)} problem imported from ${source === 'custom_url' ? 'custom URL' : 'local dataset'}.`,
    });
  }

  return out;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '12mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, totalProblems: allProblemsCache.length });
});

// Scraper status & live facets
app.get('/api/scraper/status', (_req: Request, res: Response) => {
  const { topicCounts, difficultyCounts, formatCounts } = computeFacets(allProblemsCache);
  const realFetchedCount =
    (sourceBuckets.get('codeforces')?.length ?? 0) +
    (sourceBuckets.get('atcoder')?.length ?? 0) +
    (sourceBuckets.get('custom_url')?.length ?? 0) +
    (sourceBuckets.get('file_upload')?.length ?? 0);
  const curatedCount = sourceBuckets.get('curated')?.length ?? 0;
  const variantCount = sourceBuckets.get('variant_index')?.length ?? 0;

  res.json({
    totalProblems: allProblemsCache.length,
    targetCapacity: TARGET_CAPACITY,
    realFetchedCount,
    curatedCount,
    variantCount,
    sources: Array.from(sourceMeta.values()),
    topicCounts,
    difficultyCounts,
    formatCounts,
  });
});

// Live scraper execution
const runScraperSchema = z.object({
  source: z.enum(['codeforces', 'atcoder', 'custom_url']),
  customUrl: z.string().max(1000).optional(),
});

app.post('/api/scraper/run', async (req: Request, res: Response) => {
  const parsed = runScraperSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid scraper parameters.' });
    return;
  }

  const { source, customUrl } = parsed.data;
  const meta = sourceMeta.get(source);
  if (meta) {
    meta.status = 'syncing';
    meta.message = 'Fetching external dataset...';
  }

  try {
    let extracted: ProblemSummary[] = [];
    if (source === 'codeforces') {
      extracted = await scrapeCodeforces();
    } else if (source === 'atcoder') {
      extracted = await scrapeAtCoder();
    } else if (source === 'custom_url') {
      if (!customUrl) {
        throw new Error('Provide an HTTPS JSON or CSV URL from an allowlisted public host.');
      }
      const safeUrl = validateSafeExternalUrl(customUrl);
      const response = await fetchWithTimeout(safeUrl.toString(), 15000);
      if (!response.ok) {
        throw new Error(`Remote URL returned HTTP ${response.status}.`);
      }
      const text = await response.text();
      if (text.length > 15 * 1024 * 1024) {
        throw new Error('Remote response exceeds the 15 MB safety limit.');
      }
      extracted = parseGenericRecords(text, 'custom_url');
      if (extracted.length === 0) {
        throw new Error('No recognizable problem rows found (expected JSON array or CSV with title/topic/difficulty columns).');
      }
    }

    sourceBuckets.set(source, extracted);
    if (meta) {
      meta.status = 'ready';
      meta.lastSyncedAt = new Date().toISOString();
      meta.count = extracted.length;
      meta.message = `Extracted ${extracted.length.toLocaleString()} problems successfully.`;
      if (source === 'custom_url' && customUrl) {
        meta.originUrl = customUrl;
      }
    }
    rebuildIndex();

    const uniqueTopics = new Set(extracted.map((x) => x.topic)).size;
    res.json({
      source,
      fetchedCount: extracted.length,
      topicsCount: uniqueTopics,
      totalProblems: allProblemsCache.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach remote source.';
    if (meta) {
      meta.status = 'error';
      meta.message = message;
    }
    res.status(502).json({ error: message });
  }
});

// Direct JSON/CSV bulk upload
const importSchema = z.object({
  content: z.string().min(1).max(10 * 1024 * 1024),
  label: z.string().max(120).optional(),
});

app.post('/api/scraper/import', (req: Request, res: Response) => {
  const parsed = importSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid import payload (max 10 MB text).' });
    return;
  }

  try {
    const extracted = parseGenericRecords(parsed.data.content, 'file_upload');
    if (extracted.length === 0) {
      res.status(400).json({ error: 'No valid problem records found. Provide JSON array or CSV with a title column.' });
      return;
    }

    const existing = sourceBuckets.get('file_upload') ?? [];
    const merged = [...existing, ...extracted].slice(0, 50000);
    sourceBuckets.set('file_upload', merged);

    const meta = sourceMeta.get('file_upload');
    if (meta) {
      meta.status = 'ready';
      meta.lastSyncedAt = new Date().toISOString();
      meta.count = merged.length;
      meta.message = `Imported ${extracted.length.toLocaleString()} records (${merged.length.toLocaleString()} total uploaded).`;
    }
    rebuildIndex();

    res.json({
      source: 'file_upload',
      fetchedCount: extracted.length,
      topicsCount: new Set(extracted.map((x) => x.topic)).size,
      totalProblems: allProblemsCache.length,
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to parse JSON or CSV payload.' });
  }
});

// Expand base problems into MCQ, Debug, and Full Code practice variants up to TARGET_CAPACITY (100,000)
const expandSchema = z.object({
  targetTotal: z.number().int().min(100).max(TARGET_CAPACITY).default(TARGET_CAPACITY),
});

app.post('/api/scraper/expand-variants', (req: Request, res: Response) => {
  const parsed = expandSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'targetTotal must be between 100 and 100,000.' });
    return;
  }

  const baseSources: ProblemSummary[] = [
    ...(sourceBuckets.get('codeforces') ?? []),
    ...(sourceBuckets.get('atcoder') ?? []),
    ...(sourceBuckets.get('custom_url') ?? []),
    ...(sourceBuckets.get('file_upload') ?? []),
    ...(sourceBuckets.get('curated') ?? []),
  ];

  const needed = Math.max(0, parsed.data.targetTotal - baseSources.length);
  const formats: PracticeFormat[] = ['mcq', 'debug', 'code'];
  const variantLabels: Record<PracticeFormat, string> = {
    mcq: 'Complexity & Concept MCQ',
    debug: 'Debugging Drill',
    code: 'Full Code Drill',
  };

  const variants: ProblemSummary[] = [];
  if (needed > 0 && baseSources.length > 0) {
    for (let i = 0; i < needed; i++) {
      const origin = baseSources[i % baseSources.length];
      const round = Math.floor(i / baseSources.length);
      const nextFormat = formats[(formats.indexOf(origin.format) + 1 + round) % formats.length];
      const id = sanitizeId(`var-${i + 1}-${origin.id.slice(0, 60)}`);

      variants.push({
        id,
        title: `${origin.title} — ${variantLabels[nextFormat]}`,
        topic: origin.topic,
        topicName: origin.topicName,
        difficulty: origin.difficulty,
        format: nextFormat,
        source: 'variant_index',
        rating: origin.rating,
        tags: origin.tags,
        externalUrl: origin.externalUrl,
        estimatedMinutes: nextFormat === 'mcq' ? 4 : origin.difficulty === 'easy' ? 10 : 20,
        isExecutable: true,
        isGeneratedVariant: true,
        summary: `Derived ${nextFormat.toUpperCase()} drill from ${origin.title} (${origin.topicName}).`,
      });
    }
  }

  sourceBuckets.set('variant_index', variants);
  const meta = sourceMeta.get('variant_index');
  if (meta) {
    meta.status = 'ready';
    meta.lastSyncedAt = new Date().toISOString();
    meta.count = variants.length;
    meta.message = `Generated ${variants.length.toLocaleString()} practice variants from ${baseSources.length.toLocaleString()} base problems.`;
  }
  rebuildIndex();

  res.json({
    source: 'variant_index',
    fetchedCount: variants.length,
    topicsCount: new Set(variants.map((v) => v.topic)).size,
    totalProblems: allProblemsCache.length,
  });
});

// Clear a non-curated source
app.delete('/api/scraper/source/:source', (req: Request, res: Response) => {
  const source = req.params.source as ProblemSource;
  if (source === 'curated' || !sourceBuckets.has(source)) {
    res.status(400).json({ error: 'Cannot remove curated library or unknown source.' });
    return;
  }

  sourceBuckets.set(source, []);
  const meta = sourceMeta.get(source);
  if (meta) {
    meta.status = 'idle';
    meta.count = 0;
    meta.lastSyncedAt = null;
    meta.message = 'Cleared.';
  }
  rebuildIndex();

  res.json({ ok: true, totalProblems: allProblemsCache.length });
});

// Paginated, searchable, filterable problems endpoint
app.get('/api/problems', (req: Request, res: Response) => {
  const topic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
  const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty : 'all';
  const format = typeof req.query.format === 'string' ? req.query.format : 'all';
  const source = typeof req.query.source === 'string' ? req.query.source : 'all';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
  const limit = Math.min(100, Math.max(10, Number.parseInt(String(req.query.limit ?? '25'), 10) || 25));

  const filtered = allProblemsCache.filter((p) => {
    if (topic !== 'all' && p.topic !== topic) return false;
    if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
    if (format !== 'all' && p.format !== format) return false;
    if (source !== 'all' && p.source !== source) return false;
    if (q) {
      const hay = `${p.title} ${p.topicName} ${p.tags.join(' ')} ${p.source}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const { topicCounts, difficultyCounts, formatCounts } = computeFacets(filtered);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = filtered.slice(start, start + limit);

  res.json({
    items,
    total,
    page: safePage,
    limit,
    totalPages,
    topicCounts,
    difficultyCounts,
    formatCounts,
  });
});

// Deterministic daily queue balanced across MCQ, Debug, and Full Code
app.get('/api/problems/daily', (req: Request, res: Response) => {
  const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty : 'all';
  const topic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
  const dateKey = new Date().toISOString().slice(0, 10);

  const pool = allProblemsCache.filter((p) => {
    if (p.source === 'variant_index') return false;
    if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
    if (topic !== 'all' && p.topic !== topic) return false;
    return true;
  });

  // Prefer curated executable problems first, then diversify with external
  const seed = dateKey.split('-').reduce((acc, part) => acc * 31 + Number(part), 7);
  const pickFrom = (format: PracticeFormat, count: number): ProblemSummary[] => {
    const candidates = pool.filter((p) => p.format === format);
    if (candidates.length === 0) return [];
    const curatedFirst = [
      ...candidates.filter((c) => c.source === 'curated'),
      ...candidates.filter((c) => c.source !== 'curated'),
    ];
    const picked: ProblemSummary[] = [];
    const step = Math.max(1, Math.floor(curatedFirst.length / Math.max(1, count)));
    for (let i = 0; i < Math.min(count, curatedFirst.length); i++) {
      const idx = (seed + i * step) % curatedFirst.length;
      const item = curatedFirst[idx];
      if (!picked.some((x) => x.id === item.id)) {
        picked.push(item);
      }
    }
    return picked;
  };

  const dailySet = [
    ...pickFrom('mcq', 2),
    ...pickFrom('debug', 2),
    ...pickFrom('code', 2),
  ];

  // Fallback if a narrow filter missed a format
  if (dailySet.length < 4 && pool.length > 0) {
    for (const item of pool) {
      if (dailySet.length >= 6) break;
      if (!dailySet.some((d) => d.id === item.id)) dailySet.push(item);
    }
  }

  res.json({
    dateKey,
    items: dailySet,
  });
});

// Single problem hydrated detail
app.get('/api/problems/:id', (req: Request, res: Response) => {
  const id = req.params.id;
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    res.status(400).json({ error: 'Invalid problem ID.' });
    return;
  }

  const curated = curatedDetailMap.get(id);
  if (curated) {
    res.json(curated);
    return;
  }

  const summary = allProblemsById.get(id);
  if (!summary) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  res.json(hydrateProblemDetail(summary));
});

// CSV / JSON export (capped at 5,000 rows per download)
app.get('/api/export/problems', (req: Request, res: Response) => {
  const formatType = req.query.type === 'json' ? 'json' : 'csv';
  const topic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
  const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty : 'all';
  const format = typeof req.query.format === 'string' ? req.query.format : 'all';
  const source = typeof req.query.source === 'string' ? req.query.source : 'all';

  const rows = allProblemsCache
    .filter((p) => {
      if (topic !== 'all' && p.topic !== topic) return false;
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      if (format !== 'all' && p.format !== format) return false;
      if (source !== 'all' && p.source !== source) return false;
      return true;
    })
    .slice(0, 5000);

  if (formatType === 'json') {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="algoharvest-problems.json"');
    res.send(JSON.stringify(rows, null, 2));
    return;
  }

  const header = ['id', 'title', 'topic', 'difficulty', 'format', 'source', 'rating', 'tags', 'externalUrl']
    .map(escapeCsvCell)
    .join(',');
  const lines = rows.map((p) =>
    [p.id, p.title, p.topicName, p.difficulty, p.format, p.source, p.rating ?? '', p.tags.join('; '), p.externalUrl ?? '']
      .map(escapeCsvCell)
      .join(',')
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="algoharvest-problems.csv"');
  res.send([header, ...lines].join('\n'));
});

async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');

  let mountedVite = false;
  if (!isProd) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      mountedVite = true;
    } catch (err) {
      if (!fs.existsSync(distIndex)) {
        throw err;
      }
    }
  }

  if (!mountedVite && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(distIndex);
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`AlgoHarvest server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
