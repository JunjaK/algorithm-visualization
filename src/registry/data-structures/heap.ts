import type { AlgorithmDefinition, AlgorithmStep, GraphNodeState, GraphEdgeState } from '@/types/algorithm';

interface HeapInput {
  operations: string[];
}

const DEFAULT_INPUT: HeapInput = {
  operations: [
    'insert 5',
    'insert 3',
    'insert 8',
    'insert 1',
    'insert 4',
    'extractMin',
    'insert 2',
    'extractMin',
  ],
};

const GRAPH_WIDTH = 600;

function computeNodePosition(index: number): { x: number; y: number } {
  const level = Math.floor(Math.log2(index + 1));
  const posInLevel = index - (Math.pow(2, level) - 1);
  const x = ((posInLevel + 0.5) / Math.pow(2, level)) * GRAPH_WIDTH;
  const y = level * 80 + 50;
  return { x, y };
}

function buildGraphState(
  heap: number[],
  highlights?: Map<number, GraphNodeState['highlight']>,
): { nodes: GraphNodeState[]; edges: GraphEdgeState[] } {
  const nodes: GraphNodeState[] = [];
  const edges: GraphEdgeState[] = [];

  for (let i = 0; i < heap.length; i++) {
    const { x, y } = computeNodePosition(i);
    nodes.push({
      id: `heap-${i}`,
      label: String(heap[i]),
      x,
      y,
      highlight: highlights?.get(i) ?? 'default',
    });

    // Parent edge
    if (i > 0) {
      const parentIdx = Math.floor((i - 1) / 2);
      const edgeHighlight = (highlights?.get(i) === 'swapping' && highlights?.get(parentIdx) === 'swapping')
        ? 'swapping' as const
        : (highlights?.has(i) || highlights?.has(parentIdx))
          ? 'comparing' as const
          : 'default' as const;
      edges.push({
        from: `heap-${parentIdx}`,
        to: `heap-${i}`,
        highlight: edgeHighlight,
      });
    }
  }

  return { nodes, edges };
}

