import type { Difficulty, McqData, PracticeFormat, ProblemDetail, ProblemSummary } from '../types/dsa.ts';
import { getTopicName } from './topics.ts';

interface TopicBlueprint {
  mcqPrompts: Array<{
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    complexityNote: string;
  }>;
  debugTemplate: {
    functionName: string;
    bugSummary: string;
    description: string;
    starterCode: string;
    solutionCode: string;
    testCases: Array<{ id: string; label: string; args: unknown[]; expected: unknown }>;
    hints: string[];
  };
  codeTemplate: {
    functionName: string;
    description: string;
    starterCode: string;
    solutionCode: string;
    testCases: Array<{ id: string; label: string; args: unknown[]; expected: unknown }>;
    hints: string[];
  };
}

const DEFAULT_BLUEPRINT: TopicBlueprint = {
  mcqPrompts: [
    {
      prompt: 'When processing an unsorted array of length n <= 200,000 with a 1-second time limit, which complexity class is typically required to avoid TLE?',
      options: ['O(n^2)', 'O(n log n) or O(n)', 'O(2^n)', 'O(n^3)'],
      correctIndex: 1,
      explanation: 'At n = 2e5, O(n^2) performs ~4e10 operations and times out. O(n log n) (~3.5e6) or O(n) completes comfortably.',
      complexityNote: 'O(n log n)',
    },
    {
      prompt: 'Which data structure supports amortized O(1) lookup, insertion, and membership checks without preserving sorted order?',
      options: ['Hash Table / Map', 'Binary Heap', 'Balanced BST', 'Sorted Array'],
      correctIndex: 0,
      explanation: 'Hash maps give O(1) average lookup and insertion by hashing keys into buckets, sacrificing sorted ordering.',
      complexityNote: 'O(1) avg',
    },
  ],
  debugTemplate: {
    functionName: 'prefixMaxCount',
    bugSummary: 'Initializes running max to 0 instead of -Infinity, breaking all-negative arrays.',
    description: 'Fix this running-maximum counter so it counts how many elements are strictly greater than every earlier element in `nums`.',
    starterCode: `function prefixMaxCount(nums) {
  let maxSoFar = 0;
  let count = 0;
  for (const x of nums) {
    if (x >= maxSoFar) {
      count++;
      maxSoFar = x;
    }
  }
  return count;
}`,
    solutionCode: `function prefixMaxCount(nums) {
  let maxSoFar = -Infinity;
  let count = 0;
  for (const x of nums) {
    if (x > maxSoFar) {
      count++;
      maxSoFar = x;
    }
  }
  return count;
}`,
    testCases: [
      { id: 't1', label: 'Mixed positives', args: [[3, 1, 5, 5, 8]], expected: 3 },
      { id: 't2', label: 'All negatives', args: [[-10, -5, -7, -1]], expected: 3 },
      { id: 't3', label: 'Empty input', args: [[]], expected: 0 },
    ],
    hints: ['Check initial value of `maxSoFar` and whether equal elements should count as strictly greater.'],
  },
  codeTemplate: {
    functionName: 'solveFrequency',
    description: 'Given an integer array `nums`, return the maximum frequency of any single element in the array.',
    starterCode: `function solveFrequency(nums) {
  const counts = new Map();
  let best = 0;
  
  return best;
}`,
    solutionCode: `function solveFrequency(nums) {
  const counts = new Map();
  let best = 0;
  for (const x of nums) {
    const next = (counts.get(x) || 0) + 1;
    counts.set(x, next);
    if (next > best) best = next;
  }
  return best;
}`,
    testCases: [
      { id: 't1', label: 'Standard array', args: [[1, 2, 2, 3, 2, 1]], expected: 3 },
      { id: 't2', label: 'Empty array', args: [[]], expected: 0 },
      { id: 't3', label: 'All distinct', args: [[5, 6, 7]], expected: 1 },
    ],
    hints: ['Use a Map to track counts and update `best` on each increment.'],
  },
};

