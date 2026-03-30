import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const countingSort: AlgorithmDefinition = {
  id: 'counting-sort',
  categoryId: 'sorting',
  name: '계수 정렬',
  nameEn: 'Counting Sort',
  description: '각 원소의 등장 횟수를 세고, 누적 합을 이용해 원소의 최종 위치를 결정하는 비교 기반이 아닌 정렬 알고리즘입니다.',

  pseudocode: [
    { code: 'k = max(arr)', indentation: 0 },
    { code: 'count[0..k] = 0', indentation: 0 },
    { code: 'for x in arr: count[x]++', indentation: 0 },
    { code: 'for i = 1 to k: count[i] += count[i-1]', indentation: 0 },
    { code: 'for i = n-1 downto 0:', indentation: 0 },
    { code: 'output[--count[arr[i]]] = arr[i]', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(n+k)', average: 'O(n+k)', worst: 'O(n+k)' },
    space: 'O(k)',
  },

  inputFormat: {
    type: 'array',
    language: 'json',
    placeholder: '[4, 2, 2, 8, 3, 3, 1, 7, 5, 4]',
  },

  defaultInput: '[4, 2, 2, 8, 3, 3, 1, 7, 5, 4]',

  parseInput(raw: string): unknown {
    return JSON.parse(raw);
  },

  validateInput(parsed: unknown): string | null {
    if (!Array.isArray(parsed)) return '배열을 입력해주세요.';
    if (parsed.length < 2) return '최소 2개의 원소가 필요합니다.';
    if (parsed.length > 30) return '최대 30개의 원소까지 지원합니다.';
    if (!parsed.every((v) => typeof v === 'number' && Number.isInteger(v) && v >= 0)) return '모든 원소는 0 이상의 정수여야 합니다.';
    const maxVal = Math.max(...(parsed as number[]));
    if (maxVal > 100) return '최대값은 100 이하여야 합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const arr: number[] = JSON.parse(input);
    const n = arr.length;
    const ids = arr.map((_: number, i: number) => `el-${i}`);
    const steps: AlgorithmStep[] = [];
    let comparisons = 0;
    const swaps = 0;

    const k = Math.max(...arr);
    const count: number[] = new Array(k + 1).fill(0);

    // Initial state
    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, new Map()) },
      pointers: [],
      pseudocodeLine: 0,
      description: `계수 정렬을 시작합니다. 최대값 k = ${k}`,
      comparisons: 0,
      swaps: 0,
      auxiliaryData: { count: [...count] },
    });

    // Count occurrences
    for (let i = 0; i < n; i++) {
      count[arr[i]]++;
      comparisons++;

      const hl = new Map<number, ArrayElementState['highlight']>();
      hl.set(i, 'current');
      // Highlight already-counted elements
      for (let j = 0; j < i; j++) hl.set(j, 'visited');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hl) },
        pointers: [{ name: 'i', index: i, color: '#60a5fa' }],
        pseudocodeLine: 2,
        description: `arr[${i}] = ${arr[i]}: count[${arr[i]}]를 ${count[arr[i]] - 1}에서 ${count[arr[i]]}로 증가시킵니다.`,
        comparisons,
        swaps,
        auxiliaryData: { count: [...count] },
      });
    }

    // Show count array complete
    const hlCounted = new Map<number, ArrayElementState['highlight']>();
    for (let i = 0; i < n; i++) hlCounted.set(i, 'visited');

    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, hlCounted) },
      pointers: [],
      pseudocodeLine: 2,
      description: `카운팅 완료. count 배열: [${count.join(', ')}]`,
      comparisons,
      swaps,
      auxiliaryData: { count: [...count] },
    });

    // Cumulative sum
    for (let i = 1; i <= k; i++) {
      count[i] += count[i - 1];

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlCounted) },
        pointers: [],
        pseudocodeLine: 3,
        description: `누적 합 계산: count[${i}] = ${count[i]} (count[${i - 1}]=${count[i - 1]}까지의 누적)`,
        comparisons,
        swaps,
        auxiliaryData: { count: [...count] },
      });
    }

    // Build output array
    const output: number[] = new Array(n).fill(0);
    const outputIds: string[] = new Array(n).fill('');
    const placed = new Set<number>();

    for (let i = n - 1; i >= 0; i--) {
      const val = arr[i];
      count[val]--;
      const pos = count[val];
      output[pos] = val;
      outputIds[pos] = ids[i];
      placed.add(pos);

      // Show the original array with current element highlighted
      const hlPlace = new Map<number, ArrayElementState['highlight']>();
      hl.set(i, 'active');
      for (let j = i + 1; j < n; j++) hlPlace.set(j, 'visited');
      hlPlace.set(i, 'current');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlPlace) },
        pointers: [{ name: 'i', index: i, color: '#f97316' }],
        pseudocodeLine: 5,
        description: `arr[${i}] = ${val}을 출력 배열의 인덱스 ${pos}에 배치합니다.`,
        comparisons,
        swaps,
        auxiliaryData: { count: [...count], output: output.map((v, idx) => placed.has(idx) ? v : '_').join(', ') },
      });
    }

    // Show final output
    const hlOutput = new Map<number, ArrayElementState['highlight']>();
    for (let i = 0; i < n; i++) hlOutput.set(i, 'sorted');

    steps.push({
      visualization: { type: 'array', elements: makeElements(output, outputIds, hlOutput) },
      pointers: [],
      pseudocodeLine: 5,
      description: '정렬이 완료되었습니다!',
      comparisons,
      swaps,
      auxiliaryData: { count: [...count] },
    });

    return steps;
  },
};
