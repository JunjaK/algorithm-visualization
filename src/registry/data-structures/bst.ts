import type { AlgorithmDefinition, AlgorithmStep, GraphNodeState, GraphEdgeState } from '@/types/algorithm';

interface BSTInput {
  operations: string[];
}

const DEFAULT_INPUT: BSTInput = {
  operations: [
    'insert 5',
    'insert 3',
    'insert 7',
    'insert 1',
    'insert 4',
    'search 4',
    'insert 6',
    'delete 3',
  ],
};

interface BSTNode {
  value: number;
  left: BSTNode | null;
  right: BSTNode | null;
}

const GRAPH_WIDTH = 600;

function buildGraphFromBST(
  root: BSTNode | null,
  highlights?: Map<number, GraphNodeState['highlight']>,
): { nodes: GraphNodeState[]; edges: GraphEdgeState[] } {
  const nodes: GraphNodeState[] = [];
  const edges: GraphEdgeState[] = [];
  if (!root) return { nodes, edges };

  // Assign positions using in-order traversal for x, and depth for y
  // First, count nodes at each depth and assign horizontal positions via BFS with layout info
  interface LayoutNode {
    node: BSTNode;
    depth: number;
    xMin: number;
    xMax: number;
  }

  const queue: LayoutNode[] = [{ node: root, depth: 0, xMin: 0, xMax: GRAPH_WIDTH }];

  while (queue.length > 0) {
    const { node, depth, xMin, xMax } = queue.shift()!;
    const x = (xMin + xMax) / 2;
    const y = depth * 80 + 50;

    nodes.push({
      id: `bst-${node.value}`,
      label: String(node.value),
      x,
      y,
      highlight: highlights?.get(node.value) ?? 'default',
    });

    if (node.left) {
      const edgeHighlight =
        (highlights?.has(node.value) && highlights?.has(node.left.value))
          ? 'comparing' as const
          : 'default' as const;
      edges.push({
        from: `bst-${node.value}`,
        to: `bst-${node.left.value}`,
        highlight: edgeHighlight,
      });
      queue.push({ node: node.left, depth: depth + 1, xMin, xMax: x });
    }

    if (node.right) {
      const edgeHighlight =
        (highlights?.has(node.value) && highlights?.has(node.right.value))
          ? 'comparing' as const
          : 'default' as const;
      edges.push({
        from: `bst-${node.value}`,
        to: `bst-${node.right.value}`,
        highlight: edgeHighlight,
      });
      queue.push({ node: node.right, depth: depth + 1, xMin: x, xMax });
    }
  }

  return { nodes, edges };
}

function insertBST(root: BSTNode | null, value: number): BSTNode {
  if (!root) return { value, left: null, right: null };
  if (value < root.value) {
    root.left = insertBST(root.left, value);
  } else if (value > root.value) {
    root.right = insertBST(root.right, value);
  }
  return root;
}

function findMin(node: BSTNode): BSTNode {
  let current = node;
  while (current.left) {
    current = current.left;
  }
  return current;
}

function deleteBST(root: BSTNode | null, value: number): BSTNode | null {
  if (!root) return null;
  if (value < root.value) {
    root.left = deleteBST(root.left, value);
  } else if (value > root.value) {
    root.right = deleteBST(root.right, value);
  } else {
    // Found the node to delete
    if (!root.left) return root.right;
    if (!root.right) return root.left;
    // Node has two children: replace with in-order successor
    const successor = findMin(root.right);
    root.value = successor.value;
    root.right = deleteBST(root.right, successor.value);
  }
  return root;
}

function getTraversalPath(root: BSTNode | null, value: number): number[] {
  const path: number[] = [];
  let current = root;
  while (current) {
    path.push(current.value);
    if (value === current.value) break;
    if (value < current.value) {
      current = current.left;
    } else {
      current = current.right;
    }
  }
  return path;
}

