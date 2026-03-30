import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const heapSort: AlgorithmDefinition = {
  id: 'heap-sort',
  categoryId: 'sorting',
  name: '힙 정렬',
  nameEn: 'Heap Sort',
  description: '최대 힙을 구성한 후 루트(최대값)를 반복적으로 추출하여 정렬하는 알고리즘입니다. 항상 O(n log n)의 시간 복잡도를 보장합니다.',

  pseudocode: [
    { code: 'buildMaxHeap(arr)', indentation: 0 },
    { code: 'for i = n-1 downto 1:', indentation: 0 },
    { code: 'swap(arr[0], arr[i])', indentation: 1 },
    { code: 'heapSize--', indentation: 1 },
    { code: 'heapify(arr, 0)', indentation: 1 },
    { code: 'function heapify(arr, i):', indentation: 0 },
    { code: 'largest = max(i, left, right); if i != largest: swap & recurse', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
    space: 'O(1)',
  },

  inputFormat: {
    type: 'array',
    language: 'json',
    placeholder: '[4, 10, 3, 5, 1, 8, 7, 2, 9, 6]',
  },

  defaultInput: '[4, 10, 3, 5, 1, 8, 7, 2, 9, 6]',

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
      description: '힙 정렬을 시작합니다. 먼저 최대 힙을 구성합니다.',
      comparisons: 0,
      swaps: 0,
    });

    function heapify(heapSize: number, i: number): void {
      let largest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;

      // Highlight nodes being compared
      const hlCompare = new Map<number, ArrayElementState['highlight']>();
      for (const si of sortedIndices) hlCompare.set(si, 'sorted');
      hlCompare.set(i, 'current');
      if (left < heapSize) hlCompare.set(left, 'comparing');
      if (right < heapSize) hlCompare.set(right, 'comparing');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlCompare) },
        pointers: [
          { name: 'i', index: i, color: '#a855f7' },
          ...(left < heapSize ? [{ name: 'L', index: left, color: '#3b82f6' }] : []),
          ...(right < heapSize ? [{ name: 'R', index: right, color: '#f97316' }] : []),
        ],
        pseudocodeLine: 6,
        description: `heapify: 노드 ${i}(값: ${arr[i]})과 자식들을 비교합니다.`,
        comparisons,
        swaps,
      });

      if (left < heapSize) {
        comparisons++;
        if (arr[left] > arr[largest]) {
          largest = left;
        }
      }

      if (right < heapSize) {
        comparisons++;
        if (arr[right] > arr[largest]) {
          largest = right;
        }
      }

      if (largest !== i) {
        // Swap
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        [ids[i], ids[largest]] = [ids[largest], ids[i]];
        swaps++;

        const hlSwap = new Map<number, ArrayElementState['highlight']>();
        for (const si of sortedIndices) hlSwap.set(si, 'sorted');
        hlSwap.set(i, 'swapping');
        hlSwap.set(largest, 'swapping');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlSwap) },
          pointers: [
            { name: 'i', index: i, color: '#ef4444' },
            { name: 'largest', index: largest, color: '#ef4444' },
          ],
          pseudocodeLine: 6,
          description: `arr[${i}]과 arr[${largest}]를 교환합니다. (${arr[largest]} ↔ ${arr[i]})`,
          comparisons,
          swaps,
        });

        heapify(heapSize, largest);
      }
    }

    // Build max heap
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      const hlBuild = new Map<number, ArrayElementState['highlight']>();
      hlBuild.set(i, 'active');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlBuild) },
        pointers: [{ name: 'i', index: i, color: '#a855f7' }],
        pseudocodeLine: 0,
        description: `인덱스 ${i}부터 heapify를 수행합니다.`,
        comparisons,
        swaps,
      });

      heapify(n, i);
    }

    // Show built heap
    const hlHeapBuilt = new Map<number, ArrayElementState['highlight']>();
    for (let i = 0; i < n; i++) hlHeapBuilt.set(i, 'active');

    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, hlHeapBuilt) },
      pointers: [],
      pseudocodeLine: 0,
      description: `최대 힙 구성이 완료되었습니다. 루트(최대값): ${arr[0]}`,
      comparisons,
      swaps,
    });

    // Extract elements
    for (let i = n - 1; i > 0; i--) {
      // Swap root with last unsorted element
      const hlBeforeSwap = new Map<number, ArrayElementState['highlight']>();
      for (const si of sortedIndices) hlBeforeSwap.set(si, 'sorted');
      hlBeforeSwap.set(0, 'pivot');
      hlBeforeSwap.set(i, 'comparing');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlBeforeSwap) },
        pointers: [
          { name: 'root', index: 0, color: '#22c55e' },
          { name: 'last', index: i, color: '#f97316' },
        ],
        pseudocodeLine: 1,
        description: `루트(${arr[0]})를 마지막 위치(인덱스 ${i})와 교환합니다.`,
        comparisons,
        swaps,
      });

      [arr[0], arr[i]] = [arr[i], arr[0]];
      [ids[0], ids[i]] = [ids[i], ids[0]];
      swaps++;

      sortedIndices.add(i);

      const hlAfterSwap = new Map<number, ArrayElementState['highlight']>();
      for (const si of sortedIndices) hlAfterSwap.set(si, 'sorted');
      hlAfterSwap.set(0, 'swapping');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlAfterSwap) },
        pointers: [{ name: 'root', index: 0, color: '#ef4444' }],
        pseudocodeLine: 2,
        description: `교환 완료. ${arr[i]}이 최종 위치에 놓였습니다. 힙 크기를 줄이고 heapify합니다.`,
        comparisons,
        swaps,
      });

      // Heapify the reduced heap
      heapify(i, 0);
    }

    sortedIndices.add(0);

    // Final sorted state
    const hlFinal = new Map<number, ArrayElementState['highlight']>();
    for (let i = 0; i < n; i++) hlFinal.set(i, 'sorted');

    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, hlFinal) },
      pointers: [],
      pseudocodeLine: 1,
      description: '정렬이 완료되었습니다!',
      comparisons,
      swaps,
    });

    return steps;
  },
};
