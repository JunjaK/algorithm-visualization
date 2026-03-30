import type { AlgorithmDefinition, AlgorithmStep, StackQueueElementState } from '@/types/algorithm';

interface DequeInput {
  operations: string[];
}

const DEFAULT_INPUT: DequeInput = {
  operations: [
    'pushBack 1',
    'pushBack 2',
    'pushFront 3',
    'pushBack 4',
    'popFront',
    'popBack',
    'pushFront 5',
  ],
};

let nextId = 0;
function makeId(): string {
  return `deque-el-${nextId++}`;
}

export const deque: AlgorithmDefinition = {
  id: 'deque',
  categoryId: 'linear-ds',
  name: '덱 / 양방향 큐',
  nameEn: 'Deque',
  description:
    '양쪽 끝에서 삽입과 삭제가 모두 가능한 자료구조입니다. pushFront, pushBack, popFront, popBack 연산을 시각화합니다.',

  pseudocode: [
    { code: 'Deque operations:', indentation: 0 },
    { code: 'pushFront(value):', indentation: 0 },
    { code: 'deque.addFirst(value)', indentation: 1 },
    { code: 'pushBack(value):', indentation: 0 },
    { code: 'deque.addLast(value)', indentation: 1 },
    { code: 'popFront():', indentation: 0 },
    { code: 'return deque.removeFirst()', indentation: 1 },
    { code: 'popBack():', indentation: 0 },
    { code: 'return deque.removeLast()', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(1)', average: 'O(1)', worst: 'O(1)' },
    space: 'O(n)',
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
    const p = parsed as DequeInput;
    if (!p.operations || !Array.isArray(p.operations)) return '연산 배열이 필요합니다.';
    if (p.operations.length === 0) return '최소 1개의 연산이 필요합니다.';
    for (const op of p.operations) {
      const parts = op.split(' ');
      if (parts[0] === 'pushFront' && parts.length === 2 && !isNaN(Number(parts[1]))) continue;
      if (parts[0] === 'pushBack' && parts.length === 2 && !isNaN(Number(parts[1]))) continue;
      if (op === 'popFront') continue;
      if (op === 'popBack') continue;
      return `잘못된 연산: "${op}". "pushFront <값>", "pushBack <값>", "popFront", "popBack"을 사용해주세요.`;
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    nextId = 0;
    const data: DequeInput = JSON.parse(input);
    const steps: AlgorithmStep[] = [];
    const dequeState: { value: number; id: string }[] = [];

    function makeElements(
      activeHighlight?: { index: number; type: StackQueueElementState['highlight'] },
    ): StackQueueElementState[] {
      return dequeState.map((el, i) => ({
        value: el.value,
        id: el.id,
        highlight: activeHighlight && activeHighlight.index === i ? activeHighlight.type : 'default',
      }));
    }

    function makePointers() {
      if (dequeState.length === 0) return [];
      const pointers = [{ name: 'FRONT', index: 0, color: '#3b82f6' }];
      if (dequeState.length > 1) {
        pointers.push({ name: 'REAR', index: dequeState.length - 1, color: '#10b981' });
      }
      return pointers;
    }

    // Initial empty state
    steps.push({
      visualization: { type: 'stack-queue', elements: [], variant: 'queue' },
      pointers: [],
      pseudocodeLine: 0,
      description: '빈 덱에서 연산을 시작합니다.',
    });

    for (const op of data.operations) {
      const parts = op.split(' ');

      if (parts[0] === 'pushFront') {
        const value = Number(parts[1]);
        const id = makeId();
        dequeState.unshift({ value, id });

        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements({ index: 0, type: 'active' }),
            variant: 'queue',
          },
          pointers: makePointers(),
          pseudocodeLine: 2,
          description: `pushFront(${value}): 값 ${value}을(를) 덱의 앞(FRONT)에 넣습니다.`,
        });

        steps.push({
          visualization: { type: 'stack-queue', elements: makeElements(), variant: 'queue' },
          pointers: makePointers(),
          pseudocodeLine: 2,
          description: `FRONT에 ${value}이(가) 추가되었습니다. 크기: ${dequeState.length}`,
        });
      } else if (parts[0] === 'pushBack') {
        const value = Number(parts[1]);
        const id = makeId();
        dequeState.push({ value, id });

        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements({ index: dequeState.length - 1, type: 'active' }),
            variant: 'queue',
          },
          pointers: makePointers(),
          pseudocodeLine: 4,
          description: `pushBack(${value}): 값 ${value}을(를) 덱의 뒤(REAR)에 넣습니다.`,
        });

        steps.push({
          visualization: { type: 'stack-queue', elements: makeElements(), variant: 'queue' },
          pointers: makePointers(),
          pseudocodeLine: 4,
          description: `REAR에 ${value}이(가) 추가되었습니다. 크기: ${dequeState.length}`,
        });
      } else if (op === 'popFront') {
        if (dequeState.length === 0) {
          steps.push({
            visualization: { type: 'stack-queue', elements: [], variant: 'queue' },
            pointers: [],
            pseudocodeLine: 5,
            description: 'popFront(): 덱이 비어있어 popFront할 수 없습니다!',
          });
          continue;
        }

        const frontEl = dequeState[0];

        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements({ index: 0, type: 'swapping' }),
            variant: 'queue',
          },
          pointers: makePointers(),
          pseudocodeLine: 6,
          description: `popFront(): FRONT 원소 ${frontEl.value}을(를) 제거합니다.`,
        });

        dequeState.shift();

        steps.push({
          visualization: { type: 'stack-queue', elements: makeElements(), variant: 'queue' },
          pointers: makePointers(),
          pseudocodeLine: 6,
          description: `${frontEl.value}이(가) 앞에서 제거되었습니다. 크기: ${dequeState.length}`,
        });
      } else if (op === 'popBack') {
        if (dequeState.length === 0) {
          steps.push({
            visualization: { type: 'stack-queue', elements: [], variant: 'queue' },
            pointers: [],
            pseudocodeLine: 7,
            description: 'popBack(): 덱이 비어있어 popBack할 수 없습니다!',
          });
          continue;
        }

        const backIdx = dequeState.length - 1;
        const backEl = dequeState[backIdx];

        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements({ index: backIdx, type: 'swapping' }),
            variant: 'queue',
          },
          pointers: makePointers(),
          pseudocodeLine: 8,
          description: `popBack(): REAR 원소 ${backEl.value}을(를) 제거합니다.`,
        });

        dequeState.pop();

        steps.push({
          visualization: { type: 'stack-queue', elements: makeElements(), variant: 'queue' },
          pointers: makePointers(),
          pseudocodeLine: 8,
          description: `${backEl.value}이(가) 뒤에서 제거되었습니다. 크기: ${dequeState.length}`,
        });
      }
    }

    // Final state
    steps.push({
      visualization: { type: 'stack-queue', elements: makeElements(), variant: 'queue' },
      pointers: makePointers(),
      pseudocodeLine: 0,
      description: `모든 연산이 완료되었습니다. 최종 덱 크기: ${dequeState.length}`,
    });

    return steps;
  },
};
