import type { AlgorithmDefinition, AlgorithmStep, GridCellState } from '@/types/algorithm';

interface FibInput {
  n: number;
}

const DEFAULT_INPUT: FibInput = { n: 10 };

function makeRow(dp: (number | null)[], highlights: Map<number, GridCellState['highlight']>): GridCellState[][] {
  return [
    dp.map((val, i) => ({
      row: 0,
      col: i,
      value: val ?? '',
      highlight: highlights.get(i) ?? 'default',
    })),
  ];
}

export const fibonacci: AlgorithmDefinition = {
  id: 'fibonacci',
  categoryId: 'dp',
  name: '피보나치 수열',
  nameEn: 'Fibonacci Sequence',
  description: '동적 프로그래밍을 사용하여 피보나치 수열을 효율적으로 계산합니다. 테이블을 왼쪽에서 오른쪽으로 채워가는 상향식(Bottom-Up) 접근법을 보여줍니다.',

  pseudocode: [
    { code: 'dp[0] = 0, dp[1] = 1', indentation: 0 },
    { code: 'for i = 2 to n:', indentation: 0 },
    { code: 'dp[i] = dp[i-1] + dp[i-2]', indentation: 1 },
    { code: 'return dp[n]', indentation: 0 },
  ],

  complexity: {
    time: { best: 'O(n)', average: 'O(n)', worst: 'O(n)' },
    space: 'O(n)',
  },

  improvements: [
    { name: '행렬 거듭제곱', nameEn: 'Matrix Exponentiation', description: '[[1,1],[1,0]]^n 행렬 거듭제곱으로 O(log n)에 계산합니다.', complexity: { time: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)' } } },
    { name: '공간 최적화', nameEn: 'Space Optimized', description: '이전 두 값만 유지하여 O(1) 공간에 계산합니다.', complexity: { space: 'O(1)' } },
  ],

  inputFormat: {
    type: 'custom',
    language: 'json',
    placeholder: JSON.stringify(DEFAULT_INPUT, null, 2),
  },

  defaultInput: JSON.stringify(DEFAULT_INPUT, null, 2),

  parseInput(raw: string): unknown {
    return JSON.parse(raw);
  },

  validateInput(parsed: unknown): string | null {
    const p = parsed as FibInput;
    if (typeof p.n !== 'number' || !Number.isInteger(p.n)) return 'n은 정수여야 합니다.';
    if (p.n < 2) return 'n은 2 이상이어야 합니다.';
    if (p.n > 20) return 'n은 최대 20까지 지원합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: FibInput = JSON.parse(input);
    const n = data.n;
    const steps: AlgorithmStep[] = [];
    const dp: (number | null)[] = new Array(n + 1).fill(null);
    const cols = n + 1;

    // Initial state
    steps.push({
      visualization: {
        type: 'grid',
        cells: makeRow(dp, new Map()),
        rows: 1,
        cols,
      },
      pointers: [],
      pseudocodeLine: 0,
      description: `피보나치 수열을 계산합니다. dp 테이블 크기: ${n + 1}`,
    });

    // Base cases
    dp[0] = 0;
    const hl0 = new Map<number, GridCellState['highlight']>();
    hl0.set(0, 'current');

    steps.push({
      visualization: {
        type: 'grid',
        cells: makeRow(dp, hl0),
        rows: 1,
        cols,
      },
      pointers: [{ name: 'i', index: 0, color: '#60a5fa' }],
      pseudocodeLine: 0,
      description: 'dp[0] = 0 (기저 사례)',
    });

    dp[1] = 1;
    const hl1 = new Map<number, GridCellState['highlight']>();
    hl1.set(0, 'sorted');
    hl1.set(1, 'current');

    steps.push({
      visualization: {
        type: 'grid',
        cells: makeRow(dp, hl1),
        rows: 1,
        cols,
      },
      pointers: [{ name: 'i', index: 1, color: '#60a5fa' }],
      pseudocodeLine: 0,
      description: 'dp[1] = 1 (기저 사례)',
    });

    const sortedSet = new Set<number>([0, 1]);

    // Fill DP table
    for (let i = 2; i <= n; i++) {
      // Highlight the two cells being referenced
      const hlRef = new Map<number, GridCellState['highlight']>();
      for (const s of sortedSet) hlRef.set(s, 'sorted');
      hlRef.set(i - 1, 'active');
      hlRef.set(i - 2, 'active');
      hlRef.set(i, 'comparing');

      steps.push({
        visualization: {
          type: 'grid',
          cells: makeRow(dp, hlRef),
          rows: 1,
          cols,
        },
        pointers: [
          { name: 'i', index: i, color: '#60a5fa' },
          { name: 'i-1', index: i - 1, color: '#3b82f6' },
          { name: 'i-2', index: i - 2, color: '#3b82f6' },
        ],
        pseudocodeLine: 2,
        description: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]}`,
      });

      dp[i] = dp[i - 1]! + dp[i - 2]!;

      // Show the computed value
      const hlComputed = new Map<number, GridCellState['highlight']>();
      for (const s of sortedSet) hlComputed.set(s, 'sorted');
      hlComputed.set(i, 'current');

      steps.push({
        visualization: {
          type: 'grid',
          cells: makeRow(dp, hlComputed),
          rows: 1,
          cols,
        },
        pointers: [{ name: 'i', index: i, color: '#60a5fa' }],
        pseudocodeLine: 2,
        description: `dp[${i}] = ${dp[i]}`,
      });

      sortedSet.add(i);
    }

    // Final state
    const hlFinal = new Map<number, GridCellState['highlight']>();
    for (let i = 0; i <= n; i++) hlFinal.set(i, 'sorted');
    hlFinal.set(n, 'found');

    steps.push({
      visualization: {
        type: 'grid',
        cells: makeRow(dp, hlFinal),
        rows: 1,
        cols,
      },
      pointers: [],
      pseudocodeLine: 3,
      description: `계산 완료! fib(${n}) = ${dp[n]}`,
    });

    return steps;
  },
};
