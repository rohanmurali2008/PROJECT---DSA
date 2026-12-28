import type { CodeRunResponse, TestCase } from '../types/dsa';

const WORKER_SCRIPT = `
function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
      if (!deepEqual(a[k], b[k])) return false;
    }
    return true;
  }
  return false;
}

function safeFormat(val) {
  try {
    if (val === undefined) return 'undefined';
    if (typeof val === 'string') return JSON.stringify(val);
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

self.onmessage = function(event) {
  const { code, functionName, testCases } = event.data;
  const logs = [];
  const originalConsole = {
    log: (...args) => {
      if (logs.length < 40) {
        logs.push(args.map((a) => (typeof a === 'string' ? a : safeFormat(a))).join(' '));
      }
    },
  };

  const totalStart = performance.now();
  let fn;
  try {
    const factory = new Function(
      'console',
      '"use strict";\\n' + code + '\\nif (typeof ' + functionName + ' !== "function") { throw new Error("Function \\"" + "' + functionName + '" + "\\" is not defined."); }\\nreturn ' + functionName + ';'
    );
    fn = factory(originalConsole);
  } catch (err) {
    self.postMessage({
      passed: false,
      testsPassed: 0,
      testsTotal: testCases.length,
      results: [],
      logs,
      runtimeError: err && err.message ? err.message : String(err),
      totalDurationMs: Math.round(performance.now() - totalStart),
    });
    return;
  }

  const results = [];
  let passedCount = 0;

  for (const tc of testCases) {
    const start = performance.now();
    try {
      const clonedArgs = JSON.parse(JSON.stringify(tc.args));
      const actual = fn.apply(null, clonedArgs);
      const ok = deepEqual(actual, tc.expected);
      if (ok) passedCount++;
      results.push({
        testId: tc.id,
        label: tc.label,
        passed: ok,
        expected: safeFormat(tc.expected),
        actual: safeFormat(actual),
        durationMs: Number((performance.now() - start).toFixed(2)),
      });
    } catch (err) {
      results.push({
        testId: tc.id,
        label: tc.label,
        passed: false,
        expected: safeFormat(tc.expected),
        actual: 'Runtime error',
        error: err && err.message ? err.message : String(err),
        durationMs: Number((performance.now() - start).toFixed(2)),
      });
    }
  }

  self.postMessage({
    passed: testCases.length > 0 && passedCount === testCases.length,
    testsPassed: passedCount,
    testsTotal: testCases.length,
    results,
    logs,
    totalDurationMs: Math.round(performance.now() - totalStart),
  });
};
`;

export function executeJavaScriptTests(
  code: string,
  functionName: string,
  testCases: TestCase[],
  timeoutMs = 2500
): Promise<CodeRunResponse> {
  return new Promise((resolve) => {
    const blob = new Blob([WORKER_SCRIPT], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    let settled = false;
    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        passed: false,
        testsPassed: 0,
        testsTotal: testCases.length,
        results: [],
        logs: [],
        runtimeError: `Execution timed out after ${timeoutMs}ms (possible infinite loop).`,
        totalDurationMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (e: MessageEvent<CodeRunResponse>) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(e.data);
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        passed: false,
        testsPassed: 0,
        testsTotal: testCases.length,
        results: [],
        logs: [],
        runtimeError: err.message || 'Sandbox execution failed.',
        totalDurationMs: 0,
      });
    };

    worker.postMessage({ code, functionName, testCases });
  });
}
