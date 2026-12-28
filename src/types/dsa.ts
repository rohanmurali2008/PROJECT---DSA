export type Difficulty = 'easy' | 'medium' | 'hard';
export type PracticeFormat = 'mcq' | 'debug' | 'code';
export type ProblemSource =
  | 'curated'
  | 'codeforces'
  | 'atcoder'
  | 'custom_url'
  | 'file_upload'
  | 'variant_index';

export interface TopicInfo {
  id: string;
  name: string;
  shortName: string;
  description: string;
  corePatterns: string[];
  aliases: string[];
}

export interface TestCase {
  id: string;
  label: string;
  args: unknown[];
  expected: unknown;
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface McqData {
  prompt: string;
  codeContext?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ProblemSummary {
  id: string;
  title: string;
  topic: string;
  topicName: string;
  difficulty: Difficulty;
  format: PracticeFormat;
  source: ProblemSource;
  rating?: number;
  tags: string[];
  externalUrl?: string;
  estimatedMinutes: number;
  isExecutable: boolean;
  isGeneratedVariant?: boolean;
  summary: string;
}

export interface ProblemDetail extends ProblemSummary {
  description: string;
  constraints: string[];
  examples: ProblemExample[];
  hints: string[];
  complexityTarget?: {
    time: string;
    space: string;
  };
  mcq?: McqData;
  functionName?: string;
  starterCode?: string;
  solutionCode?: string;
  pythonTemplate?: string;
  cppTemplate?: string;
  bugSummary?: string;
  testCases?: TestCase[];
}

export interface ScraperSourceStatus {
  source: ProblemSource;
  label: string;
  count: number;
  lastSyncedAt: string | null;
  status: 'idle' | 'syncing' | 'ready' | 'error';
  message?: string;
  originUrl?: string;
}

export interface ScraperStatusResponse {
  totalProblems: number;
  targetCapacity: number;
  realFetchedCount: number;
  curatedCount: number;
  variantCount: number;
  sources: ScraperSourceStatus[];
  topicCounts: Record<string, number>;
  difficultyCounts: Record<Difficulty, number>;
  formatCounts: Record<PracticeFormat, number>;
}

export interface ProblemsListResponse {
  items: ProblemSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  topicCounts: Record<string, number>;
  difficultyCounts: Record<Difficulty, number>;
  formatCounts: Record<PracticeFormat, number>;
}

export interface TestRunResult {
  testId: string;
  label: string;
  passed: boolean;
  expected: string;
  actual: string;
  error?: string;
  durationMs: number;
}

export interface CodeRunResponse {
  passed: boolean;
  testsPassed: number;
  testsTotal: number;
  results: TestRunResult[];
  logs: string[];
  runtimeError?: string;
  totalDurationMs: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  dailyGoal: number;
  targetDifficulty: 'all' | Difficulty;
  streakCount: number;
  longestStreak: number;
  lastPracticeDate: string;
  totalSolved: number;
  totalAttempted: number;
  totalTimeSec: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AttemptRecord {
  id: string;
  ownerId: string;
  problemId: string;
  problemTitle: string;
  topic: string;
  difficulty: Difficulty;
  format: PracticeFormat;
  passed: boolean;
  timeSpentSec: number;
  testsPassed: number;
  testsTotal: number;
  codeSnippet: string;
  createdAtMs: number;
}

export interface DailyLogRecord {
  ownerId: string;
  dateKey: string;
  solvedCount: number;
  attemptedCount: number;
  mcqSolved: number;
  debugSolved: number;
  codeSolved: number;
  timeSpentSec: number;
}

export interface BookmarkRecord {
  ownerId: string;
  problemId: string;
  title: string;
  topic: string;
  difficulty: Difficulty;
  format: PracticeFormat;
  source: ProblemSource;
  externalUrl: string;
  createdAtMs: number;
}

export interface ScrapeSnapshotRecord {
  id: string;
  ownerId: string;
  source: Exclude<ProblemSource, 'curated'>;
  label: string;
  fetchedCount: number;
  topicsCount: number;
  createdAtMs: number;
}

export type AppView = 'daily' | 'problems' | 'practice' | 'scraper' | 'analytics';
