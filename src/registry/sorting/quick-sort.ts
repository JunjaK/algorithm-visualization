import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const quickSort: AlgorithmDefinition = {
  id: 'quick-sort',
  categoryId: 'sorting',
  name: '퀵 정렬',
  nameEn: 'Quick Sort',
  description: '피벗을 기준으로 작은 원소와 큰 원소를 분할하여 정렬하는 분할 정복 알고리즘입니다. 평균적으로 가장 빠른 정렬 중 하나입니다.',

  pseudocode: [
    { code: 'function quickSort(arr, low, high):', indentation: 0 },
    { code: 'if low < high:', indentation: 1 },
    { code: 'pivotIdx = partition(arr, low, high)', indentation: 2 },
    { code: 'quickSort(arr, low, pivotIdx-1)', indentation: 2 },
    { code: 'quickSort(arr, pivotIdx+1, high)', indentation: 2 },
  ],

  complexity: {
    time: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)' },
    space: 'O(log n)',
  },

  improvements: [
    { name: '3-Way Quick Sort', nameEn: '3-Way Partitioning', description: '중복 원소가 많을 때 효과적. 피벗과 같은 원소를 별도 영역으로 분리합니다.' },
    { name: 'Median-of-Three', nameEn: 'Median-of-Three Pivot', description: '처음, 중간, 끝 세 원소의 중앙값을 피벗으로 선택하여 최악의 경우를 회피합니다.' },
    { name: '인트로소트', nameEn: 'Introsort', description: 'C++ STL 기본 정렬. 퀵 정렬 + 힙 정렬 + 삽입 정렬 하이브리드로 최악을 O(n log n)으로 보장합니다.', complexity: { time: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' } } },
  ],

  inputFormat: {
    type: 'array',
    language: 'json',
    placeholder: '[10, 7, 8, 9, 1, 5]',
  },

  defaultInput: '[10, 7, 8, 9, 1, 5]',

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
    const sortedPositions = new Set<number>();

    // Initial state
    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, new Map()) },
      pointers: [],
      pseudocodeLine: 0,
      description: '퀵 정렬을 시작합니다.',
      comparisons: 0,
      swaps: 0,
    });

    function quickSortRec(low: number, high: number): void {
      if (low >= high) {
        if (low === high) {
          sortedPositions.add(low);
        }
        return;
      }

      const pivotVal = arr[high];

      // Show pivot selection
      const hlPivot = new Map<number, ArrayElementState['highlight']>();
      for (const sp of sortedPositions) hlPivot.set(sp, 'sorted');
      for (let k = low; k <= high; k++) {
        if (!sortedPositions.has(k)) hlPivot.set(k, 'active');
      }
      hlPivot.set(high, 'pivot');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlPivot) },
        pointers: [
          { name: 'low', index: low, color: '#3b82f6' },
          { name: 'high', index: high, color: '#f97316' },
          { name: 'pivot', index: high, color: '#a855f7' },
        ],
        pseudocodeLine: 2,
        description: `피벗으로 arr[${high}]=${pivotVal}을 선택합니다. 구간: [${low}..${high}]`,
        comparisons,
        swaps,
      });

      let i = low - 1;

      for (let j = low; j < high; j++) {
        comparisons++;

        // Comparing step
        const hlCmp = new Map<number, ArrayElementState['highlight']>();
        for (const sp of sortedPositions) hlCmp.set(sp, 'sorted');
        hlCmp.set(high, 'pivot');
        hlCmp.set(j, 'comparing');
        if (i >= low) hlCmp.set(i, 'current');

        const pointers = [
          { name: 'j', index: j, color: '#eab308' },
          { name: 'pivot', index: high, color: '#a855f7' },
        ];
        if (i >= low) {
          pointers.unshift({ name: 'i', index: i, color: '#60a5fa' });
        }

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlCmp) },
          pointers,
          pseudocodeLine: 2,
          description: `arr[${j}]=${arr[j]}와 피벗 ${pivotVal}을 비교합니다.`,
          comparisons,
          swaps,
        });

        if (arr[j] <= pivotVal) {
          i++;
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            [ids[i], ids[j]] = [ids[j], ids[i]];
            swaps++;

            const hlSwap = new Map<number, ArrayElementState['highlight']>();
            for (const sp of sortedPositions) hlSwap.set(sp, 'sorted');
            hlSwap.set(high, 'pivot');
            hlSwap.set(i, 'swapping');
            hlSwap.set(j, 'swapping');

            steps.push({
              visualization: { type: 'array', elements: makeElements(arr, ids, hlSwap) },
              pointers: [
                { name: 'i', index: i, color: '#ef4444' },
                { name: 'j', index: j, color: '#ef4444' },
              ],
              pseudocodeLine: 2,
              description: `arr[${i}]과 arr[${j}]을 교환합니다.`,
              comparisons,
              swaps,
            });
          }
        }
      }

      // Place pivot in correct position
      const pivotIdx = i + 1;
      if (pivotIdx !== high) {
        [arr[pivotIdx], arr[high]] = [arr[high], arr[pivotIdx]];
        [ids[pivotIdx], ids[high]] = [ids[high], ids[pivotIdx]];
        swaps++;
      }

      sortedPositions.add(pivotIdx);

      const hlPlaced = new Map<number, ArrayElementState['highlight']>();
      for (const sp of sortedPositions) hlPlaced.set(sp, 'sorted');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlPlaced) },
        pointers: [{ name: 'pivot', index: pivotIdx, color: '#22c55e' }],
        pseudocodeLine: 2,
        description: `피벗 ${pivotVal}이 위치 ${pivotIdx}에 자리잡았습니다.`,
        comparisons,
        swaps,
      });

      quickSortRec(low, pivotIdx - 1);
      quickSortRec(pivotIdx + 1, high);
    }

    quickSortRec(0, n - 1);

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