export const heap: AlgorithmDefinition = {
  id: 'heap',
  categoryId: 'tree-ds',
  name: '힙 / 우선순위 큐',
  nameEn: 'Heap / Priority Queue',
  description:
    '완전 이진 트리 기반의 자료구조로, 부모 노드가 항상 자식 노드보다 작은(최소 힙) 성질을 유지합니다. 삽입과 최솟값 추출 연산을 시각화합니다.',

  pseudocode: [
    { code: 'insert(value):', indentation: 0 },
    { code: 'heap.push(value)', indentation: 1 },
    { code: 'siftUp(lastIndex)  // swap with parent while smaller', indentation: 1 },
    { code: 'extractMin():', indentation: 0 },
    { code: 'min = heap[0]', indentation: 1 },
    { code: 'heap[0] = heap.pop()  // move last to root', indentation: 1 },
    { code: 'siftDown(0)  // swap with smaller child while larger', indentation: 1 },
    { code: 'return min', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)' },
    space: 'O(n)',
  },

  improvements: [
    { name: '피보나치 힙', nameEn: 'Fibonacci Heap', description: 'decrease-key O(1) 분할 상환. Dijkstra, Prim 등에서 이론적 최적.', complexity: { time: { best: 'O(1)', average: 'O(1)', worst: 'O(log n)' } } },
    { name: 'd-ary 힙', nameEn: 'd-ary Heap', description: '자식 수를 d로 늘려 decrease-key를 빠르게. 캐시 활용도 높음.' },
  ],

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
    const p = parsed as HeapInput;
    if (!p.operations || !Array.isArray(p.operations)) return '연산 배열이 필요합니다.';
    if (p.operations.length === 0) return '최소 1개의 연산이 필요합니다.';
    for (const op of p.operations) {
      const parts = op.split(' ');
      if (parts[0] === 'insert' && parts.length === 2 && !isNaN(Number(parts[1]))) continue;
      if (op === 'extractMin') continue;
      return `잘못된 연산: "${op}". "insert <값>" 또는 "extractMin"을 사용해주세요.`;
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: HeapInput = JSON.parse(input);
    const steps: AlgorithmStep[] = [];
    const heapArr: number[] = [];

    // Initial empty state
    steps.push({
      visualization: { type: 'graph', nodes: [], edges: [] },
      pointers: [],
      pseudocodeLine: 0,
      description: '빈 최소 힙에서 연산을 시작합니다.',
    });

    for (const op of data.operations) {
      const parts = op.split(' ');

      if (parts[0] === 'insert') {
        const value = Number(parts[1]);
        heapArr.push(value);
        let currentIdx = heapArr.length - 1;

        // Show insertion at the end
        const insertHighlights = new Map<number, GraphNodeState['highlight']>();
        insertHighlights.set(currentIdx, 'current');
        const insertState = buildGraphState(heapArr, insertHighlights);
        steps.push({
          visualization: { type: 'graph', ...insertState },
          pointers: [],
          pseudocodeLine: 1,
          description: `insert(${value}): 힙의 끝에 ${value}을(를) 추가합니다.`,
        });

        // Sift up
        while (currentIdx > 0) {
          const parentIdx = Math.floor((currentIdx - 1) / 2);

          // Comparing
          const cmpHighlights = new Map<number, GraphNodeState['highlight']>();
          cmpHighlights.set(currentIdx, 'current');
          cmpHighlights.set(parentIdx, 'comparing');
          const cmpState = buildGraphState(heapArr, cmpHighlights);
          steps.push({
            visualization: { type: 'graph', ...cmpState },
            pointers: [],
            pseudocodeLine: 2,
            description: `siftUp: ${heapArr[currentIdx]}(인덱스 ${currentIdx})과 부모 ${heapArr[parentIdx]}(인덱스 ${parentIdx})을 비교합니다.`,
          });

          if (heapArr[currentIdx] < heapArr[parentIdx]) {
            // Swap
            const swapHighlights = new Map<number, GraphNodeState['highlight']>();
            swapHighlights.set(currentIdx, 'swapping');
            swapHighlights.set(parentIdx, 'swapping');

            const tmp = heapArr[currentIdx];
            heapArr[currentIdx] = heapArr[parentIdx];
            heapArr[parentIdx] = tmp;

            const swapState = buildGraphState(heapArr, swapHighlights);
            steps.push({
              visualization: { type: 'graph', ...swapState },
              pointers: [],
              pseudocodeLine: 2,
              description: `siftUp: ${heapArr[parentIdx]}과 ${heapArr[currentIdx]}을 교환합니다.`,
            });

            currentIdx = parentIdx;
          } else {
            // Settled
            const settledHighlights = new Map<number, GraphNodeState['highlight']>();
            settledHighlights.set(currentIdx, 'sorted');
            const settledState = buildGraphState(heapArr, settledHighlights);
            steps.push({
              visualization: { type: 'graph', ...settledState },
              pointers: [],
              pseudocodeLine: 2,
              description: `siftUp 완료: ${heapArr[currentIdx]}이(가) 올바른 위치에 있습니다.`,
            });
            break;
          }
        }

        if (currentIdx === 0) {
          const rootHighlights = new Map<number, GraphNodeState['highlight']>();
          rootHighlights.set(0, 'sorted');
          const rootState = buildGraphState(heapArr, rootHighlights);
          steps.push({
            visualization: { type: 'graph', ...rootState },
            pointers: [],
            pseudocodeLine: 2,
            description: `siftUp 완료: ${heapArr[0]}이(가) 루트에 도달했습니다.`,
          });
        }
      } else if (op === 'extractMin') {
        if (heapArr.length === 0) {
          steps.push({
            visualization: { type: 'graph', nodes: [], edges: [] },
            pointers: [],
            pseudocodeLine: 3,
            description: 'extractMin(): 힙이 비어있어 추출할 수 없습니다!',
          });
          continue;
        }

        const minValue = heapArr[0];

        // Highlight the min at root
        const minHighlights = new Map<number, GraphNodeState['highlight']>();
        minHighlights.set(0, 'found');
        const minState = buildGraphState(heapArr, minHighlights);
        steps.push({
          visualization: { type: 'graph', ...minState },
          pointers: [],
          pseudocodeLine: 4,
          description: `extractMin(): 최솟값 ${minValue}을(를) 루트에서 가져옵니다.`,
        });

        if (heapArr.length === 1) {
          heapArr.pop();
          steps.push({
            visualization: { type: 'graph', nodes: [], edges: [] },
            pointers: [],
            pseudocodeLine: 7,
            description: `${minValue}이(가) 추출되었습니다. 힙이 비었습니다.`,
          });
          continue;
        }

        // Move last element to root
        heapArr[0] = heapArr[heapArr.length - 1];
        heapArr.pop();

        const moveHighlights = new Map<number, GraphNodeState['highlight']>();
        moveHighlights.set(0, 'current');
        const moveState = buildGraphState(heapArr, moveHighlights);
        steps.push({
          visualization: { type: 'graph', ...moveState },
          pointers: [],
          pseudocodeLine: 5,
          description: `마지막 원소 ${heapArr[0]}을(를) 루트로 이동합니다.`,
        });

        // Sift down
        let currentIdx = 0;
        while (true) {
          const leftIdx = 2 * currentIdx + 1;
          const rightIdx = 2 * currentIdx + 2;
          let smallestIdx = currentIdx;

          if (leftIdx < heapArr.length && heapArr[leftIdx] < heapArr[smallestIdx]) {
            smallestIdx = leftIdx;
          }
          if (rightIdx < heapArr.length && heapArr[rightIdx] < heapArr[smallestIdx]) {
            smallestIdx = rightIdx;
          }

          if (smallestIdx === currentIdx) {
            const settledHighlights = new Map<number, GraphNodeState['highlight']>();
            settledHighlights.set(currentIdx, 'sorted');
            const settledState = buildGraphState(heapArr, settledHighlights);
            steps.push({
              visualization: { type: 'graph', ...settledState },
              pointers: [],
              pseudocodeLine: 6,
              description: `siftDown 완료: ${heapArr[currentIdx]}이(가) 올바른 위치에 있습니다.`,
            });
            break;
          }

          // Comparing with smallest child
          const cmpHighlights = new Map<number, GraphNodeState['highlight']>();
          cmpHighlights.set(currentIdx, 'current');
          cmpHighlights.set(smallestIdx, 'comparing');
          const cmpState = buildGraphState(heapArr, cmpHighlights);
          steps.push({
            visualization: { type: 'graph', ...cmpState },
            pointers: [],
            pseudocodeLine: 6,
            description: `siftDown: ${heapArr[currentIdx]}(인덱스 ${currentIdx})과 자식 ${heapArr[smallestIdx]}(인덱스 ${smallestIdx})을 비교합니다.`,
          });

          // Swap
          const swapHighlights = new Map<number, GraphNodeState['highlight']>();
          swapHighlights.set(currentIdx, 'swapping');
          swapHighlights.set(smallestIdx, 'swapping');

          const tmp = heapArr[currentIdx];
          heapArr[currentIdx] = heapArr[smallestIdx];
          heapArr[smallestIdx] = tmp;

          const swapState = buildGraphState(heapArr, swapHighlights);
          steps.push({
            visualization: { type: 'graph', ...swapState },
            pointers: [],
            pseudocodeLine: 6,
            description: `siftDown: ${heapArr[currentIdx]}과 ${heapArr[smallestIdx]}을 교환합니다.`,
          });

          currentIdx = smallestIdx;
        }

        steps.push({
          visualization: { type: 'graph', ...buildGraphState(heapArr) },
          pointers: [],
          pseudocodeLine: 7,
          description: `extractMin 완료: ${minValue}이(가) 추출되었습니다.`,
        });
      }
    }

    // Final state
    steps.push({
      visualization: { type: 'graph', ...buildGraphState(heapArr) },
      pointers: [],
      pseudocodeLine: 0,
      description: `모든 연산이 완료되었습니다. 최종 힙 크기: ${heapArr.length}`,
    });

    return steps;
  },
};
