import type { Difficulty, TopicInfo } from '../types/dsa.ts';

export const DSA_TOPICS: TopicInfo[] = [
  {
    id: 'arrays-hashing',
    name: 'Arrays & Hashing',
    shortName: 'Arrays',
    description: 'Frequency maps, prefix sums, hash sets, and in-place array indexing.',
    corePatterns: ['Hash Map Lookup', 'Prefix Sum', 'Bucket Sort', 'In-place Marking'],
    aliases: ['implementation', 'arrays', 'hashing', 'hash table', 'hash', 'array', 'prefix sums', 'brute force'],
  },
  {
    id: 'two-pointers',
    name: 'Two Pointers',
    shortName: 'Two Pointers',
    description: 'Converging or fast/slow index traversals on sorted or sequential data.',
    corePatterns: ['Opposite Ends', 'Fast & Slow', 'Dutch Flag Partition', 'Merge Walk'],
    aliases: ['two pointers', 'two-pointers', 'pointers'],
  },
  {
    id: 'sliding-window',
    name: 'Sliding Window',
    shortName: 'Sliding Window',
    description: 'Dynamic or fixed-width subarrays and substrings maintained incrementally.',
    corePatterns: ['Variable Window', 'Fixed Window', 'Monotonic Count', 'At-Most K Trick'],
    aliases: ['sliding window', 'sliding-window', 'subarray', 'substring', 'strings', 'string suffix structures'],
  },
  {
    id: 'stack-queue',
    name: 'Stack & Queue',
    shortName: 'Stacks',
    description: 'Monotonic stacks, bracket matching, expression evaluation, and deque windows.',
    corePatterns: ['Monotonic Stack', 'LIFO Parsing', 'BFS Deque', 'Min/Max Stack'],
    aliases: ['stack', 'queue', 'stacks', 'queues', 'expression parsing', 'data structures'],
  },
  {
    id: 'binary-search',
    name: 'Binary Search',
    shortName: 'Binary Search',
    description: 'Monotonic search spaces, answer-space halving, and boundary discovery.',
    corePatterns: ['Lower/Upper Bound', 'Search on Answer', 'Rotated Array', 'Ternary Split'],
    aliases: ['binary search', 'binary-search', 'ternary search', 'divide and conquer'],
  },
  {
    id: 'linked-lists',
    name: 'Linked Lists',
    shortName: 'Linked Lists',
    description: 'Pointer rewiring, cycle detection, list reversal, and LRU structures.',
    corePatterns: ['Dummy Head', 'Floyd Cycle', 'In-place Reversal', 'K-Group Splice'],
    aliases: ['linked list', 'linked-lists', 'linked lists', 'pointers'],
  },
  {
    id: 'trees-bst',
    name: 'Trees & BST',
    shortName: 'Trees',
    description: 'DFS/BFS tree traversals, BST invariants, LCA, and tree dynamic programming.',
    corePatterns: ['Post-order DFS', 'Level-order BFS', 'Lowest Common Ancestor', 'BST Bounds'],
    aliases: ['trees', 'tree', 'bst', 'binary tree', 'dfs and similar'],
  },
  {
    id: 'heaps',
    name: 'Heaps & Priority Queue',
    shortName: 'Heaps',
    description: 'Top-K selection, k-way merging, median streams, and interval scheduling.',
    corePatterns: ['Top-K Min-Heap', 'Two-Heap Median', 'K-Way Merge', 'Greedy Scheduling'],
    aliases: ['heap', 'heaps', 'priority queue', 'sortings', 'sorting'],
  },
  {
    id: 'graphs',
    name: 'Graphs & BFS/DFS',
    shortName: 'Graphs',
    description: 'Shortest paths, topological ordering, strongly connected components, and flows.',
    corePatterns: ['BFS Shortest Path', 'Dijkstra', 'Topological Sort', 'Cycle Detection'],
    aliases: ['graphs', 'graph', 'shortest paths', 'flows', 'graph matchings', '2-sat', 'bridges', 'dfs', 'bfs'],
  },
  {
    id: 'dynamic-programming',
    name: 'Dynamic Programming',
    shortName: 'DP',
    description: 'Overlapping subproblems, memoization, tabulation, and state compression.',
    corePatterns: ['1D/2D Tabulation', 'Knapsack', 'LIS / LCS', 'Interval & Bitmask DP'],
    aliases: ['dp', 'dynamic programming', 'memoization', 'bitmasks'],
  },
  {
    id: 'greedy',
    name: 'Greedy Algorithms',
    shortName: 'Greedy',
    description: 'Locally optimal exchange arguments, interval covering, and constructive choices.',
    corePatterns: ['Interval Sort', 'Exchange Argument', 'Jump Reach', 'Constructive Fill'],
    aliases: ['greedy', 'constructive algorithms', 'games', 'interactive'],
  },
  {
    id: 'backtracking',
    name: 'Backtracking',
    shortName: 'Backtracking',
    description: 'State-space search with pruning, subsets, permutations, and constraint solvers.',
    corePatterns: ['Choose-Explore-Undo', 'Pruning Bounds', 'Subsets/Combinations', 'Grid Search'],
    aliases: ['backtracking', 'recursion', 'meet-in-the-middle', 'combinatorics'],
  },
  {
    id: 'bit-math',
    name: 'Bit Manipulation & Math',
    shortName: 'Bits & Math',
    description: 'Bitmasks, XOR invariants, modular arithmetic, primes, and number theory.',
    corePatterns: ['XOR Cancellation', 'Power-of-Two Tricks', 'Sieve of Eratosthenes', 'Mod Pow'],
    aliases: ['bit manipulation', 'bitmasks', 'math', 'number theory', 'geometry', 'fft', 'probabilities', 'matrices', 'chinese remainder theorem'],
  },
  {
    id: 'trie-dsu',
    name: 'Trie & Union-Find',
    shortName: 'Trie & DSU',
    description: 'Disjoint-set connectivity with path compression and prefix trees for strings.',
    corePatterns: ['Union by Rank', 'Path Compression', 'Prefix Node Walk', 'Kruskal MST'],
    aliases: ['dsu', 'union find', 'union-find', 'trie', 'disjoint set', 'hashing', 'strings'],
  },
];

