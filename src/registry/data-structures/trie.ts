import type { AlgorithmDefinition, AlgorithmStep, GraphNodeState, GraphEdgeState } from '@/types/algorithm';

interface TrieInput {
  operations: string[];
}

const DEFAULT_INPUT: TrieInput = {
  operations: [
    'insert apple',
    'insert app',
    'insert banana',
    'search app',
    'search apc',
    'insert apt',
    'search apt',
  ],
};

interface TrieNode {
  char: string;
  children: Map<string, TrieNode>;
  isEnd: boolean;
  id: string;
}

let nextId = 0;
function makeId(): string {
  return `trie-${nextId++}`;
}

function createTrieNode(char: string): TrieNode {
  return { char, children: new Map(), isEnd: false, id: makeId() };
}

const GRAPH_WIDTH = 600;

function buildGraphFromTrie(
  root: TrieNode,
  highlights?: Map<string, GraphNodeState['highlight']>,
): { nodes: GraphNodeState[]; edges: GraphEdgeState[] } {
  const nodes: GraphNodeState[] = [];
  const edges: GraphEdgeState[] = [];

  interface QueueItem {
    node: TrieNode;
    depth: number;
    xMin: number;
    xMax: number;
  }

  const queue: QueueItem[] = [{ node: root, depth: 0, xMin: 0, xMax: GRAPH_WIDTH }];

  while (queue.length > 0) {
    const { node, depth, xMin, xMax } = queue.shift()!;
    const x = (xMin + xMax) / 2;
    const y = depth * 70 + 50;

    const label = node.char === '' ? 'root' : node.char;
    const displayLabel = node.isEnd ? `${label}*` : label;

    nodes.push({
      id: node.id,
      label: displayLabel,
      x,
      y,
      highlight: highlights?.get(node.id) ?? (node.isEnd ? 'sorted' : 'default'),
    });

    const childKeys = Array.from(node.children.keys()).sort();
    const childCount = childKeys.length;
    if (childCount > 0) {
      const segmentWidth = (xMax - xMin) / childCount;
      childKeys.forEach((key, idx) => {
        const child = node.children.get(key)!;
        const childXMin = xMin + segmentWidth * idx;
        const childXMax = childXMin + segmentWidth;

        const edgeHighlight =
          highlights?.has(node.id) && highlights?.has(child.id)
            ? ('comparing' as const)
            : 'default' as const;
        edges.push({
          from: node.id,
          to: child.id,
          highlight: edgeHighlight,
        });

        queue.push({ node: child, depth: depth + 1, xMin: childXMin, xMax: childXMax });
      });
    }
  }

  return { nodes, edges };
}