export const bst: AlgorithmDefinition = {
  id: 'bst',
  categoryId: 'tree-ds',
  name: '이진 탐색 트리',
  nameEn: 'Binary Search Tree',
  description:
    '왼쪽 자식은 부모보다 작고, 오른쪽 자식은 부모보다 큰 이진 트리입니다. 삽입, 탐색, 삭제 연산을 시각화합니다.',

  pseudocode: [
    { code: 'insert(node, value):', indentation: 0 },
    { code: 'if node == null: return new Node(value)', indentation: 1 },
    { code: 'if value < node.value: node.left = insert(node.left, value)', indentation: 1 },
    { code: 'if value > node.value: node.right = insert(node.right, value)', indentation: 1 },
    { code: 'search(node, value):', indentation: 0 },
    { code: 'if node == null: return NOT_FOUND', indentation: 1 },
    { code: 'if value == node.value: return FOUND', indentation: 1 },
    { code: 'recurse left if value < node.value, else right', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(log n)', average: 'O(log n)', worst: 'O(n)' },
    space: 'O(n)',
  },

  improvements: [
    { name: 'AVL 트리', nameEn: 'AVL Tree', description: '회전으로 균형을 유지하여 모든 연산 O(log n) 보장. 탐색이 잦을 때 유리합니다.' },
    { name: '레드-블랙 트리', nameEn: 'Red-Black Tree', description: 'Java TreeMap, C++ map의 기반. AVL보다 삽입/삭제가 빠릅니다.' },
    { name: 'B-트리', nameEn: 'B-Tree', description: '데이터베이스 인덱스의 표준. 디스크 I/O를 최소화하는 다진 탐색 트리.', complexity: { time: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)' } } },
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
    const p = parsed as BSTInput;
    if (!p.operations || !Array.isArray(p.operations)) return '연산 배열이 필요합니다.';
    if (p.operations.length === 0) return '최소 1개의 연산이 필요합니다.';
    for (const op of p.operations) {
      const parts = op.split(' ');
      if (parts[0] === 'insert' && parts.length === 2 && !isNaN(Number(parts[1]))) continue;
      if (parts[0] === 'search' && parts.length === 2 && !isNaN(Number(parts[1]))) continue;
      if (parts[0] === 'delete' && parts.length === 2 && !isNaN(Number(parts[1]))) continue;
      return `잘못된 연산: "${op}". "insert <값>", "search <값>", "delete <값>"을 사용해주세요.`;
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: BSTInput = JSON.parse(input);
    const steps: AlgorithmStep[] = [];
    let root: BSTNode | null = null;

    // Initial empty state
    steps.push({
      visualization: { type: 'graph', nodes: [], edges: [] },
      pointers: [],
      pseudocodeLine: 0,
      description: '빈 이진 탐색 트리에서 연산을 시작합니다.',
    });

    for (const op of data.operations) {
      const parts = op.split(' ');

      if (parts[0] === 'insert') {
        const value = Number(parts[1]);

        // Show traversal path before insertion
        if (root) {
          const path = getTraversalPath(root, value);
          for (let i = 0; i < path.length; i++) {
            const highlights = new Map<number, GraphNodeState['highlight']>();
            // Highlight visited nodes along the path
            for (let j = 0; j <= i; j++) {
              highlights.set(path[j], j === i ? 'current' : 'visited');
            }
            const graphState = buildGraphFromBST(root, highlights);
            steps.push({
              visualization: { type: 'graph', ...graphState },
              pointers: [],
              pseudocodeLine: path[i] > value ? 2 : 3,
              description: `insert(${value}): 노드 ${path[i]}에서 ${value < path[i] ? '왼쪽' : '오른쪽'}으로 이동합니다.`,
            });
          }
        }

        root = insertBST(root, value);

        // Show the result with the new node highlighted
        const insertHighlights = new Map<number, GraphNodeState['highlight']>();
        insertHighlights.set(value, 'sorted');
        const insertState = buildGraphFromBST(root, insertHighlights);
        steps.push({
          visualization: { type: 'graph', ...insertState },
          pointers: [],
          pseudocodeLine: 1,
          description: `insert(${value}): 값 ${value}이(가) 트리에 삽입되었습니다.`,
        });

        // Reset highlights
        steps.push({
          visualization: { type: 'graph', ...buildGraphFromBST(root) },
          pointers: [],
          pseudocodeLine: 1,
          description: `삽입 완료.`,
        });
      } else if (parts[0] === 'search') {
        const value = Number(parts[1]);
        const path = getTraversalPath(root, value);
        const found = path.length > 0 && path[path.length - 1] === value;

        // Show each step of the search
        for (let i = 0; i < path.length; i++) {
          const highlights = new Map<number, GraphNodeState['highlight']>();
          for (let j = 0; j < i; j++) {
            highlights.set(path[j], 'visited');
          }
          highlights.set(path[i], 'current');

          const graphState = buildGraphFromBST(root, highlights);
          const isMatch = path[i] === value;
          steps.push({
            visualization: { type: 'graph', ...graphState },
            pointers: [],
            pseudocodeLine: isMatch ? 6 : 7,
            description: isMatch
              ? `search(${value}): 노드 ${path[i]}에서 값을 찾았습니다!`
              : `search(${value}): 노드 ${path[i]}을(를) 확인 중... ${value < path[i] ? '왼쪽' : '오른쪽'}으로 이동합니다.`,
          });
        }

        if (found) {
          const foundHighlights = new Map<number, GraphNodeState['highlight']>();
          for (const v of path) {
            foundHighlights.set(v, v === value ? 'found' : 'path');
          }
          const foundState = buildGraphFromBST(root, foundHighlights);
          steps.push({
            visualization: { type: 'graph', ...foundState },
            pointers: [],
            pseudocodeLine: 6,
            description: `search(${value}): 값 ${value}을(를) 찾았습니다!`,
          });
        } else {
          const notFoundHighlights = new Map<number, GraphNodeState['highlight']>();
          for (const v of path) {
            notFoundHighlights.set(v, 'visited');
          }
          const notFoundState = buildGraphFromBST(root, notFoundHighlights);
          steps.push({
            visualization: { type: 'graph', ...notFoundState },
            pointers: [],
            pseudocodeLine: 5,
            description: `search(${value}): 값 ${value}을(를) 찾을 수 없습니다.`,
          });
        }
      } else if (parts[0] === 'delete') {
        const value = Number(parts[1]);

        // Show traversal to find the node
        const path = getTraversalPath(root, value);
        const found = path.length > 0 && path[path.length - 1] === value;

        for (let i = 0; i < path.length; i++) {
          const highlights = new Map<number, GraphNodeState['highlight']>();
          for (let j = 0; j < i; j++) {
            highlights.set(path[j], 'visited');
          }
          highlights.set(path[i], path[i] === value ? 'swapping' : 'current');
          const graphState = buildGraphFromBST(root, highlights);
          steps.push({
            visualization: { type: 'graph', ...graphState },
            pointers: [],
            pseudocodeLine: path[i] === value ? 6 : 7,
            description: path[i] === value
              ? `delete(${value}): 삭제할 노드 ${value}을(를) 찾았습니다.`
              : `delete(${value}): 노드 ${path[i]}을(를) 확인 중...`,
          });
        }

        if (!found) {
          steps.push({
            visualization: { type: 'graph', ...buildGraphFromBST(root) },
            pointers: [],
            pseudocodeLine: 5,
            description: `delete(${value}): 값 ${value}을(를) 찾을 수 없습니다.`,
          });
          continue;
        }

        root = deleteBST(root, value);

        steps.push({
          visualization: { type: 'graph', ...buildGraphFromBST(root) },
          pointers: [],
          pseudocodeLine: 1,
          description: `delete(${value}): 값 ${value}이(가) 트리에서 삭제되었습니다.`,
        });
      }
    }

    // Final state
    steps.push({
      visualization: { type: 'graph', ...buildGraphFromBST(root) },
      pointers: [],
      pseudocodeLine: 0,
      description: '모든 연산이 완료되었습니다.',
    });

    return steps;
  },
};
