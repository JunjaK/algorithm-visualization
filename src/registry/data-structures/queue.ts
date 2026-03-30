import type { AlgorithmDefinition, AlgorithmStep, StackQueueElementState } from '@/types/algorithm';

interface QueueInput {
  operations: string[];
}

const DEFAULT_INPUT: QueueInput = {
  operations: ['enqueue 5', 'enqueue 3', 'enqueue 7', 'dequeue', 'enqueue 2', 'dequeue', 'dequeue'],
};

let nextId = 0;
function makeId(): string {
  return `queue-el-${nextId++}`;
}

export const queue: AlgorithmDefinition = {
  id: 'queue',
  categoryId: 'data-structures',
  name: '큐',
  nameEn: 'Queue',
  description: 'FIFO(First In, First Out) 원칙을 따르는 자료구조입니다. enqueue와 dequeue 연산을 시각화합니다.',

  pseudocode: [
    { code: 'Queue operations:', indentation: 0 },
    { code: 'enqueue(value):', indentation: 0 },
    { code: 'queue[rear] = value', indentation: 1 },
    { code: 'rear++', indentation: 1 },
    { code: 'dequeue():', indentation: 0 },
    { code: 'value = queue[front]', indentation: 1 },
    { code: 'front++', indentation: 1 },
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
    const p = parsed as QueueInput;
    if (!p.operations || !Array.isArray(p.operations)) return '연산 배열이 필요합니다.';
    if (p.operations.length === 0) return '최소 1개의 연산이 필요합니다.';
    for (const op of p.operations) {
      if (!op.startsWith('enqueue ') && op !== 'dequeue') {
        return `잘못된 연산: "${op}". "enqueue <값>" 또는 "dequeue"를 사용해주세요.`;
      }
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    nextId = 0;
    const data: QueueInput = JSON.parse(input);
    const steps: AlgorithmStep[] = [];
    const queueState: { value: number; id: string }[] = [];

    function makeElements(activeHighlight?: { index: number; type: StackQueueElementState['highlight'] }): StackQueueElementState[] {
      return queueState.map((el, i) => ({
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
        variant: 'queue',
      },
      pointers: [],
      pseudocodeLine: 0,
      description: '빈 큐에서 연산을 시작합니다.',
    });

    for (const op of data.operations) {
      if (op.startsWith('enqueue ')) {
        const value = Number(op.split(' ')[1]);
        const id = makeId();
        queueState.push({ value, id });

        // Show newly enqueued element highlighted as active
        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements({ index: queueState.length - 1, type: 'active' }),
            variant: 'queue',
          },
          pointers: [],
          pseudocodeLine: 2,
          description: `enqueue(${value}): 값 ${value}을(를) 큐의 뒤(REAR)에 넣습니다.`,
        });

        // Return to default
        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements(),
            variant: 'queue',
          },
          pointers: [],
          pseudocodeLine: 3,
          description: `큐에 ${value}이(가) 추가되었습니다. 크기: ${queueState.length}`,
        });
      } else if (op === 'dequeue') {
        if (queueState.length === 0) {
          steps.push({
            visualization: {
              type: 'stack-queue',
              elements: [],
              variant: 'queue',
            },
            pointers: [],
            pseudocodeLine: 4,
            description: 'dequeue(): 큐가 비어있어 dequeue할 수 없습니다!',
          });
          continue;
        }

        const frontEl = queueState[0];

        // Highlight about to dequeue
        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements({ index: 0, type: 'swapping' }),
            variant: 'queue',
          },
          pointers: [],
          pseudocodeLine: 5,
          description: `dequeue(): 큐의 FRONT 원소 ${frontEl.value}을(를) 제거합니다.`,
        });

        queueState.shift();

        // After dequeue
        steps.push({
          visualization: {
            type: 'stack-queue',
            elements: makeElements(),
            variant: 'queue',
          },
          pointers: [],
          pseudocodeLine: 7,
          description: `${frontEl.value}이(가) 제거되었습니다. 크기: ${queueState.length}`,
        });
      }
    }

    // Final state
    steps.push({
      visualization: {
        type: 'stack-queue',
        elements: makeElements(),
        variant: 'queue',
      },
      pointers: [],
      pseudocodeLine: 0,
      description: `모든 연산이 완료되었습니다. 최종 큐 크기: ${queueState.length}`,
    });

    return steps;
  },
};
