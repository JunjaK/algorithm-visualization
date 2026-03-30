import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState, Pointer } from '@/types/algorithm';

interface LinkedListInput {
  operations: string[];
}

const DEFAULT_INPUT: LinkedListInput = {
  operations: [
    'insertHead 3',
    'insertTail 7',
    'insertTail 1',
    'insertHead 9',
    'insertAt 2 5',
    'delete 7',
    'search 5',
  ],
};

interface ListNode {
  value: number;
  id: string;
}

let nextId = 0;
function makeId(): string {
  return `ll-el-${nextId++}`;
}

function buildVisualization(
  nodes: ListNode[],
  highlights?: Map<number, ArrayElementState['highlight']>,
): ArrayElementState[] {
  const elements: ArrayElementState[] = [];
  for (let i = 0; i < nodes.length; i++) {
    elements.push({
      value: nodes[i].value,
      id: nodes[i].id,
      highlight: highlights?.get(i) ?? 'default',
    });
  }
  return elements;
}

function buildPointers(nodes: ListNode[]): Pointer[] {
  if (nodes.length === 0) return [];
  const pointers: Pointer[] = [
    { name: 'HEAD', index: 0, color: '#3b82f6' },
  ];
  if (nodes.length > 1) {
    pointers.push({ name: 'TAIL', index: nodes.length - 1, color: '#10b981' });
  }
  return pointers;
}

