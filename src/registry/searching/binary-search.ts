import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const binarySearch: AlgorithmDefinition = {
  id: 'binary-search',
  categoryId: 'searching',
  name: '이진 탐색',
  nameEn: 'Binary Search',
  description: '정렬된 배열에서 탐색 범위를 절반씩 줄여가며 목표 값을 찾는 알고리즘입니다. O(log n)의 시간 복잡도를 가집니다.',

  pseudocode: [
    { code: 'low = 0, high = n-1', indentation: 0 },
    { code: 'while low <= high:', indentation: 0 },
    { code: 'mid = (low + high) / 2', indentation: 1 },
    { code: 'if arr[mid] == target: return mid', indentation: 1 },
    { code: 'if arr[mid] < target: low = mid + 1', indentation: 1 },
    { code: 'else: high = mid - 1', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)' },
    space: 'O(1)',
  },

  improvements: [
    { name: '보간 탐색', nameEn: 'Interpolation Search', description: '값의 분포를 고려하여 탐색 위치를 추정합니다. 균등 분포 시 O(log log n).', complexity: { time: { best: 'O(1)', average: 'O(log log n)', worst: 'O(n)' } } },
    { name: '지수 탐색', nameEn: 'Exponential Search', description: '범위를 지수적으로 확장한 뒤 이진 탐색. 무한 리스트나 앞쪽 데이터 탐색에 유리합니다.' },
  ],

  inputFormat: {
    type: 'custom',
    language: 'json',
    placeholder: '{ "array": [1, 3, 5, 7, 9, 11, 13, 15, 17, 19], "target": 13 }',
  },

  defaultInput: '{ "array": [1, 3, 5, 7, 9, 11, 13, 15, 17, 19], "target": 13 }',

  parseInput(raw: string): unknown {
    return JSON.parse(raw);
  },

  validateInput(parsed: unknown): string | null {
    if (typeof parsed !== 'object' || parsed === null) return 'JSON 객체를 입력해주세요.';
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.array)) return '"array" 필드에 배열을 입력해주세요.';
    if (typeof obj.target !== 'number') return '"target" 필드에 숫자를 입력해주세요.';
    if (obj.array.length < 1) return '배열에 최소 1개의 원소가 필요합니다.';
    if (obj.array.length > 30) return '최대 30개의 원소까지 지원합니다.';
    if (!obj.array.every((v: unknown) => typeof v === 'number' && Number.isFinite(v))) return '모든 원소는 숫자여야 합니다.';
    // Check sorted
    for (let i = 1; i < obj.array.length; i++) {
      if ((obj.array[i] as number) < (obj.array[i - 1] as number)) return '이진 탐색을 위해 배열은 오름차순으로 정렬되어 있어야 합니다.';
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const { array: arr, target } = JSON.parse(input) as { array: number[]; target: number };
    const n = arr.length;
    const ids = arr.map((_: number, i: number) => `el-${i}`);
    const steps: AlgorithmStep[] = [];
    let comparisons = 0;

    // Initial state
    const hlInit = new Map<number, ArrayElementState['highlight']>();
    for (let i = 0; i < n; i++) hlInit.set(i, 'active');

    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, hlInit) },
      pointers: [],
      pseudocodeLine: 0,
      description: `이진 탐색을 시작합니다. 목표값: ${target}`,
      comparisons: 0,
    });

    let low = 0;
    let high = n - 1;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      comparisons++;

      // Show current search range
      const hlRange = new Map<number, ArrayElementState['highlight']>();
      for (let i = 0; i < n; i++) {
        if (i >= low && i <= high) {
          hlRange.set(i, 'active');
        }
        // indices outside range stay 'default' (dimmed)
      }
      hlRange.set(mid, 'current');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlRange) },
        pointers: [
          { name: 'low', index: low, color: '#3b82f6' },
          { name: 'mid', index: mid, color: '#a855f7' },
          { name: 'high', index: high, color: '#f97316' },
        ],
        pseudocodeLine: 2,
        description: `mid = ${mid}, arr[${mid}] = ${arr[mid]}. 목표값 ${target}과 비교합니다.`,
        comparisons,
      });

      if (arr[mid] === target) {
        // Found!
        const hlFound = new Map<number, ArrayElementState['highlight']>();
        for (let i = 0; i < n; i++) {
          if (i >= low && i <= high) hlFound.set(i, 'active');
        }
        hlFound.set(mid, 'found');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlFound) },
          pointers: [{ name: 'found', index: mid, color: '#22c55e' }],
          pseudocodeLine: 3,
          description: `arr[${mid}] = ${arr[mid]} = 목표값! 위치 ${mid}에서 찾았습니다.`,
          comparisons,
        });
        return steps;
      } else if (arr[mid] < target) {
        // Show elimination of left half
        const hlElim = new Map<number, ArrayElementState['highlight']>();
        for (let i = 0; i < n; i++) {
          if (i > mid && i <= high) hlElim.set(i, 'active');
        }
        hlElim.set(mid, 'visited');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlElim) },
          pointers: [
            { name: 'low', index: mid + 1, color: '#3b82f6' },
            { name: 'high', index: high, color: '#f97316' },
          ],
          pseudocodeLine: 4,
          description: `arr[${mid}]=${arr[mid]} < ${target}. 왼쪽 절반을 제거합니다. low = ${mid + 1}`,
          comparisons,
        });

        low = mid + 1;
      } else {
        // Show elimination of right half
        const hlElim = new Map<number, ArrayElementState['highlight']>();
        for (let i = 0; i < n; i++) {
          if (i >= low && i < mid) hlElim.set(i, 'active');
        }
        hlElim.set(mid, 'visited');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlElim) },
          pointers: [
            { name: 'low', index: low, color: '#3b82f6' },
            { name: 'high', index: mid - 1, color: '#f97316' },
          ],
          pseudocodeLine: 5,
          description: `arr[${mid}]=${arr[mid]} > ${target}. 오른쪽 절반을 제거합니다. high = ${mid - 1}`,
          comparisons,
        });

        high = mid - 1;
      }
    }

    // Not found
    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, new Map()) },
      pointers: [],
      pseudocodeLine: 1,
      description: `목표값 ${target}을 찾지 못했습니다.`,
      comparisons,
    });

    return steps;
  },
};
