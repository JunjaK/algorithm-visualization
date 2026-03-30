import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

function makeElements(
  arr: number[],
  dpArr: number[],
  ids: string[],
  highlights: Map<number, ArrayElementState['highlight']>,
): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const lis: AlgorithmDefinition = {
  id: 'lis',
  categoryId: 'dp',
  name: '최장 증가 부분 수열',
  nameEn: 'Longest Increasing Subsequence',
  description:
    '배열에서 가장 긴 증가하는 부분 수열의 길이를 구합니다. O(n²) DP 방식으로 각 원소에 대해 이전 원소들과 비교하며 테이블을 채워나갑니다.',

  pseudocode: [
    { code: 'dp[0..n-1] = 1 로 초기화', indentation: 0 },
    { code: 'for i = 1 to n-1:', indentation: 0 },
    { code: 'for j = 0 to i-1:', indentation: 1 },
    { code: 'if arr[j] < arr[i]:', indentation: 2 },
    { code: 'dp[i] = max(dp[i], dp[j] + 1)', indentation: 3 },
    { code: 'return max(dp)', indentation: 0 },
  ],

  complexity: {
    time: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)' },
    space: 'O(n)',
  },

  improvements: [
    { name: '이진 탐색 LIS', nameEn: 'Binary Search LIS', description: 'patience sorting과 이진 탐색으로 O(n log n)에 풀 수 있습니다.', complexity: { time: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' } } },
    { name: '세그먼트 트리 LIS', nameEn: 'Segment Tree LIS', description: '좌표 압축 + 세그먼트 트리로 O(n log n)에 풀며 LIS 복원도 용이합니다.' },
  ],

  inputFormat: {
    type: 'array',
    language: 'json',
    placeholder: '[10, 9, 2, 5, 3, 7, 101, 18]',
  },

  defaultInput: '[10, 9, 2, 5, 3, 7, 101, 18]',

  parseInput(raw: string): unknown {
    return JSON.parse(raw);
  },

  validateInput(parsed: unknown): string | null {
    if (!Array.isArray(parsed)) return '배열을 입력해주세요.';
    if (parsed.length < 2) return '최소 2개의 원소가 필요합니다.';
    if (parsed.length > 20) return '최대 20개의 원소까지 지원합니다.';
    if (!parsed.every((v) => typeof v === 'number' && Number.isFinite(v))) return '모든 원소는 숫자여야 합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const arr: number[] = JSON.parse(input);
    const n = arr.length;
    const steps: AlgorithmStep[] = [];
    const ids = arr.map((_, i) => `el-${i}`);
    const dp: number[] = new Array(n).fill(1);

    // Initial state
    const hlInit = new Map<number, ArrayElementState['highlight']>();
    steps.push({
      visualization: {
        type: 'array',
        elements: makeElements(arr, dp, ids, hlInit),
      },
      pointers: [],
      pseudocodeLine: 0,
      description: `배열 [${arr.join(', ')}]의 LIS를 구합니다. dp 배열을 모두 1로 초기화합니다.`,
      auxiliaryData: { dp: [...dp] },
    });

    // Fill DP table
    for (let i = 1; i < n; i++) {
      for (let j = 0; j < i; j++) {
        // Highlight comparing elements
        const hlCompare = new Map<number, ArrayElementState['highlight']>();
        // Mark already finalized elements
        for (let k = 0; k < i; k++) {
          if (k !== j) hlCompare.set(k, 'sorted');
        }
        hlCompare.set(j, 'active');
        hlCompare.set(i, 'current');

        const comparing = arr[j] < arr[i];

        steps.push({
          visualization: {
            type: 'array',
            elements: makeElements(arr, dp, ids, hlCompare),
          },
          pointers: [
            { name: 'i', index: i, color: '#60a5fa' },
            { name: 'j', index: j, color: '#f59e0b' },
          ],
          pseudocodeLine: 3,
          description: `arr[${j}]=${arr[j]} ${comparing ? '<' : '≥'} arr[${i}]=${arr[i]}${comparing ? ` → dp[${i}] = max(${dp[i]}, dp[${j}]+1) = max(${dp[i]}, ${dp[j] + 1})` : ' → 조건 불만족, 건너뜁니다'}`,
          comparisons: 1,
          auxiliaryData: { dp: [...dp] },
        });

        if (comparing) {
          const newVal = dp[j] + 1;
          if (newVal > dp[i]) {
            dp[i] = newVal;

            // Show update
            const hlUpdate = new Map<number, ArrayElementState['highlight']>();
            for (let k = 0; k < i; k++) hlUpdate.set(k, 'sorted');
            hlUpdate.set(i, 'current');

            steps.push({
              visualization: {
                type: 'array',
                elements: makeElements(arr, dp, ids, hlUpdate),
              },
              pointers: [
                { name: 'i', index: i, color: '#60a5fa' },
                { name: 'j', index: j, color: '#f59e0b' },
              ],
              pseudocodeLine: 4,
              description: `dp[${i}]이 ${dp[i]}로 갱신되었습니다.`,
              auxiliaryData: { dp: [...dp] },
            });
          }
        }
      }

      // Show completed element i
      const hlDone = new Map<number, ArrayElementState['highlight']>();
      for (let k = 0; k <= i; k++) hlDone.set(k, 'sorted');

      steps.push({
        visualization: {
          type: 'array',
          elements: makeElements(arr, dp, ids, hlDone),
        },
        pointers: [{ name: 'i', index: i, color: '#60a5fa' }],
        pseudocodeLine: 1,
        description: `arr[${i}]=${arr[i]}의 LIS 길이: dp[${i}] = ${dp[i]}`,
        auxiliaryData: { dp: [...dp] },
      });
    }

    // Find the maximum LIS length
    const maxLen = Math.max(...dp);
    const maxIdx = dp.indexOf(maxLen);

    // Reconstruct one LIS
    const lisIndices: number[] = [];
    let currentLen = maxLen;
    for (let i = maxIdx; i >= 0; i--) {
      if (dp[i] === currentLen) {
        if (lisIndices.length === 0 || arr[i] < arr[lisIndices[0]]) {
          lisIndices.unshift(i);
          currentLen--;
        }
      }
    }

    // Final state: highlight the LIS elements
    const hlFinal = new Map<number, ArrayElementState['highlight']>();
    for (let k = 0; k < n; k++) hlFinal.set(k, 'sorted');
    for (const idx of lisIndices) hlFinal.set(idx, 'found');

    const lisValues = lisIndices.map((i) => arr[i]);

    steps.push({
      visualization: {
        type: 'array',
        elements: makeElements(arr, dp, ids, hlFinal),
      },
      pointers: [],
      pseudocodeLine: 5,
      description: `계산 완료! LIS 길이: ${maxLen}, 예시: [${lisValues.join(', ')}]`,
      auxiliaryData: { dp: [...dp] },
    });

    return steps;
  },
};