export const linkedList: AlgorithmDefinition = {
  id: 'linked-list',
  categoryId: 'linear-ds',
  name: '연결 리스트',
  nameEn: 'Linked List',
  description:
    '각 노드가 데이터와 다음 노드를 가리키는 포인터를 가지는 선형 자료구조입니다. 삽입, 삭제, 탐색 연산을 시각화합니다.',

  pseudocode: [
    { code: 'insertHead(value):', indentation: 0 },
    { code: 'newNode.next = head; head = newNode', indentation: 1 },
    { code: 'insertTail(value):', indentation: 0 },
    { code: 'tail.next = newNode; tail = newNode', indentation: 1 },
    { code: 'delete(value):', indentation: 0 },
    { code: 'prev.next = node.next  // unlink node', indentation: 1 },
    { code: 'search(value):', indentation: 0 },
    { code: 'curr = head; while curr: check curr.value', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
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
    const p = parsed as LinkedListInput;
    if (!p.operations || !Array.isArray(p.operations)) return '연산 배열이 필요합니다.';
    if (p.operations.length === 0) return '최소 1개의 연산이 필요합니다.';
    for (const op of p.operations) {
      const parts = op.split(' ');
      if (parts[0] === 'insertHead' && parts.length === 2 && !isNaN(Number(parts[1]))) continue;
      if (parts[0] === 'insertTail' && parts.length === 2 && !isNaN(Number(parts[1]))) continue;
      if (parts[0] === 'insertAt' && parts.length === 3 && !isNaN(Number(parts[1])) && !isNaN(Number(parts[2]))) continue;
      if (parts[0] === 'delete' && parts.length === 2 && !isNaN(Number(parts[1]))) continue;
      if (parts[0] === 'search' && parts.length === 2 && !isNaN(Number(parts[1]))) continue;
      return `잘못된 연산: "${op}". "insertHead <값>", "insertTail <값>", "insertAt <인덱스> <값>", "delete <값>", "search <값>"을 사용해주세요.`;
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    nextId = 0;
    const data: LinkedListInput = JSON.parse(input);
    const steps: AlgorithmStep[] = [];
    const nodes: ListNode[] = [];

    // Initial empty state
    steps.push({
      visualization: { type: 'array', elements: [] },
      pointers: [],
      pseudocodeLine: 0,
      description: '빈 연결 리스트에서 연산을 시작합니다.',
    });

    for (const op of data.operations) {
      const parts = op.split(' ');

      if (parts[0] === 'insertHead') {
        const value = Number(parts[1]);
        const id = makeId();
        nodes.unshift({ value, id });

        const highlights = new Map<number, ArrayElementState['highlight']>();
        highlights.set(0, 'active');

        steps.push({
          visualization: { type: 'array', elements: buildVisualization(nodes, highlights) },
          pointers: buildPointers(nodes),
          pseudocodeLine: 1,
          description: `insertHead(${value}): 값 ${value}을(를) 리스트의 맨 앞에 삽입합니다.`,
        });

        steps.push({
          visualization: { type: 'array', elements: buildVisualization(nodes) },
          pointers: buildPointers(nodes),
          pseudocodeLine: 1,
          description: `HEAD에 ${value}이(가) 추가되었습니다. 크기: ${nodes.length}`,
        });
      } else if (parts[0] === 'insertTail') {
        const value = Number(parts[1]);
        const id = makeId();
        nodes.push({ value, id });

        const highlights = new Map<number, ArrayElementState['highlight']>();
        highlights.set(nodes.length - 1, 'active');

        steps.push({
          visualization: { type: 'array', elements: buildVisualization(nodes, highlights) },
          pointers: buildPointers(nodes),
          pseudocodeLine: 3,
          description: `insertTail(${value}): 값 ${value}을(를) 리스트의 맨 뒤에 삽입합니다.`,
        });

        steps.push({
          visualization: { type: 'array', elements: buildVisualization(nodes) },
          pointers: buildPointers(nodes),
          pseudocodeLine: 3,
          description: `TAIL에 ${value}이(가) 추가되었습니다. 크기: ${nodes.length}`,
        });
      } else if (parts[0] === 'insertAt') {
        const index = Number(parts[1]);
        const value = Number(parts[2]);

        if (index < 0 || index > nodes.length) {
          steps.push({
            visualization: { type: 'array', elements: buildVisualization(nodes) },
            pointers: buildPointers(nodes),
            pseudocodeLine: 0,
            description: `insertAt(${index}, ${value}): 인덱스 ${index}은(는) 유효하지 않습니다. (크기: ${nodes.length})`,
          });
          continue;
        }

        // Traverse to index
        for (let i = 0; i <= Math.min(index, nodes.length - 1); i++) {
          const highlights = new Map<number, ArrayElementState['highlight']>();
          highlights.set(i, 'current');
          steps.push({
            visualization: { type: 'array', elements: buildVisualization(nodes, highlights) },
            pointers: buildPointers(nodes),
            pseudocodeLine: 7,
            description: `insertAt(${index}, ${value}): 인덱스 ${i} 위치를 탐색 중...`,
          });
        }

        const id = makeId();
        nodes.splice(index, 0, { value, id });

        const highlights = new Map<number, ArrayElementState['highlight']>();
        highlights.set(index, 'active');

        steps.push({
          visualization: { type: 'array', elements: buildVisualization(nodes, highlights) },
          pointers: buildPointers(nodes),
          pseudocodeLine: 1,
          description: `인덱스 ${index}에 ${value}을(를) 삽입했습니다. 크기: ${nodes.length}`,
        });

        steps.push({
          visualization: { type: 'array', elements: buildVisualization(nodes) },
          pointers: buildPointers(nodes),
          pseudocodeLine: 1,
          description: `삽입이 완료되었습니다. 크기: ${nodes.length}`,
        });
      } else if (parts[0] === 'delete') {
        const value = Number(parts[1]);

        // Search for the value
        let foundIndex = -1;
        for (let i = 0; i < nodes.length; i++) {
          const highlights = new Map<number, ArrayElementState['highlight']>();
          highlights.set(i, 'comparing');

          steps.push({
            visualization: { type: 'array', elements: buildVisualization(nodes, highlights) },
            pointers: buildPointers(nodes),
            pseudocodeLine: 5,
            description: `delete(${value}): 노드 ${nodes[i].value}을(를) 확인 중... ${nodes[i].value === value ? '발견!' : '불일치'}`,
          });

          if (nodes[i].value === value) {
            foundIndex = i;
            break;
          }
        }

        if (foundIndex === -1) {
          steps.push({
            visualization: { type: 'array', elements: buildVisualization(nodes) },
            pointers: buildPointers(nodes),
            pseudocodeLine: 5,
            description: `delete(${value}): 값 ${value}을(를) 찾을 수 없습니다.`,
          });
          continue;
        }

        // Highlight the node to be removed
        const highlightsRemove = new Map<number, ArrayElementState['highlight']>();
        highlightsRemove.set(foundIndex, 'swapping');
        steps.push({
          visualization: { type: 'array', elements: buildVisualization(nodes, highlightsRemove) },
          pointers: buildPointers(nodes),
          pseudocodeLine: 5,
          description: `delete(${value}): 인덱스 ${foundIndex}의 노드 ${value}을(를) 제거합니다.`,
        });

        nodes.splice(foundIndex, 1);

        steps.push({
          visualization: { type: 'array', elements: buildVisualization(nodes) },
          pointers: buildPointers(nodes),
          pseudocodeLine: 5,
          description: `${value}이(가) 제거되었습니다. 크기: ${nodes.length}`,
        });
      } else if (parts[0] === 'search') {
        const value = Number(parts[1]);
        let found = false;

        for (let i = 0; i < nodes.length; i++) {
          const highlights = new Map<number, ArrayElementState['highlight']>();
          highlights.set(i, 'comparing');

          steps.push({
            visualization: { type: 'array', elements: buildVisualization(nodes, highlights) },
            pointers: buildPointers(nodes),
            pseudocodeLine: 7,
            description: `search(${value}): 노드 ${nodes[i].value}을(를) 확인 중... ${nodes[i].value === value ? '발견!' : '불일치'}`,
          });

          if (nodes[i].value === value) {
            const foundHighlights = new Map<number, ArrayElementState['highlight']>();
            foundHighlights.set(i, 'found');

            steps.push({
              visualization: { type: 'array', elements: buildVisualization(nodes, foundHighlights) },
              pointers: buildPointers(nodes),
              pseudocodeLine: 7,
              description: `search(${value}): 인덱스 ${i}에서 값 ${value}을(를) 찾았습니다!`,
            });
            found = true;
            break;
          }
        }

        if (!found) {
          steps.push({
            visualization: { type: 'array', elements: buildVisualization(nodes) },
            pointers: buildPointers(nodes),
            pseudocodeLine: 7,
            description: `search(${value}): 값 ${value}을(를) 찾을 수 없습니다.`,
          });
        }
      }
    }

    // Final state
    steps.push({
      visualization: { type: 'array', elements: buildVisualization(nodes) },
      pointers: buildPointers(nodes),
      pseudocodeLine: 0,
      description: `모든 연산이 완료되었습니다. 최종 리스트 크기: ${nodes.length}`,
    });

    return steps;
  },
};