export const trie: AlgorithmDefinition = {
  id: 'trie',
  categoryId: 'tree-ds',
  name: '트라이 / 접두사 트리',
  nameEn: 'Trie / Prefix Tree',
  description:
    '문자열을 효율적으로 저장하고 탐색하기 위한 트리 자료구조입니다. 각 노드가 문자 하나를 나타내며, 삽입과 탐색 연산을 시각화합니다.',

  pseudocode: [
    { code: 'insert(word):', indentation: 0 },
    { code: 'node = root', indentation: 1 },
    { code: 'for each char in word:', indentation: 1 },
    { code: 'if char not in node.children: create node', indentation: 2 },
    { code: 'node = node.children[char]', indentation: 2 },
    { code: 'node.isEnd = true', indentation: 1 },
    { code: 'search(word):', indentation: 0 },
    { code: 'traverse each char; return node.isEnd', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(m)', average: 'O(m)', worst: 'O(m)' },
    space: 'O(alphabet * n)',
  },

  improvements: [
    { name: '압축 트라이', nameEn: 'Compressed Trie (Radix Tree)', description: '단일 자식 노드를 압축하여 메모리를 절약합니다. 라우팅 테이블에 사용.' },
    { name: '더블 어레이 트라이', nameEn: 'Double-Array Trie', description: '배열 기반으로 노드를 저장하여 캐시 효율과 속도를 개선합니다.' },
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
    const p = parsed as TrieInput;
    if (!p.operations || !Array.isArray(p.operations)) return '연산 배열이 필요합니다.';
    if (p.operations.length === 0) return '최소 1개의 연산이 필요합니다.';
    for (const op of p.operations) {
      const parts = op.split(' ');
      if (parts[0] === 'insert' && parts.length === 2 && parts[1].length > 0) continue;
      if (parts[0] === 'search' && parts.length === 2 && parts[1].length > 0) continue;
      return `잘못된 연산: "${op}". "insert <단어>" 또는 "search <단어>"를 사용해주세요.`;
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    nextId = 0;
    const data: TrieInput = JSON.parse(input);
    const steps: AlgorithmStep[] = [];
    const root = createTrieNode('');

    // Initial empty state
    const initState = buildGraphFromTrie(root);
    steps.push({
      visualization: { type: 'graph', ...initState },
      pointers: [],
      pseudocodeLine: 0,
      description: '빈 트라이에서 연산을 시작합니다.',
    });

    for (const op of data.operations) {
      const parts = op.split(' ');

      if (parts[0] === 'insert') {
        const word = parts[1];
        let current = root;

        // Show starting at root
        const rootHighlights = new Map<string, GraphNodeState['highlight']>();
        rootHighlights.set(root.id, 'current');
        steps.push({
          visualization: { type: 'graph', ...buildGraphFromTrie(root, rootHighlights) },
          pointers: [],
          pseudocodeLine: 1,
          description: `insert("${word}"): 루트에서 시작합니다.`,
        });

        for (let i = 0; i < word.length; i++) {
          const char = word[i];
          const isNew = !current.children.has(char);

          if (isNew) {
            current.children.set(char, createTrieNode(char));
          }

          const prevId = current.id;
          current = current.children.get(char)!;

          const highlights = new Map<string, GraphNodeState['highlight']>();
          highlights.set(prevId, 'visited');
          highlights.set(current.id, isNew ? 'active' : 'current');

          steps.push({
            visualization: { type: 'graph', ...buildGraphFromTrie(root, highlights) },
            pointers: [],
            pseudocodeLine: isNew ? 3 : 4,
            description: isNew
              ? `insert("${word}"): 문자 '${char}'에 대한 새 노드를 생성합니다. (${i + 1}/${word.length})`
              : `insert("${word}"): 문자 '${char}' 노드로 이동합니다. (${i + 1}/${word.length})`,
          });
        }

        current.isEnd = true;

        // Show the completed word
        const endHighlights = new Map<string, GraphNodeState['highlight']>();
        endHighlights.set(current.id, 'sorted');
        steps.push({
          visualization: { type: 'graph', ...buildGraphFromTrie(root, endHighlights) },
          pointers: [],
          pseudocodeLine: 5,
          description: `insert("${word}"): 단어 "${word}"의 삽입이 완료되었습니다. 끝 노드를 표시합니다.`,
        });

        // Reset
        steps.push({
          visualization: { type: 'graph', ...buildGraphFromTrie(root) },
          pointers: [],
          pseudocodeLine: 5,
          description: `"${word}" 삽입 완료.`,
        });
      } else if (parts[0] === 'search') {
        const word = parts[1];
        let current: TrieNode | null = root;
        let found = true;

        // Show starting at root
        const rootHighlights = new Map<string, GraphNodeState['highlight']>();
        rootHighlights.set(root.id, 'current');
        steps.push({
          visualization: { type: 'graph', ...buildGraphFromTrie(root, rootHighlights) },
          pointers: [],
          pseudocodeLine: 6,
          description: `search("${word}"): 루트에서 탐색을 시작합니다.`,
        });

        const visitedIds: string[] = [root.id];

        for (let i = 0; i < word.length; i++) {
          const char = word[i];

          if (!current!.children.has(char)) {
            // Character not found
            const failHighlights = new Map<string, GraphNodeState['highlight']>();
            for (const vid of visitedIds) {
              failHighlights.set(vid, 'visited');
            }
            failHighlights.set(current!.id, 'swapping');

            steps.push({
              visualization: { type: 'graph', ...buildGraphFromTrie(root, failHighlights) },
              pointers: [],
              pseudocodeLine: 7,
              description: `search("${word}"): 문자 '${char}'을(를) 찾을 수 없습니다. 탐색 실패!`,
            });
            found = false;
            break;
          }

          current = current!.children.get(char)!;
          visitedIds.push(current.id);

          const highlights = new Map<string, GraphNodeState['highlight']>();
          for (let j = 0; j < visitedIds.length - 1; j++) {
            highlights.set(visitedIds[j], 'visited');
          }
          highlights.set(current.id, 'current');

          steps.push({
            visualization: { type: 'graph', ...buildGraphFromTrie(root, highlights) },
            pointers: [],
            pseudocodeLine: 7,
            description: `search("${word}"): 문자 '${char}' 노드로 이동합니다. (${i + 1}/${word.length})`,
          });
        }

        if (found) {
          if (current!.isEnd) {
            // Word found
            const foundHighlights = new Map<string, GraphNodeState['highlight']>();
            for (const vid of visitedIds) {
              foundHighlights.set(vid, 'path');
            }
            foundHighlights.set(current!.id, 'found');

            steps.push({
              visualization: { type: 'graph', ...buildGraphFromTrie(root, foundHighlights) },
              pointers: [],
              pseudocodeLine: 7,
              description: `search("${word}"): 단어 "${word}"을(를) 찾았습니다!`,
            });
          } else {
            // Prefix exists but not a complete word
            const prefixHighlights = new Map<string, GraphNodeState['highlight']>();
            for (const vid of visitedIds) {
              prefixHighlights.set(vid, 'visited');
            }
            prefixHighlights.set(current!.id, 'swapping');

            steps.push({
              visualization: { type: 'graph', ...buildGraphFromTrie(root, prefixHighlights) },
              pointers: [],
              pseudocodeLine: 7,
              description: `search("${word}"): 접두사는 존재하지만 완전한 단어가 아닙니다. 탐색 실패!`,
            });
          }
        }
      }
    }

    // Final state
    steps.push({
      visualization: { type: 'graph', ...buildGraphFromTrie(root) },
      pointers: [],
      pseudocodeLine: 0,
      description: '모든 연산이 완료되었습니다.',
    });

    return steps;
  },
};