export const TOPIC_MAP: Record<string, TopicInfo> = Object.fromEntries(
  DSA_TOPICS.map((topic) => [topic.id, topic])
);

export function getTopicName(topicId: string): string {
  return TOPIC_MAP[topicId]?.name ?? 'Arrays & Hashing';
}

export function normalizeTagToTopic(tags: string[]): string {
  if (!tags || tags.length === 0) return 'arrays-hashing';

  // Prefer high-signal algorithmic tags first
  const priorityOrder = [
    'dynamic-programming',
    'graphs',
    'trees-bst',
    'trie-dsu',
    'binary-search',
    'two-pointers',
    'sliding-window',
    'backtracking',
    'stack-queue',
    'heaps',
    'greedy',
    'linked-lists',
    'bit-math',
    'arrays-hashing',
  ];

  const lowered = tags.map((t) => t.toLowerCase().trim());

  for (const topicId of priorityOrder) {
    const info = TOPIC_MAP[topicId];
    if (!info) continue;
    for (const tag of lowered) {
      if (info.aliases.some((alias) => tag === alias || tag.includes(alias))) {
        return topicId;
      }
    }
  }

  return 'arrays-hashing';
}

export function mapRatingToDifficulty(rating?: number | null): Difficulty {
  if (typeof rating !== 'number' || Number.isNaN(rating)) return 'medium';
  if (rating <= 1200) return 'easy';
  if (rating <= 1800) return 'medium';
  return 'hard';
}

export function mapAtCoderDifficulty(rawDifficulty?: number | null): { difficulty: Difficulty; normalizedRating: number } {
  if (typeof rawDifficulty !== 'number' || Number.isNaN(rawDifficulty)) {
    return { difficulty: 'medium', normalizedRating: 1300 };
  }
  // AtCoder difficulties can be negative for very easy ABC A/B tasks
  const clamped = Math.max(400, Math.round(rawDifficulty + 400));
  if (clamped <= 1000) return { difficulty: 'easy', normalizedRating: clamped };
  if (clamped <= 1700) return { difficulty: 'medium', normalizedRating: clamped };
  return { difficulty: 'hard', normalizedRating: clamped };
}
