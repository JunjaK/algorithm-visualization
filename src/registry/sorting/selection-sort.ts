import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const selectionSort: AlgorithmDefinition = {
  id: 'selection-sort',
  categoryId: 'sorting',
  name: '선택 정렬',
  nameEn: 'Selection Sort',
  description: '배열에서 최솟값을 찾아 앞쪽부터 정렬하는 알고리즘입니다. 매 반복마다 남은 원소 중 가장 작은 값을 선택합니다.',

  pseudocode: [
    { code: 'for i = 0 to n-1:', indentation: 0 },
    { code: 'minIdx = i', indentation: 1 },
    { code: 'for j = i+1 to n-1:', indentation: 1 },
    { code: 'if arr[j] < arr[minIdx]: minIdx = j', indentation: 2 },
    { code: 'swap(arr[i], arr[minIdx])', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)' },
    space: 'O(1)',
  },

  improvements: [
    { name: '이중 선택 정렬', nameEn: 'Double Selection Sort', description: '한 번의 패스에서 최솟값과 최댓값을 동시에 찾아 비교 횟수를 줄입니다.' },
    { name: '힙 정렬', nameEn: 'Heap Sort', description: '힙 자료구조를 사용하여 최솟값 선택을 O(log n)으로 개선합니다.', complexity: { time: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' } } },
  ],

  inputFormat: {
    type: 'array',
    language: 'json',
    placeholder: '[64, 25, 12, 22, 11]',
  },

  defaultInput: '[64, 25, 12, 22, 11]',

  parseInput(raw: string): unknown {
    return JSON.parse(raw);
  },

  validateInput(parsed: unknown): string | null {
    if (!Array.isArray(parsed)) return '배열을 입력해주세요.';
    if (parsed.length < 2) return '최소 2개의 원소가 필요합니다.';
    if (parsed.length > 30) return '최대 30개의 원소까지 지원합니다.';
    if (!parsed.every((v) => typeof v === 'number' && Number.isFinite(v))) return '모든 원소는 숫자여야 합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const arr: number[] = JSON.parse(input);
    const n = arr.length;
    const ids = arr.map((_: number, i: number) => `el-${i}`);
    const steps: AlgorithmStep[] = [];
    let comparisons = 0;
    let swaps = 0;
    const sortedIndices = new Set<number>();

    // Initial state
    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, new Map()) },
      pointers: [],
      pseudocodeLine: 0,
      description: '선택 정렬을 시작합니다.',
      comparisons: 0,
      swaps: 0,
    });

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;

      // Show initial min selection
      const hlMin = new Map<number, ArrayElementState['highlight']>();
      for (const si of sortedIndices) hlMin.set(si, 'sorted');
      hlMin.set(i, 'active');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlMin) },
        pointers: [
          { name: 'i', index: i, color: '#3b82f6' },
          { name: 'min', index: minIdx, color: '#22c55e' },
        ],
        pseudocodeLine: 1,
        description: `최솟값 탐색을 시작합니다. 현재 최솟값: arr[${i}]=${arr[i]}`,
        comparisons,
        swaps,
      });

      for (let j = i + 1; j < n; j++) {
        comparisons++;
        const hlScan = new Map<number, ArrayElementState['highlight']>();
        for (const si of sortedIndices) hlScan.set(si, 'sorted');
        hlScan.set(minIdx, 'active');
        hlScan.set(j, 'current');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlScan) },
          pointers: [
            { name: 'i', index: i, color: '#3b82f6' },
            { name: 'min', index: minIdx, color: '#22c55e' },
            { name: 'j', index: j, color: '#60a5fa' },
          ],
          pseudocodeLine: 3,
          description: `arr[${j}]=${arr[j]}와 현재 최솟값 arr[${minIdx}]=${arr[minIdx]}를 비교합니다.`,
          comparisons,
          swaps,
        });

        if (arr[j] < arr[minIdx]) {
          minIdx = j;
        }
      }

      if (minIdx !== i) {
        // Swap
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        [ids[i], ids[minIdx]] = [ids[minIdx], ids[i]];
        swaps++;

        const hlSwap = new Map<number, ArrayElementState['highlight']>();
        for (const si of sortedIndices) hlSwap.set(si, 'sorted');
        hlSwap.set(i, 'swapping');
        hlSwap.set(minIdx, 'swapping');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlSwap) },
          pointers: [
            { name: 'i', index: i, color: '#ef4444' },
            { name: 'min', index: minIdx, color: '#ef4444' },
          ],
          pseudocodeLine: 4,
          description: `arr[${i}]과 arr[${minIdx}]을 교환합니다.`,
          comparisons,
          swaps,
        });
      }

      sortedIndices.add(i);
    }
    sortedIndices.add(n - 1);

    // Final state
    const hlFinal = new Map<number, ArrayElementState['highlight']>();
    for (let i = 0; i < n; i++) hlFinal.set(i, 'sorted');
    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, hlFinal) },
      pointers: [],
      pseudocodeLine: 0,
      description: '정렬이 완료되었습니다!',
      comparisons,
      swaps,
    });

    return steps;
  },
};
