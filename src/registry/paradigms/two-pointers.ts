import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

interface TwoPointersInput {
  array: number[];
  target: number;
}

const DEFAULT_INPUT: TwoPointersInput = {
  array: [1, 2, 3, 4, 6, 8, 9, 14, 15],
  target: 13,
};

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

export const twoPointers: AlgorithmDefinition = {
  id: 'two-pointers',
  categoryId: 'paradigms',
  name: '투 포인터',
  nameEn: 'Two Pointers',
  description: '정렬된 배열에서 두 포인터를 양 끝에서 시작하여 특정 조건을 만족하는 쌍을 효율적으로 찾는 기법입니다.',

  pseudocode: [
    { code: 'left = 0, right = n - 1', indentation: 0 },
    { code: 'while left < right:', indentation: 0 },
    { code: 'sum = arr[left] + arr[right]', indentation: 1 },
    { code: 'if sum == target:', indentation: 1 },
    { code: 'return (left, right)', indentation: 2 },
    { code: 'else if sum < target:', indentation: 1 },
    { code: 'left++', indentation: 2 },
    { code: 'else:', indentation: 1 },
    { code: 'right--', indentation: 2 },
  ],

  complexity: {
    time: { best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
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
    const p = parsed as TwoPointersInput;
    if (!p.array || !Array.isArray(p.array)) return '배열이 필요합니다.';
    if (p.array.length < 2) return '최소 2개의 원소가 필요합니다.';
    if (p.array.length > 30) return '최대 30개의 원소까지 지원합니다.';
    if (typeof p.target !== 'number') return 'target 값이 필요합니다.';
    // Check sorted
    for (let i = 1; i < p.array.length; i++) {
      if (p.array[i] < p.array[i - 1]) return '배열은 오름차순으로 정렬되어 있어야 합니다.';
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: TwoPointersInput = JSON.parse(input);
    const arr = [...data.array];
    const target = data.target;
    const n = arr.length;
    const ids = arr.map((_: number, i: number) => `tp-${i}`);
    const steps: AlgorithmStep[] = [];

    let left = 0;
    let right = n - 1;

    // Initial state
    steps.push({
      visualization: { type: 'array', elements: makeElements(arr, ids, new Map()) },
      pointers: [
        { name: 'left', index: left, color: '#3b82f6' },
        { name: 'right', index: right, color: '#ef4444' },
      ],
      pseudocodeLine: 0,
      description: `정렬된 배열에서 합이 ${target}인 두 수를 찾습니다. left=0, right=${n - 1}`,
    });

    let found = false;

    while (left < right) {
      const sum = arr[left] + arr[right];

      // Highlight the two elements being considered
      const hlCheck = new Map<number, ArrayElementState['highlight']>();
      hlCheck.set(left, 'active');
      hlCheck.set(right, 'active');

      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, hlCheck) },
        pointers: [
          { name: 'left', index: left, color: '#3b82f6' },
          { name: 'right', index: right, color: '#ef4444' },
        ],
        pseudocodeLine: 2,
        description: `arr[${left}] + arr[${right}] = ${arr[left]} + ${arr[right]} = ${sum} (목표: ${target})`,
        auxiliaryData: { sum, target },
      });

      if (sum === target) {
        // Found!
        const hlFound = new Map<number, ArrayElementState['highlight']>();
        hlFound.set(left, 'found');
        hlFound.set(right, 'found');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlFound) },
          pointers: [
            { name: 'left', index: left, color: '#3b82f6' },
            { name: 'right', index: right, color: '#ef4444' },
          ],
          pseudocodeLine: 4,
          description: `합이 ${target}인 쌍을 찾았습니다! arr[${left}]=${arr[left]}, arr[${right}]=${arr[right]}`,
        });
        found = true;
        break;
      } else if (sum < target) {
        // Move left pointer right
        const hlMove = new Map<number, ArrayElementState['highlight']>();
        hlMove.set(left, 'comparing');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlMove) },
          pointers: [
            { name: 'left', index: left, color: '#3b82f6' },
            { name: 'right', index: right, color: '#ef4444' },
          ],
          pseudocodeLine: 6,
          description: `합(${sum}) < 목표(${target}): left 포인터를 오른쪽으로 이동합니다.`,
        });
        left++;
      } else {
        // Move right pointer left
        const hlMove = new Map<number, ArrayElementState['highlight']>();
        hlMove.set(right, 'comparing');

        steps.push({
          visualization: { type: 'array', elements: makeElements(arr, ids, hlMove) },
          pointers: [
            { name: 'left', index: left, color: '#3b82f6' },
            { name: 'right', index: right, color: '#ef4444' },
          ],
          pseudocodeLine: 8,
          description: `합(${sum}) > 목표(${target}): right 포인터를 왼쪽으로 이동합니다.`,
        });
        right--;
      }
    }

    if (!found) {
      steps.push({
        visualization: { type: 'array', elements: makeElements(arr, ids, new Map()) },
        pointers: [],
        pseudocodeLine: 1,
        description: `합이 ${target}인 쌍을 찾지 못했습니다.`,
      });
    }

    return steps;
  },
};
