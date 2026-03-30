import type { AlgorithmDefinition, AlgorithmStep, StackQueueElementState } from '@/types/algorithm';

interface StackInput {
  operations: string[];
}

const DEFAULT_INPUT: StackInput = {
  operations: ['push 5', 'push 3', 'push 7', 'pop', 'push 2', 'pop', 'pop'],
};

let nextId = 0;
function makeId(): string {
  return `stack-el-${nextId++}`;
}

export const stack: AlgorithmDefinition = {
  id: 'stack',
  categoryId: 'data-structures',
  name: '스택',
  nameEn: 'Stack',
  description: 'LIFO(Last In, First Out) 원칙을 따르는 자료구조입니다. push와 pop 연산을 시각화합니다.',

  pseudocode: [
    { code: 'Stack operations:', indentation: 0 },
    { code: 'push(value):', indentation: 0 },
    { code: 'stack.top++', indentation: 1 },
    { code: 'stack[top] = value', indentation: 1 },
    { code: 'pop():', indentation: 0 },
    { code: 'value = stack[top]', indentation: 1 },
    { code: 'stack.top--', indentation: 1 },
    { code: 'return value', indentation: 1 },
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
    const p = parsed as StackInput;
    if (!p.operations || !Array.isArray(p.operations)) return '연산 배열이 필요합니다.';
    if (p.operations.length === 0) return '최소 1개의 연산이 필요합니다.';
    for (const op of p.operations) {
      if (!op.startsWith('push ') && op !== 'pop') {
        return `잘못된 연산: "${op}". "push <값>" 또는 "pop"을 사용해주세요.`;
      }
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    nextId = 0;
    const data: StackInput = JSON.parse(input);
    const steps: AlgorithmStep[] = [];
    const stackState: { value: number; id: string }[] = [];

    function makeElements(activeHighlight?: { index: number; type: StackQueueElementState['highlight'] }): StackQueueElementState[] {
      return stackState.map((el, i) => ({
        value: el.value,
        id: el.id,
        highlight: activeHighlight && activeHighlight.index === i ? activeHighlight.type : 'default',
      }));
    }

    // Initial empty state
    steps.push({
      visualization: {
        type: 'stack-queue',
        elements: [],
        variant: 'stack',
      },
      pointers: [],
      pseudocodeLine: 0,
      description: '빈 스택에서 연산을 시작합니다.',
    });

    for (const op of data.operations) {
      if (op.startsWith('push ')) {
        const value = Number(op.split(' ')[1]);
        const id = makeId();
        stackState.push({ value, id });

        // Show the newly pushed element highlighted as active
        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements({ index: stackState.length - 1, type: 'active' }),
            variant: 'stack',
          },
          pointers: [],
          pseudocodeLine: 3,
          description: `push(${value}): 값 ${value}을(를) 스택에 넣습니다.`,
        });

        // Return to default
        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements(),
            variant: 'stack',
          },
          pointers: [],
          pseudocodeLine: 3,
          description: `스택에 ${value}이(가) 추가되었습니다. 크기: ${stackState.length}`,
        });
      } else if (op === 'pop') {
        if (stackState.length === 0) {
          steps.push({
            visualization: {
              type: 'stack-queue',
              elements: [],
              variant: 'stack',
            },
            pointers: [],
            pseudocodeLine: 4,
            description: 'pop(): 스택이 비어있어 pop할 수 없습니다!',
          });
          continue;
        }

        const topIdx = stackState.length - 1;
        const topEl = stackState[topIdx];

        // Highlight about to pop
        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements({ index: topIdx, type: 'swapping' }),
            variant: 'stack',
          },
          pointers: [],
          pseudocodeLine: 5,
          description: `pop(): 스택의 TOP 원소 ${topEl.value}을(를) 제거합니다.`,
        });

        stackState.pop();

        // After pop
        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements(),
            variant: 'stack',
          },
          pointers: [],
          pseudocodeLine: 7,
          description: `${topEl.value}이(가) 제거되었습니다. 크기: ${stackState.length}`,
        });
      }
    }

    // Final state
    steps.push({
      visualization: {
        type: 'stack-queue',
        elements: makeElements(),
        variant: 'stack',
      },
      pointers: [],
      pseudocodeLine: 0,
      description: `모든 연산이 완료되었습니다. 최종 스택 크기: ${stackState.length}`,
    });

    return steps;
  },
};
