import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const mergeSort: AlgorithmDefinition = {
  id: 'merge-sort',
  categoryId: 'sorting',
  name: '병합 정렬',
  nameEn: 'Merge Sort',
  description: '배열을 반으로 나눈 후 각각 정렬하고 병합하는 분할 정복 알고리즘입니다. 안정적인 O(n log n) 성능을 보장합니다.',

  pseudocode: [
    { code: 'function mergeSort(arr, left, right):', indentation: 0 },
    { code: 'if left >= right: return', indentation: 1 },
    { code: 'mid = (left + right) / 2', indentation: 1 },
    { code: 'mergeSort(arr, left, mid)', indentation: 1 },
    { code: 'mergeSort(arr, mid+1, right)', indentation: 1 },
    { code: 'merge(arr, left, mid, right)', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
    space: 'O(n)',
  },

  improvements: [
    { name: '제자리 병합 정렬', nameEn: 'In-place Merge Sort', description: '추가 배열 없이 병합을 수행합니다. 구현이 복잡하지만 공간을 절약합니다.', complexity: { space: 'O(1)' } },
    { name: '팀소트', nameEn: 'TimSort', description: '실제 데이터의 정렬된 부분(run)을 활용하여 병합 효율을 높입니다. 최선 O(n).', complexity: { time: { best: 'O(n)', average: 'O(n log n)', worst: 'O(n log n)' } } },
  ],

  inputFormat: {
    type: 'array',
    language: 'json',
    placeholder: '[38, 27, 43, 3, 9, 82, 10]',
  },

  defaultInput: '[38, 27, 43, 3, 9, 82, 10]',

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
      description: '병합 정렬을 시작합니다.',
      comparisons: 0,
      swaps: 0,
    });

    function mergeSortRec(left: number, right: number): void {
      if (left >= right) return;

      const mid = Math.floor((left + right) / 2);

      // Show divide
      const hlDivide = new Map<number, ArrayElementState['highlight']>();
      for (let i = left; i <= mid; i++) hlDivide.set(i, 'active');
      for (let i = mid + 1; i <= right; i++) hlDivide.set(i, 'current');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlDivide) },
        pointers: [
          { name: 'left', index: left, color: '#3b82f6' },
          { name: 'mid', index: mid, color: '#a855f7' },
          { name: 'right', index: right, color: '#f97316' },
        ],
        pseudocodeLine: 2,
        description: `배열을 [${left}..${mid}]와 [${mid + 1}..${right}]로 분할합니다.`,
        comparisons,
        swaps,
      });

      mergeSortRec(left, mid);
      mergeSortRec(mid + 1, right);
      merge(left, mid, right);
    }

    function merge(left: number, mid: number, right: number): void {
      const tempArr: number[] = [];
      const tempIds: string[] = [];
      let i = left;
      let j = mid + 1;

      // Show merge start
      const hlMergeStart = new Map<number, ArrayElementState['highlight']>();
      for (let k = left; k <= mid; k++) hlMergeStart.set(k, 'active');
      for (let k = mid + 1; k <= right; k++) hlMergeStart.set(k, 'current');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlMergeStart) },
        pointers: [
          { name: 'i', index: i, color: '#3b82f6' },
          { name: 'j', index: j, color: '#f97316' },
        ],
        pseudocodeLine: 5,
        description: `[${left}..${mid}]와 [${mid + 1}..${right}]를 병합합니다.`,
        comparisons,
        swaps,
      });

      while (i <= mid && j <= right) {
        comparisons++;

        // Show comparison
        const hlCmp = new Map<number, ArrayElementState['highlight']>();
        for (let k = left; k <= right; k++) {
          if (k === i || k === j) hlCmp.set(k, 'comparing');
          else if (k <= mid) hlCmp.set(k, 'active');
          else hlCmp.set(k, 'current');
        }

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlCmp) },
          pointers: [
            { name: 'i', index: i, color: '#3b82f6' },
            { name: 'j', index: j, color: '#f97316' },
          ],
          pseudocodeLine: 5,
          description: `arr[${i}]=${arr[i]}와 arr[${j}]=${arr[j]}를 비교합니다.`,
          comparisons,
          swaps,
        });

        if (arr[i] <= arr[j]) {
          tempArr.push(arr[i]);
          tempIds.push(ids[i]);
          i++;
        } else {
          tempArr.push(arr[j]);
          tempIds.push(ids[j]);
          j++;
        }
      }

      while (i <= mid) {
        tempArr.push(arr[i]);
        tempIds.push(ids[i]);
        i++;
      }
      while (j <= right) {
        tempArr.push(arr[j]);
        tempIds.push(ids[j]);
        j++;
      }

      // Copy back and show merged result
      for (let k = 0; k < tempArr.length; k++) {
        arr[left + k] = tempArr[k];
        ids[left + k] = tempIds[k];
        swaps++;
      }

      const hlMerged = new Map<number, ArrayElementState['highlight']>();
      for (let k = left; k <= right; k++) hlMerged.set(k, 'sorted');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlMerged) },
        pointers: [
          { name: 'left', index: left, color: '#22c55e' },
          { name: 'right', index: right, color: '#22c55e' },
        ],
        pseudocodeLine: 5,
        description: `[${left}..${right}] 구간의 병합이 완료되었습니다.`,
        comparisons,
        swaps,
      });
    }

    mergeSortRec(0, n - 1);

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
