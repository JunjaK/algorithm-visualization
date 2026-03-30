import type { AlgorithmDefinition, AlgorithmStep, GraphNodeState, GraphEdgeState } from '@/types/algorithm';

interface UnionFindInput {
  n: number;
  operations: string[];
}

const DEFAULT_INPUT: UnionFindInput = {
  n: 7,
  operations: ['union 0 1', 'union 2 3', 'union 4 5', 'union 1 3', 'find 0', 'union 5 3', 'find 4'],
};

function generateNodePositions(n: number): { id: string; label: string; x: number; y: number }[] {
  const nodes: { id: string; label: string; x: number; y: number }[] = [];
  const cols = Math.ceil(Math.sqrt(n));
  const spacingX = 100;
  const spacingY = 120;
  const offsetX = 80;
  const offsetY = 50;
  for (let i = 0; i < n; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    nodes.push({
      id: String(i),
      label: String(i),
      x: offsetX + col * spacingX,
      y: offsetY + row * spacingY,
    });
  }
  return nodes;
}

function makeNodes(
  inputNodes: { id: string; label: string; x: number; y: number }[],
  highlights: Map<string, GraphNodeState['highlight']>,
): GraphNodeState[] {
  return inputNodes.map((n) => ({
    ...n,
    highlight: highlights.get(n.id) ?? 'default',
  }));
}

function makeEdgesFromParent(
  parent: number[],
  highlights: Map<string, GraphEdgeState['highlight']>,
): GraphEdgeState[] {
  const edges: GraphEdgeState[] = [];
  for (let i = 0; i < parent.length; i++) {
    if (parent[i] !== i) {
      const key = `${i}-${parent[i]}`;
      edges.push({
        from: String(i),
        to: String(parent[i]),
        highlight: highlights.get(key) ?? 'default',
      });
    }
  }
  return edges;
}

