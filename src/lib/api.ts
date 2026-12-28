import type {
  Difficulty,
  PracticeFormat,
  ProblemDetail,
  ProblemSource,
  ProblemsListResponse,
  ProblemSummary,
  ScraperStatusResponse,
} from '../types/dsa';

async function readJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchScraperStatus(): Promise<ScraperStatusResponse> {
  return readJson<ScraperStatusResponse>(await fetch('/api/scraper/status'));
}

export async function runScraperSource(payload: {
  source: 'codeforces' | 'atcoder' | 'custom_url';
  customUrl?: string;
}): Promise<{ source: ProblemSource; fetchedCount: number; topicsCount: number; totalProblems: number }> {
  return readJson(
    await fetch('/api/scraper/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  );
}

export async function importDataset(payload: {
  content: string;
  label?: string;
}): Promise<{ source: ProblemSource; fetchedCount: number; topicsCount: number; totalProblems: number }> {
  return readJson(
    await fetch('/api/scraper/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  );
}

export async function expandVariants(targetTotal: number): Promise<{
  source: ProblemSource;
  fetchedCount: number;
  topicsCount: number;
  totalProblems: number;
}> {
  return readJson(
    await fetch('/api/scraper/expand-variants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetTotal }),
    })
  );
}

export async function clearScraperSource(source: ProblemSource): Promise<{ ok: boolean; totalProblems: number }> {
  return readJson(await fetch(`/api/scraper/source/${encodeURIComponent(source)}`, { method: 'DELETE' }));
}

export async function fetchProblems(params: {
  topic?: string;
  difficulty?: 'all' | Difficulty;
  format?: 'all' | PracticeFormat;
  source?: 'all' | ProblemSource;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<ProblemsListResponse> {
  const sp = new URLSearchParams();
  if (params.topic && params.topic !== 'all') sp.set('topic', params.topic);
  if (params.difficulty && params.difficulty !== 'all') sp.set('difficulty', params.difficulty);
  if (params.format && params.format !== 'all') sp.set('format', params.format);
  if (params.source && params.source !== 'all') sp.set('source', params.source);
  if (params.q) sp.set('q', params.q);
  if (params.page) sp.set('page', String(params.page));
  if (params.limit) sp.set('limit', String(params.limit));
  return readJson<ProblemsListResponse>(await fetch(`/api/problems?${sp.toString()}`));
}

export async function fetchDailyQueue(params: {
  difficulty?: 'all' | Difficulty;
  topic?: string;
}): Promise<{ dateKey: string; items: ProblemSummary[] }> {
  const sp = new URLSearchParams();
  if (params.difficulty && params.difficulty !== 'all') sp.set('difficulty', params.difficulty);
  if (params.topic && params.topic !== 'all') sp.set('topic', params.topic);
  return readJson(await fetch(`/api/problems/daily?${sp.toString()}`));
}

export async function fetchProblemDetail(id: string): Promise<ProblemDetail> {
  return readJson<ProblemDetail>(await fetch(`/api/problems/${encodeURIComponent(id)}`));
}
