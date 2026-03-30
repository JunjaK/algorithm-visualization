import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const insertionSort: AlgorithmDefinition = {
  id: 'insertion-sort',
  categoryId: 'sorting',
  name: '삽입 정렬',
  nameEn: 'Insertion Sort',
  description: '정렬된 부분에 새로운 원소를 올바른 위치에 삽입하는 정렬 알고리즘입니다. 카드를 정리하는 것과 유사합니다.',

  pseudocode: [
    { code: 'for i = 1 to n-1:', indentation: 0 },
    { code: 'key = arr[i]', indentation: 1 },
    { code: 'j = i - 1', indentation: 1 },
    { code: 'while j >= 0 and arr[j] > key:', indentation: 1 },
    { code: 'arr[j+1] = arr[j]; j--', indentation: 2 },
    { code: 'arr[j+1] = key', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
    space: 'O(1)',
  },

  improvements: [
    { name: '이진 삽입 정렬', nameEn: 'Binary Insertion Sort', description: '삽입 위치를 이진 탐색으로 찾아 비교 횟수를 O(n log n)으로 줄입니다. 이동 횟수는 동일.' },
    { name: '셸 정렬', nameEn: 'Shell Sort', description: '간격(gap)을 두고 부분 삽입 정렬을 수행하여 큰 이동을 먼저 처리합니다.', complexity: { time: { best: 'O(n log n)', average: 'O(n^1.5)', worst: 'O(n²)' } } },
    { name: '팀소트', nameEn: 'TimSort', description: 'Python/Java 기본 정렬. 삽입 정렬 + 병합 정렬 하이브리드로 실제 데이터에서 매우 빠릅니다.', complexity: { time: { best: 'O(n)', average: 'O(n log n)', worst: 'O(n log n)' }, space: 'O(n)' } },
  ],

  inputFormat: {
    type: 'array',
    language: 'json',
    placeholder: '[5, 2, 4, 6, 1, 3]',
  },

  defaultInput: '[5, 2, 4, 6, 1, 3]',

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

    // Initial state
    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, new Map()) },
      pointers: [],
      pseudocodeLine: 0,
      description: '삽입 정렬을 시작합니다. 첫 번째 원소는 이미 정렬된 것으로 간주합니다.',
      comparisons: 0,
      swaps: 0,
    });

    for (let i = 1; i < n; i++) {
      const key = arr[i];
      const keyId = ids[i];

      // Show key selection
      const hlKey = new Map<number, ArrayElementState['highlight']>();
      for (let s = 0; s < i; s++) hlKey.set(s, 'sorted');
      hlKey.set(i, 'active');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlKey) },
        pointers: [{ name: 'key', index: i, color: '#3b82f6' }],
        pseudocodeLine: 1,
        description: `key = arr[${i}] = ${key}를 선택합니다. 정렬된 부분에 삽입할 위치를 찾습니다.`,
        comparisons,
        swaps,
      });

      let j = i - 1;
      while (j >= 0) {
        comparisons++;

        // Comparing step
        const hlCmp = new Map<number, ArrayElementState['highlight']>();
        for (let s = 0; s < i; s++) {
          if (s !== j) hlCmp.set(s, 'sorted');
        }
        hlCmp.set(j, 'comparing');
        hlCmp.set(i, 'active');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlCmp) },
          pointers: [
            { name: 'key', index: i, color: '#3b82f6' },
            { name: 'j', index: j, color: '#eab308' },
          ],
          pseudocodeLine: 3,
          description: `arr[${j}]=${arr[j]}과 key=${key}를 비교합니다.`,
          comparisons,
          swaps,
        });

        if (arr[j] > key) {
          // Shift element right
          arr[j + 1] = arr[j];
          ids[j + 1] = ids[j];
          swaps++;

          const hlShift = new Map<number, ArrayElementState['highlight']>();
          for (let s = 0; s <= i; s++) {
            if (s !== j && s !== j + 1) hlShift.set(s, 'sorted');
          }
          hlShift.set(j + 1, 'swapping');

          steps.push({
            visualization: { type: 'array', elements: makeElements(arr, ids, hlShift) },
            pointers: [{ name: 'j', index: j, color: '#ef4444' }],
            pseudocodeLine: 4,
            description: `arr[${j}]을 오른쪽으로 이동합니다.`,
            comparisons,
            swaps,
          });

          j--;
        } else {
          break;
        }
      }

      // Insert key
      arr[j + 1] = key;
      ids[j + 1] = keyId;

      const hlInsert = new Map<number, ArrayElementState['highlight']>();
      for (let s = 0; s <= i; s++) hlInsert.set(s, 'sorted');
      hlInsert.set(j + 1, 'active');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlInsert) },
        pointers: [{ name: 'key', index: j + 1, color: '#22c55e' }],
        pseudocodeLine: 5,
        description: `key=${key}를 위치 ${j + 1}에 삽입합니다.`,
        comparisons,
        swaps,
      });
    }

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
