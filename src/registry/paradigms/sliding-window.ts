import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

interface SlidingWindowInput {
  array: number[];
  k: number;
}

const DEFAULT_INPUT: SlidingWindowInput = {
  array: [2, 1, 5, 1, 3, 2, 8, 4, 3],
  k: 3,
};

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const slidingWindow: AlgorithmDefinition = {
  id: 'sliding-window',
  categoryId: 'paradigms',
  name: '슬라이딩 윈도우',
  nameEn: 'Sliding Window',
  description: '고정 크기의 윈도우를 배열 위에서 슬라이드하면서 최대/최소 부분합을 효율적으로 구하는 기법입니다.',

  pseudocode: [
    { code: 'windowSum = sum(arr[0..k-1])', indentation: 0 },
    { code: 'maxSum = windowSum', indentation: 0 },
    { code: 'for i = k to n-1:', indentation: 0 },
    { code: 'windowSum += arr[i] - arr[i-k]', indentation: 1 },
    { code: 'maxSum = max(maxSum, windowSum)', indentation: 1 },
    { code: 'return maxSum', indentation: 0 },
  ],

  complexity: {
    time: { best: 'O(n)', average: 'O(n)', worst: 'O(n)' },
    space: 'O(1)',
  },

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
    const p = parsed as SlidingWindowInput;
    if (!p.array || !Array.isArray(p.array)) return '배열이 필요합니다.';
    if (p.array.length < 2) return '최소 2개의 원소가 필요합니다.';
    if (p.array.length > 30) return '최대 30개의 원소까지 지원합니다.';
    if (typeof p.k !== 'number' || p.k < 1) return 'k는 1 이상이어야 합니다.';
    if (p.k > p.array.length) return 'k는 배열 길이 이하여야 합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: SlidingWindowInput = JSON.parse(input);
    const arr = [...data.array];
    const k = data.k;
    const n = arr.length;
    const ids = arr.map((_: number, i: number) => `sw-${i}`);
    const steps: AlgorithmStep[] = [];

    // Initial state
    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, new Map()) },
      pointers: [],
      pseudocodeLine: 0,
      description: `크기 ${k}의 슬라이딩 윈도우로 최대 부분합을 찾습니다.`,
      auxiliaryData: { windowSum: 0, maxSum: 0 },
    });

    // Compute initial window sum
    let windowSum = 0;
    for (let i = 0; i < k; i++) {
      windowSum += arr[i];
    }

    // Show initial window
    const hlInit = new Map<number, ArrayElementState['highlight']>();
    for (let i = 0; i < k; i++) hlInit.set(i, 'active');

    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, hlInit) },
      pointers: [
        { name: 'start', index: 0, color: '#3b82f6' },
        { name: 'end', index: k - 1, color: '#ef4444' },
      ],
      pseudocodeLine: 0,
      description: `초기 윈도우 합: ${arr.slice(0, k).join(' + ')} = ${windowSum}`,
      auxiliaryData: { windowSum, maxSum: windowSum },
    });

    let maxSum = windowSum;
    let maxStart = 0;

    // Slide the window
    for (let i = k; i < n; i++) {
      const leaving = arr[i - k];
      const entering = arr[i];
      windowSum = windowSum + entering - leaving;

      const start = i - k + 1;
      const hl = new Map<number, ArrayElementState['highlight']>();

      // Highlight window elements
      for (let j = start; j <= i; j++) {
        hl.set(j, 'active');
      }
      // Highlight leaving element
      hl.set(i - k, 'swapping');
      // Highlight entering element
      hl.set(i, 'current');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hl) },
        pointers: [
          { name: 'start', index: start, color: '#3b82f6' },
          { name: 'end', index: i, color: '#ef4444' },
        ],
        pseudocodeLine: 3,
        description: `윈도우 이동: +${entering}(추가) -${leaving}(제거) = 합 ${windowSum}`,
        auxiliaryData: { windowSum, maxSum, entering, leaving },
      });

      if (windowSum > maxSum) {
        maxSum = windowSum;
        maxStart = start;

        const hlMax = new Map<number, ArrayElementState['highlight']>();
        for (let j = start; j <= i; j++) {
          hlMax.set(j, 'found');
        }

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlMax) },
          pointers: [
            { name: 'start', index: start, color: '#3b82f6' },
            { name: 'end', index: i, color: '#ef4444' },
          ],
          pseudocodeLine: 4,
          description: `새로운 최대 합 발견! ${windowSum} > 이전 최대 ${maxSum === windowSum ? windowSum : maxSum}`,
          auxiliaryData: { windowSum, maxSum },
        });
      }
    }

    // Final state: highlight the max window
    const hlFinal = new Map<number, ArrayElementState['highlight']>();
    for (let j = maxStart; j < maxStart + k; j++) {
      hlFinal.set(j, 'found');
    }

    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, hlFinal) },
      pointers: [
        { name: 'start', index: maxStart, color: '#3b82f6' },
        { name: 'end', index: maxStart + k - 1, color: '#ef4444' },
      ],
      pseudocodeLine: 5,
      description: `완료! 크기 ${k}의 최대 부분합: ${maxSum} (인덱스 ${maxStart}~${maxStart + k - 1})`,
      auxiliaryData: { maxSum, maxStart },
    });

    return steps;
  },
};