const TOPIC_BLUEPRINTS: Record<string, TopicBlueprint> = {
  'dynamic-programming': {
    mcqPrompts: [
      {
        prompt: 'Which two properties must a problem exhibit for Dynamic Programming to apply cleanly?',
        options: [
          'Greedy choice property & sorted input',
          'Optimal substructure & overlapping subproblems',
          'Unique keys & acyclic adjacency matrix',
          'Constant branching factor & prime modulo',
        ],
        correctIndex: 1,
        explanation: 'DP caches repeated subproblem states (overlapping subproblems) and composes optimal answers from sub-answers (optimal substructure).',
        complexityNote: 'State Memoization',
      },
      {
        prompt: 'If a DP transition depends only on the previous row `dp[i-1]`, how can you optimize space from O(n * m) to O(m)?',
        options: [
          'Switch from recursion to BFS',
          'Use two rolling 1D arrays (or update a single 1D array in reverse dependency order)',
          'Sort the input array before filling the table',
          'Store indices inside a hash set instead of integers',
        ],
        correctIndex: 1,
        explanation: 'Rolling rows discard states older than i-1, reducing memory from O(nm) down to O(m).',
        complexityNote: 'O(m) space',
      },
    ],
    debugTemplate: {
      functionName: 'climbWays',
      bugSummary: 'Base case `dp[0]` starts at 0 instead of 1 and loop stops one step early.',
      description: 'Fix the bottom-up DP computing the number of distinct ways to climb `n` steps taking 1 or 2 steps at a time.',
      starterCode: `function climbWays(n) {
  if (n <= 1) return 1;
  const dp = new Array(n + 1).fill(0);
  dp[0] = 0;
  dp[1] = 1;
  for (let i = 2; i < n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return dp[n];
}`,
      solutionCode: `function climbWays(n) {
  if (n <= 1) return 1;
  const dp = new Array(n + 1).fill(0);
  dp[0] = 1;
  dp[1] = 1;
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return dp[n];
}`,
      testCases: [
        { id: 't1', label: 'n = 3', args: [3], expected: 3 },
        { id: 't2', label: 'n = 5', args: [5], expected: 8 },
        { id: 't3', label: 'n = 1', args: [1], expected: 1 },
      ],
      hints: ['There is 1 way to stay at step 0, and the loop must include `i === n`.'],
    },
    codeTemplate: {
      functionName: 'maxSubarraySum',
      description: 'Given an integer array `nums`, return the maximum possible sum of any non-empty contiguous subarray (Kadane’s DP).',
      starterCode: `function maxSubarraySum(nums) {
  let curr = nums[0];
  let best = nums[0];
  
  return best;
}`,
      solutionCode: `function maxSubarraySum(nums) {
  let curr = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    if (curr > best) best = curr;
  }
  return best;
}`,
      testCases: [
        { id: 't1', label: 'Mixed values', args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
        { id: 't2', label: 'All negative', args: [[-8, -3, -6, -2]], expected: -2 },
        { id: 't3', label: 'Single item', args: [[7]], expected: 7 },
      ],
      hints: ['At each index decide whether to extend the previous subarray or start fresh at `nums[i]`.'],
    },
  },
  graphs: {
    mcqPrompts: [
      {
        prompt: 'What is the time complexity of BFS or DFS on a graph represented by an adjacency list with V vertices and E edges?',
        options: ['O(V + E)', 'O(V * E)', 'O(V^2)', 'O(E log V)'],
        correctIndex: 0,
        explanation: 'Every vertex is visited at most once and every edge in the adjacency list is inspected at most once (twice if undirected).',
        complexityNote: 'O(V + E)',
      },
      {
        prompt: 'Which graph property guarantees that a valid topological ordering exists?',
        options: [
          'The graph is connected and undirected',
          'The graph is a Directed Acyclic Graph (DAG)',
          'All edge weights are strictly positive',
          'Every vertex has even degree',
        ],
        correctIndex: 1,
        explanation: 'Cycles make linear dependency ordering impossible; every DAG admits at least one topological sort.',
        complexityNote: 'DAG Ordering',
      },
    ],
    debugTemplate: {
      functionName: 'hasPath',
      bugSummary: 'DFS never marks nodes as visited, causing infinite recursion on cycles.',
      description: 'Fix `hasPath(adj, src, dst)` so it returns whether `dst` is reachable from `src` in a graph that may contain cycles.',
      starterCode: `function hasPath(adj, src, dst) {
  function dfs(u) {
    if (u === dst) return true;
    for (const v of adj[u]) {
      if (dfs(v)) return true;
    }
    return false;
  }
  return dfs(src);
}`,
      solutionCode: `function hasPath(adj, src, dst) {
  const seen = new Set();
  function dfs(u) {
    if (u === dst) return true;
    if (seen.has(u)) return false;
    seen.add(u);
    for (const v of adj[u]) {
      if (dfs(v)) return true;
    }
    return false;
  }
  return dfs(src);
}`,
      testCases: [
        { id: 't1', label: 'Cyclic unreachable', args: [[[1], [0], [3], []], 0, 3], expected: false },
        { id: 't2', label: 'Cyclic reachable', args: [[[1], [0, 2], [3], []], 0, 3], expected: true },
        { id: 't3', label: 'Self target', args: [[[]], 0, 0], expected: true },
      ],
      hints: ['Add a `seen` Set so cyclic edges never revisit a vertex infinitely.'],
    },
    codeTemplate: {
      functionName: 'countReachable',
      description: 'Given adjacency list `adj` and starting vertex `start`, return the number of vertices reachable from `start` (including `start`).',
      starterCode: `function countReachable(adj, start) {
  const seen = new Set([start]);
  const stack = [start];
  
  return seen.size;
}`,
      solutionCode: `function countReachable(adj, start) {
  const seen = new Set([start]);
  const stack = [start];
  while (stack.length) {
    const u = stack.pop();
    for (const v of adj[u]) {
      if (!seen.has(v)) {
        seen.add(v);
        stack.push(v);
      }
    }
  }
  return seen.size;
}`,
      testCases: [
        { id: 't1', label: 'Partial graph', args: [[[1, 2], [2], [0], [4], []], 0], expected: 3 },
        { id: 't2', label: 'Isolated node', args: [[[], [2], []], 0], expected: 1 },
      ],
      hints: ['Standard iterative DFS or BFS marking visited nodes on push.'],
    },
  },
  'binary-search': {
    mcqPrompts: [
      {
        prompt: 'What precondition must hold on the search space for binary search to discard half of the remaining candidates on each step?',
        options: ['The predicate or values must be monotonic across the range', 'All elements must be positive integers', 'The array length must be a power of 2', 'Elements must be stored in a linked list'],
        correctIndex: 0,
        explanation: 'Binary search requires monotonicity (sorted order or false...false-true...true predicate) so checking the midpoint reliably eliminates one half.',
        complexityNote: 'O(log n)',
      },
    ],
    debugTemplate: DEFAULT_BLUEPRINT.debugTemplate,
    codeTemplate: {
      functionName: 'binarySearchIndex',
      description: 'Return the index of `target` in sorted ascending array `nums`, or `-1` if absent.',
      starterCode: `function binarySearchIndex(nums, target) {
  let lo = 0, hi = nums.length - 1;
  
  return -1;
}`,
      solutionCode: `function binarySearchIndex(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
      testCases: [
        { id: 't1', label: 'Found middle', args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
        { id: 't2', label: 'Missing', args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      ],
      hints: ['Use `while (lo <= hi)` and update `lo = mid + 1` or `hi = mid - 1`.'],
    },
  },
  greedy: {
    mcqPrompts: [
      {
        prompt: 'What technique is most commonly used to prove that a greedy algorithm always yields a globally optimal solution?',
        options: ['Master Theorem', 'Exchange Argument', 'Inclusion-Exclusion', 'Pumping Lemma'],
        correctIndex: 1,
        explanation: 'An exchange argument demonstrates that any optimal solution can be transformed step-by-step into the greedy solution without worsening its objective value.',
        complexityNote: 'Exchange Proof',
      },
    ],
    debugTemplate: DEFAULT_BLUEPRINT.debugTemplate,
    codeTemplate: {
      functionName: 'canJumpEnd',
      description: 'Given non-negative jump lengths `nums`, return `true` if you can reach the last index starting from index `0`.',
      starterCode: `function canJumpEnd(nums) {
  let farthest = 0;
  
  return true;
}`,
      solutionCode: `function canJumpEnd(nums) {
  let farthest = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > farthest) return false;
    farthest = Math.max(farthest, i + nums[i]);
  }
  return true;
}`,
      testCases: [
        { id: 't1', label: 'Reachable', args: [[2, 3, 1, 1, 4]], expected: true },
        { id: 't2', label: 'Blocked by zero', args: [[3, 2, 1, 0, 4]], expected: false },
      ],
      hints: ['Track the maximum reachable index as you scan left to right.'],
    },
  },
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getComplexityExpectation(topicId: string, difficulty: Difficulty): string {
  if (topicId === 'binary-search') return 'O(log n)';
  if (topicId === 'two-pointers' || topicId === 'sliding-window' || topicId === 'stack-queue') return 'O(n)';
  if (topicId === 'graphs') return difficulty === 'hard' ? 'O((V + E) log V)' : 'O(V + E)';
  if (topicId === 'dynamic-programming') return difficulty === 'hard' ? 'O(n * W)' : 'O(n)';
  if (topicId === 'backtracking') return 'O(2^n)';
  return difficulty === 'easy' ? 'O(n)' : 'O(n log n)';
}

function buildContextMcq(summary: ProblemSummary): McqData {
  const bp = TOPIC_BLUEPRINTS[summary.topic] ?? DEFAULT_BLUEPRINT;
  const seed = hashSeed(summary.id);
  const mode = seed % 2;

  if (mode === 0) {
    const pick = bp.mcqPrompts[seed % bp.mcqPrompts.length];
    return {
      prompt: `[${summary.topicName} · ${summary.rating ? `Rating ${summary.rating}` : summary.difficulty}] ${pick.prompt}`,
      options: pick.options,
      correctIndex: pick.correctIndex,
      explanation: `${pick.explanation} Applied to "${summary.title}", recognizing this pattern keeps your solution within typical contest limits.`,
    };
  }

  const target = getComplexityExpectation(summary.topic, summary.difficulty);
  const distractors = ['O(n^3)', 'O(n!)', 'O(n^2 log n)', 'O(2^n)', 'O(n log n)', 'O(n)', 'O(log n)'].filter(
    (x) => x !== target
  );
  const options = [target, distractors[seed % distractors.length], distractors[(seed + 1) % distractors.length], distractors[(seed + 2) % distractors.length]];
  const correctPos = seed % 4;
  const rotated = options.map((_, i) => options[(i - correctPos + 4) % 4]);

  return {
    prompt: `For "${summary.title}" (topic: ${summary.topicName}, ${summary.tags.slice(0, 3).join(', ') || 'core DSA'}), which target time complexity best matches the standard optimal pattern?`,
    options: rotated,
    correctIndex: correctPos,
    explanation: `Problems tagged ${summary.topicName} at the ${summary.difficulty} tier typically target ${target} to handle standard constraints cleanly.`,
  };
}

export function hydrateProblemDetail(summary: ProblemSummary): ProblemDetail {
  const bp = TOPIC_BLUEPRINTS[summary.topic] ?? DEFAULT_BLUEPRINT;
  const topicLabel = summary.topicName || getTopicName(summary.topic);
  const ratingNote = summary.rating ? ` (Rating ${summary.rating})` : '';
  const sourceLabel =
    summary.source === 'codeforces'
      ? 'Codeforces'
      : summary.source === 'atcoder'
      ? 'AtCoder'
      : summary.source === 'custom_url'
      ? 'Custom URL'
      : summary.source === 'file_upload'
      ? 'Imported Dataset'
      : summary.source === 'variant_index'
      ? 'Practice Variant'
      : 'Curated Library';

  const base: ProblemDetail = {
    ...summary,
    topicName: topicLabel,
    description: `${summary.title}${ratingNote} is indexed from ${sourceLabel} under ${topicLabel}. ${
      summary.externalUrl
        ? 'Use the official problem link below to inspect the full competitive programming statement, then practice the core pattern right here.'
        : 'Work through the structured drill below and run all test cases inside the built-in editor.'
    }`,
    constraints: [
      `Topic: ${topicLabel}`,
      `Difficulty: ${summary.difficulty.charAt(0).toUpperCase() + summary.difficulty.slice(1)}${ratingNote}`,
      summary.tags.length ? `Tags: ${summary.tags.join(', ')}` : 'Tags: general algorithms',
    ],
    examples: [],
    hints: bp.codeTemplate.hints,
    complexityTarget: {
      time: getComplexityExpectation(summary.topic, summary.difficulty),
      space: summary.topic === 'two-pointers' || summary.topic === 'binary-search' ? 'O(1)' : 'O(n)',
    },
  };

  if (summary.format === 'mcq') {
    return {
      ...base,
      mcq: buildContextMcq(summary),
    };
  }

  if (summary.format === 'debug') {
    return {
      ...base,
      description: `${base.description}\n\nDebugging Drill: ${bp.debugTemplate.description}`,
      bugSummary: bp.debugTemplate.bugSummary,
      functionName: bp.debugTemplate.functionName,
      starterCode: bp.debugTemplate.starterCode,
      solutionCode: bp.debugTemplate.solutionCode,
      testCases: bp.debugTemplate.testCases,
      hints: bp.debugTemplate.hints,
      isExecutable: true,
    };
  }

  return {
    ...base,
    description: `${base.description}\n\nInteractive Coding Drill (${topicLabel}): ${bp.codeTemplate.description}`,
    functionName: bp.codeTemplate.functionName,
    starterCode: bp.codeTemplate.starterCode,
    solutionCode: bp.codeTemplate.solutionCode,
    testCases: bp.codeTemplate.testCases,
    hints: bp.codeTemplate.hints,
    isExecutable: true,
  };
}
