import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Lightbulb,
  Play,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { executeJavaScriptTests } from '../lib/codeRunner';
import type { CodeRunResponse, ProblemDetail, ProblemSummary } from '../types/dsa';
import { CodeEditor, EditorHeaderBar } from './CodeEditor';

interface PracticeWorkspaceProps {
  problem: ProblemDetail | null;
  loading: boolean;
  isBookmarked: boolean;
  onToggleBookmark: (problem: ProblemSummary) => void;
  onBack: () => void;
  onNextProblem: () => void;
  onRecordAttempt: (payload: {
    problem: ProblemSummary;
    passed: boolean;
    timeSpentSec: number;
    testsPassed: number;
    testsTotal: number;
    codeSnippet: string;
  }) => Promise<void> | void;
}

const DIFF_TEXT = {
  easy: 'text-emerald-700',
  medium: 'text-amber-700',
  hard: 'text-rose-700',
};

const FORMAT_LABEL = {
  mcq: 'MCQ',
  debug: 'Debugging',
  code: 'Full Code',
};

export function PracticeWorkspace({
  problem,
  loading,
  isBookmarked,
  onToggleBookmark,
  onBack,
  onNextProblem,
  onRecordAttempt,
}: PracticeWorkspaceProps) {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<'javascript' | 'python' | 'cpp'>('javascript');
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<CodeRunResponse | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [mcqSubmitted, setMcqSubmitted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [activeOutputTab, setActiveOutputTab] = useState<'tests' | 'console'>('tests');
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!problem) return;
    setCode(problem.starterCode ?? '');
    setLanguage('javascript');
    setRunResult(null);
    setShowHints(false);
    setShowSolution(false);
    setSelectedOption(null);
    setMcqSubmitted(false);
    setActiveOutputTab('tests');
    setElapsedSec(0);
    startTimeRef.current = Date.now();
  }, [problem?.id]);

  useEffect(() => {
    if (!problem) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [problem?.id]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleRunCode = async () => {
    if (!problem || !problem.functionName || !problem.testCases || running) return;
    setRunning(true);
    setActiveOutputTab('tests');
    try {
      const result = await executeJavaScriptTests(code, problem.functionName, problem.testCases, 2500);
      setRunResult(result);
      await onRecordAttempt({
        problem,
        passed: result.passed,
        timeSpentSec: Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000)),
        testsPassed: result.testsPassed,
        testsTotal: result.testsTotal,
        codeSnippet: code,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitMcq = async () => {
    if (!problem || !problem.mcq || selectedOption === null || mcqSubmitted) return;
    setMcqSubmitted(true);
    const passed = selectedOption === problem.mcq.correctIndex;
    await onRecordAttempt({
      problem,
      passed,
      timeSpentSec: Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000)),
      testsPassed: passed ? 1 : 0,
      testsTotal: 1,
      codeSnippet: `MCQ choice #${selectedOption + 1}: ${problem.mcq.options[selectedOption]}`,
    });
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 animate-pulse space-y-4">
        <div className="h-5 w-40 bg-slate-200 rounded" />
        <div className="h-8 w-2/3 bg-slate-200 rounded" />
        <div className="h-64 w-full bg-slate-100 rounded-lg" />
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Select a problem to start practicing</h2>
        <p className="mt-1 text-sm text-slate-600">
          Choose any MCQ, debugging exercise, or full coding problem from Daily Practice or the Problem Library.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-5 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
        >
          Browse Daily Queue
        </button>
      </div>
    );
  }

  const displayedCode =
    language === 'python'
      ? problem.pythonTemplate || ''
      : language === 'cpp'
      ? problem.cppTemplate || ''
      : code;

  return (
    <div className="space-y-4">
      {/* Workspace Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-600 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {formatTimer(elapsedSec)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleBookmark(problem)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              isBookmarked
                ? 'text-blue-700 bg-blue-50 border-blue-200'
                : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
            {isBookmarked ? 'Saved' : 'Save'}
          </button>

          <button
            type="button"
            onClick={onNextProblem}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Next
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Specification Pane */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{problem.topicName}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-medium capitalize ${DIFF_TEXT[problem.difficulty]}`}>
                {problem.difficulty}
              </span>
              <span aria-hidden="true">·</span>
              <span>{FORMAT_LABEL[problem.format]}</span>
              {problem.rating && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">Rating {problem.rating}</span>
                </>
              )}
            </div>
            <h1 className="mt-2 text-xl font-bold text-slate-900">{problem.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
              {problem.description}
            </p>
          </div>

          {problem.bugSummary && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3.5">
              <p className="text-xs font-semibold text-amber-900">Debugging objective</p>
              <p className="mt-1 text-xs text-amber-800 leading-relaxed">
                Inspect the code carefully, fix the logic/boundary bug(s), and verify all unit tests pass.
              </p>
            </div>
          )}

          {problem.externalUrl && problem.externalUrl.startsWith('https://') && (
            <a
              href={problem.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 self-start"
            >
              View original problem statement
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          {problem.examples.length > 0 && (
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <h2 className="text-xs font-semibold text-slate-900">Examples</h2>
              {problem.examples.map((ex, i) => (
                <div key={i} className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 font-mono text-xs space-y-1">
                  <div>
                    <span className="text-slate-500">Input: </span>
                    <span className="text-slate-900">{ex.input}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Output: </span>
                    <span className="text-slate-900">{ex.output}</span>
                  </div>
                  {ex.explanation && (
                    <div className="font-sans text-slate-600 pt-0.5">{ex.explanation}</div>
                  )}
                </div>
              ))}
            </div>
          )}

          {problem.constraints.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <h2 className="text-xs font-semibold text-slate-900">Constraints & context</h2>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {problem.constraints.map((c, idx) => (
                  <li key={idx} className="font-mono">
                    · {c}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {problem.complexityTarget && (
            <div className="border-t border-slate-100 pt-4 flex items-center gap-6 text-xs text-slate-600">
              <div>
                <span className="text-slate-500">Target time: </span>
                <span className="font-mono font-medium text-slate-900">{problem.complexityTarget.time}</span>
              </div>
              <div>
                <span className="text-slate-500">Target space: </span>
                <span className="font-mono font-medium text-slate-900">{problem.complexityTarget.space}</span>
              </div>
            </div>
          )}

          {problem.hints.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowHints((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900"
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                {showHints ? 'Hide hints' : `Show hints (${problem.hints.length})`}
                {showHints ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {showHints && (
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                  {problem.hints.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        {/* Right: Interactive MCQ OR Code Editor Pane */}
        <section className="lg:col-span-7 flex flex-col gap-4 min-w-0">
          {problem.format === 'mcq' && problem.mcq ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <h2 className="text-base font-semibold text-slate-900 leading-snug">
                  {problem.mcq.prompt}
                </h2>

                {problem.mcq.codeContext && (
                  <pre className="p-4 rounded-lg bg-[#0F172A] text-slate-100 font-mono text-xs overflow-x-auto">
                    {problem.mcq.codeContext}
                  </pre>
                )}

                <div className="space-y-2.5">
                  {problem.mcq.options.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === problem.mcq?.correctIndex;
                    let cardStyle = 'border-slate-200 hover:border-slate-300 bg-white text-slate-800';
                    if (mcqSubmitted) {
                      if (isCorrect) {
                        cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      } else if (isSelected && !isCorrect) {
                        cardStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                      } else {
                        cardStyle = 'border-slate-200 bg-slate-50/70 text-slate-500';
                      }
                    } else if (isSelected) {
                      cardStyle = 'border-blue-600 bg-blue-50/60 text-slate-900';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={mcqSubmitted}
                        onClick={() => setSelectedOption(idx)}
                        className={`w-full text-left px-4 py-3.5 border rounded-lg transition-colors flex items-start gap-3 ${cardStyle}`}
                      >
                        <span className="font-mono text-xs font-semibold pt-0.5 text-slate-500">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="text-sm leading-relaxed flex-1">{option}</span>
                        {mcqSubmitted && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        )}
                        {mcqSubmitted && isSelected && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {mcqSubmitted && (
                  <div
                    className={`rounded-lg p-4 border text-sm leading-relaxed ${
                      selectedOption === problem.mcq.correctIndex
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border-rose-200 text-rose-950'
                    }`}
                  >
                    <p className="font-semibold">
                      {selectedOption === problem.mcq.correctIndex
                        ? 'Correct answer'
                        : `Incorrect — the right option is ${String.fromCharCode(65 + problem.mcq.correctIndex)}`}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed opacity-90">
                      {problem.mcq.explanation}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
                {!mcqSubmitted ? (
                  <button
                    type="button"
                    disabled={selectedOption === null}
                    onClick={handleSubmitMcq}
                    className="px-5 py-2.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-40 transition-colors"
                  >
                    Check answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onNextProblem}
                    className="px-5 py-2.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
                  >
                    Next problem
                  </button>
                )}
                <span className="text-xs text-slate-500">
                  Progress saves automatically on check
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden flex flex-col">
              <EditorHeaderBar
                language={language}
                onLanguageChange={setLanguage}
                hasPython={Boolean(problem.pythonTemplate)}
                hasCpp={Boolean(problem.cppTemplate)}
                onReset={() => {
                  setCode(problem.starterCode ?? '');
                  setRunResult(null);
                  setShowSolution(false);
                }}
              />

              {language !== 'javascript' && (
                <div className="px-4 py-2 bg-slate-800/80 text-xs text-slate-300 border-b border-slate-700">
                  Read-only reference template · Switch back to JavaScript to run the automated test suite.
                </div>
              )}

              <CodeEditor
                value={displayedCode}
                onChange={setCode}
                onRun={handleRunCode}
                language={language}
                readOnly={language !== 'javascript'}
                minHeight={340}
              />

              {/* Run Toolbar */}
              <div className="px-4 py-3 bg-[#0B1222] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={running || language !== 'javascript'}
                    onClick={handleRunCode}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5" fill="currentColor" />
                    {running ? 'Running tests...' : 'Run tests'}
                  </button>

                  {problem.solutionCode && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!showSolution) {
                          setCode(problem.solutionCode ?? '');
                          setShowSolution(true);
                          setLanguage('javascript');
                        } else {
                          setCode(problem.starterCode ?? '');
                          setShowSolution(false);
                        }
                      }}
                      className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {showSolution ? 'Restore starter' : 'Load solution'}
                    </button>
                  )}
                </div>

                <span className="text-[11px] font-mono text-slate-400">
                  Ctrl/Cmd + Enter to run
                </span>
              </div>

              {/* Test Results & Console Tray */}
              <div className="bg-white border-t border-slate-200 p-4">
                <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-2.5">
                  <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
                    <button
                      type="button"
                      onClick={() => setActiveOutputTab('tests')}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                        activeOutputTab === 'tests' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Test results
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveOutputTab('console')}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                        activeOutputTab === 'console' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Console ({runResult?.logs.length ?? 0})
                    </button>
                  </div>

                  {runResult && (
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums ${
                        runResult.passed ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {runResult.passed ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      {runResult.passed ? 'All tests passed' : 'Needs fix'} · {runResult.testsPassed}/{runResult.testsTotal} · {runResult.totalDurationMs}ms
                    </div>
                  )}
                </div>

                {activeOutputTab === 'tests' ? (
                  !runResult ? (
                    <p className="py-5 text-xs text-slate-500">
                      Click <strong className="text-slate-700">Run tests</strong> to execute your code inside an isolated browser sandbox against {problem.testCases?.length ?? 0} test cases.
                    </p>
                  ) : runResult.runtimeError ? (
                    <div className="mt-3 p-3 rounded-lg bg-rose-50 border border-rose-200 font-mono text-xs text-rose-800 whitespace-pre-wrap">
                      {runResult.runtimeError}
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {runResult.results.map((r) => (
                        <div
                          key={r.testId}
                          className={`p-3 rounded-lg border text-xs ${
                            r.passed
                              ? 'bg-emerald-50/50 border-emerald-200 text-emerald-950'
                              : 'bg-rose-50/50 border-rose-200 text-rose-950'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold inline-flex items-center gap-1.5">
                              {r.passed ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5 text-rose-700" />
                              )}
                              {r.label}
                            </span>
                            <span className="font-mono text-[11px] opacity-75 tabular-nums">
                              {r.passed ? 'PASS' : 'FAIL'} · {r.durationMs}ms
                            </span>
                          </div>
                          {!r.passed && (
                            <div className="mt-1.5 font-mono text-[11px] space-y-0.5">
                              <div>Expected: {r.expected}</div>
                              <div>Actual: {r.actual}{r.error ? ` (${r.error})` : ''}</div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                ) : runResult && runResult.logs.length > 0 ? (
                  <pre className="mt-3 p-3 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto max-h-44">
                    {runResult.logs.join('\n')}
                  </pre>
                ) : (
                  <p className="py-5 text-xs text-slate-500">
                    Use <code className="font-mono text-slate-700">console.log(...)</code> to inspect values during a test run.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
