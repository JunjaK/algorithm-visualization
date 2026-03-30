import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const bubbleSort: AlgorithmDefinition = {
  id: 'bubble-sort',
  categoryId: 'sorting',
  name: '버블 정렬',
  nameEn: 'Bubble Sort',
  description: '인접한 두 원소를 비교하여 순서가 맞지 않으면 교환하는 정렬 알고리즘입니다. 매 반복마다 가장 큰 원소가 끝으로 이동합니다.',

  pseudocode: [
    { code: 'for i = 0 to n-2:', indentation: 0 },
    { code: 'for j = 0 to n-i-2:', indentation: 1 },
    { code: 'if arr[j] > arr[j+1]:', indentation: 2 },
    { code: 'swap(arr[j], arr[j+1])', indentation: 3 },
  ],

  complexity: {
    time: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
    space: 'O(1)',
  },

  improvements: [
    { name: '최적화된 버블 정렬', nameEn: 'Optimized Bubble Sort', description: '교환이 발생하지 않으면 이미 정렬된 것으로 판단하여 조기 종료합니다.', complexity: { time: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' } } },
    { name: '칵테일 정렬', nameEn: 'Cocktail Shaker Sort', description: '양방향으로 교환을 수행하여 양 끝에서 동시에 정렬합니다. 거북이 문제를 완화합니다.' },
  ],

  inputFormat: {
    type: 'array',
    language: 'json',
    placeholder: '[5, 3, 8, 4, 2, 7, 1, 6]',
  },

  defaultInput: '[5, 3, 8, 4, 2, 7, 1, 6]',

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
      description: '버블 정렬을 시작합니다.',
      comparisons: 0,
      swaps: 0,
    });

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        // Comparing step
        comparisons++;
        const hlCompare = new Map<number, ArrayElementState['highlight']>();
        for (const si of sortedIndices) hlCompare.set(si, 'sorted');
        hlCompare.set(j, 'comparing');
        hlCompare.set(j + 1, 'comparing');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlCompare) },
          pointers: [
            { name: 'j', index: j, color: '#eab308' },
            { name: 'j+1', index: j + 1, color: '#eab308' },
          ],
          pseudocodeLine: 2,
          description: `arr[${j}]=${arr[j]}와 arr[${j + 1}]=${arr[j + 1]}을 비교합니다.`,
          comparisons,
          swaps,
        });

        if (arr[j] > arr[j + 1]) {
          // Swap
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          [ids[j], ids[j + 1]] = [ids[j + 1], ids[j]];
          swaps++;

          const hlSwap = new Map<number, ArrayElementState['highlight']>();
          for (const si of sortedIndices) hlSwap.set(si, 'sorted');
          hlSwap.set(j, 'swapping');
          hlSwap.set(j + 1, 'swapping');

          steps.push({
            visualization: { type: 'array', elements: makeElements(arr, ids, hlSwap) },
            pointers: [
              { name: 'j', index: j, color: '#ef4444' },
              { name: 'j+1', index: j + 1, color: '#ef4444' },
            ],
            pseudocodeLine: 3,
            description: `arr[${j}]과 arr[${j + 1}]을 교환합니다.`,
            comparisons,
            swaps,
          });
        }
      }

      // Mark the last unsorted position as sorted
      sortedIndices.add(n - i - 1);
    }
    sortedIndices.add(0);

    // Final sorted state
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