export const unionFind: AlgorithmDefinition = {
  id: 'union-find',
  categoryId: 'graph',
  name: '유니온 파인드',
  nameEn: 'Union-Find / Disjoint Set',
  description: '서로소 집합을 효율적으로 관리하는 자료구조입니다. 경로 압축과 랭크 기반 합치기를 통해 거의 O(1) 시간에 합치기와 찾기 연산을 수행합니다.',

  pseudocode: [
    { code: 'function find(x):', indentation: 0 },
    { code: 'if parent[x] != x:', indentation: 1 },
    { code: 'parent[x] = find(parent[x])  // 경로 압축', indentation: 2 },
    { code: 'return parent[x]', indentation: 1 },
    { code: 'function union(a, b):', indentation: 0 },
    { code: 'ra = find(a), rb = find(b)', indentation: 1 },
    { code: 'if rank[ra] < rank[rb]: swap(ra, rb)', indentation: 1 },
    { code: 'parent[rb] = ra; update rank', indentation: 1 },
  ],

  complexity: {
    time: { best: 'O(α(n))', average: 'O(α(n))', worst: 'O(α(n))' },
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
    const p = parsed as UnionFindInput;
    if (typeof p.n !== 'number' || p.n < 2) return '최소 2개의 원소가 필요합니다.';
    if (p.n > 20) return '최대 20개의 원소까지 지원합니다.';
    if (!Array.isArray(p.operations)) return '연산 배열이 필요합니다.';
    for (const op of p.operations) {
      const parts = op.split(' ');
      if (parts[0] !== 'union' && parts[0] !== 'find') return `알 수 없는 연산: ${parts[0]}. "union" 또는 "find"를 사용하세요.`;
      if (parts[0] === 'union' && parts.length !== 3) return `union 연산은 두 개의 인자가 필요합니다: "${op}"`;
      if (parts[0] === 'find' && parts.length !== 2) return `find 연산은 하나의 인자가 필요합니다: "${op}"`;
      const nums = parts.slice(1).map(Number);
      if (nums.some((v) => isNaN(v) || v < 0 || v >= p.n)) return `유효하지 않은 원소 번호가 있습니다: "${op}"`;
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: UnionFindInput = JSON.parse(input);
    const n = data.n;
    const steps: AlgorithmStep[] = [];

    const parent: number[] = Array.from({ length: n }, (_, i) => i);
    const rank: number[] = new Array(n).fill(0);
    const nodes = generateNodePositions(n);

    const nodeHighlights = new Map<string, GraphNodeState['highlight']>();
    const edgeHighlights = new Map<string, GraphEdgeState['highlight']>();

    const parentTable = (): Record<string, number> => {
      const table: Record<string, number> = {};
      for (let i = 0; i < n; i++) table[String(i)] = parent[i];
      return table;
    };

    const rankTable = (): Record<string, number> => {
      const table: Record<string, number> = {};
      for (let i = 0; i < n; i++) table[String(i)] = rank[i];
      return table;
    };

    // Highlight root nodes
    function highlightRoots(): void {
      nodeHighlights.clear();
      for (let i = 0; i < n; i++) {
        if (parent[i] === i) {
          nodeHighlights.set(String(i), 'pivot');
        }
      }
    }

    // Find with path compression (iterative for step tracking)
    function find(x: number): number {
      let root = x;
      while (parent[root] !== root) {
        root = parent[root];
      }
      // Path compression
      while (parent[x] !== root) {
        const next = parent[x];
        parent[x] = root;
        x = next;
      }
      return root;
    }

    highlightRoots();

    // Initial state
    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(nodes, nodeHighlights),
        edges: makeEdgesFromParent(parent, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 0,
      description: `유니온 파인드를 초기화합니다. ${n}개의 원소가 각각 독립된 집합입니다.`,
      auxiliaryData: { parent: parentTable(), rank: rankTable() },
    });

    for (const op of data.operations) {
      const parts = op.split(' ');

      if (parts[0] === 'find') {
        const x = Number(parts[1]);

        nodeHighlights.clear();
        edgeHighlights.clear();
        nodeHighlights.set(String(x), 'current');

        // Trace the path to root
        const path: number[] = [x];
        let cur = x;
        while (parent[cur] !== cur) {
          cur = parent[cur];
          path.push(cur);
        }
        const root = cur;

        for (const p of path) {
          nodeHighlights.set(String(p), 'active');
        }
        nodeHighlights.set(String(root), 'found');

        steps.push({
          visualization: {
            type: 'graph',
            nodes: makeNodes(nodes, nodeHighlights),
            edges: makeEdgesFromParent(parent, edgeHighlights),
          },
          pointers: [],
          pseudocodeLine: 0,
          description: `find(${x}): 경로 [${path.join(' → ')}], 루트는 ${root}입니다.`,
          auxiliaryData: { parent: parentTable(), rank: rankTable(), operation: op },
        });

        // Apply path compression
        find(x);

        highlightRoots();
        nodeHighlights.set(String(x), 'current');
        nodeHighlights.set(String(root), 'found');

        steps.push({
          visualization: {
            type: 'graph',
            nodes: makeNodes(nodes, nodeHighlights),
            edges: makeEdgesFromParent(parent, edgeHighlights),
          },
          pointers: [],
          pseudocodeLine: 2,
          description: `경로 압축 완료: 경로의 모든 노드가 루트 ${root}를 직접 가리킵니다.`,
          auxiliaryData: { parent: parentTable(), rank: rankTable(), operation: op },
        });
      } else if (parts[0] === 'union') {
        const a = Number(parts[1]);
        const b = Number(parts[2]);

        nodeHighlights.clear();
        edgeHighlights.clear();
        nodeHighlights.set(String(a), 'current');
        nodeHighlights.set(String(b), 'current');

        steps.push({
          visualization: {
            type: 'graph',
            nodes: makeNodes(nodes, nodeHighlights),
            edges: makeEdgesFromParent(parent, edgeHighlights),
          },
          pointers: [],
          pseudocodeLine: 4,
          description: `union(${a}, ${b})을 수행합니다.`,
          auxiliaryData: { parent: parentTable(), rank: rankTable(), operation: op },
        });

        const ra = find(a);
        const rb = find(b);

        nodeHighlights.set(String(ra), 'pivot');
        nodeHighlights.set(String(rb), 'pivot');

        steps.push({
          visualization: {
            type: 'graph',
            nodes: makeNodes(nodes, nodeHighlights),
            edges: makeEdgesFromParent(parent, edgeHighlights),
          },
          pointers: [],
          pseudocodeLine: 5,
          description: `find(${a}) = ${ra}, find(${b}) = ${rb}`,
          auxiliaryData: { parent: parentTable(), rank: rankTable(), operation: op },
        });

        if (ra === rb) {
          highlightRoots();
          steps.push({
            visualization: {
              type: 'graph',
              nodes: makeNodes(nodes, nodeHighlights),
              edges: makeEdgesFromParent(parent, edgeHighlights),
            },
            pointers: [],
            pseudocodeLine: 5,
            description: `${a}와 ${b}는 이미 같은 집합에 속해 있습니다. (루트: ${ra})`,
            auxiliaryData: { parent: parentTable(), rank: rankTable(), operation: op },
          });
        } else {
          // Union by rank
          let newRoot: number;
          let child: number;
          if (rank[ra] < rank[rb]) {
            parent[ra] = rb;
            newRoot = rb;
            child = ra;
          } else if (rank[ra] > rank[rb]) {
            parent[rb] = ra;
            newRoot = ra;
            child = rb;
          } else {
            parent[rb] = ra;
            rank[ra]++;
            newRoot = ra;
            child = rb;
          }

          edgeHighlights.set(`${child}-${newRoot}`, 'active');
          highlightRoots();
          nodeHighlights.set(String(newRoot), 'found');
          nodeHighlights.set(String(child), 'queued');

          steps.push({
            visualization: {
              type: 'graph',
              nodes: makeNodes(nodes, nodeHighlights),
              edges: makeEdgesFromParent(parent, edgeHighlights),
            },
            pointers: [],
            pseudocodeLine: 7,
            description: `노드 ${child}의 루트를 ${newRoot}로 설정합니다. (랭크 기반 합치기)`,
            auxiliaryData: { parent: parentTable(), rank: rankTable(), operation: op },
          });
        }
      }

      // Reset highlights between operations
      highlightRoots();
      edgeHighlights.clear();
    }

    // Final state
    highlightRoots();

    // Compute sets
    const sets = new Map<number, number[]>();
    for (let i = 0; i < n; i++) {
      const root = find(i);
      if (!sets.has(root)) sets.set(root, []);
      sets.get(root)!.push(i);
    }

    const setStrs = Array.from(sets.values())
      .map((s) => `{${s.join(', ')}}`)
      .join(', ');

    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(nodes, nodeHighlights),
        edges: makeEdgesFromParent(parent, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 0,
      description: `모든 연산 완료! 최종 집합: ${setStrs}`,
      auxiliaryData: { parent: parentTable(), rank: rankTable() },
    });

    return steps;
  },
};
