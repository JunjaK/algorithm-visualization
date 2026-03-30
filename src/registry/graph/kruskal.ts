import type { AlgorithmDefinition, AlgorithmStep, GraphNodeState, GraphEdgeState } from '@/types/algorithm';

interface KruskalInput {
  nodes: { id: string; label: string; x: number; y: number }[];
  edges: { from: string; to: string; weight?: number }[];
}

const DEFAULT_INPUT: KruskalInput = {
  nodes: [
    { id: '0', label: '0', x: 300, y: 50 },
    { id: '1', label: '1', x: 150, y: 200 },
    { id: '2', label: '2', x: 450, y: 200 },
    { id: '3', label: '3', x: 100, y: 350 },
    { id: '4', label: '4', x: 300, y: 350 },
    { id: '5', label: '5', x: 500, y: 350 },
  ],
  edges: [
    { from: '0', to: '1', weight: 4 },
    { from: '0', to: '2', weight: 2 },
    { from: '1', to: '2', weight: 1 },
    { from: '1', to: '3', weight: 5 },
    { from: '2', to: '4', weight: 8 },
    { from: '2', to: '5', weight: 10 },
    { from: '3', to: '4', weight: 2 },
    { from: '4', to: '5', weight: 6 },
  ],
};

function makeNodes(inputNodes: KruskalInput['nodes'], highlights: Map<string, GraphNodeState['highlight']>): GraphNodeState[] {
  return inputNodes.map((n) => ({
    ...n,
    highlight: highlights.get(n.id) ?? 'default',
  }));
}

function makeEdges(inputEdges: KruskalInput['edges'], highlights: Map<string, GraphEdgeState['highlight']>): GraphEdgeState[] {
  return inputEdges.map((e) => ({
    ...e,
    highlight: highlights.get(`${e.from}-${e.to}`) ?? highlights.get(`${e.to}-${e.from}`) ?? 'default',
  }));
}

export const kruskal: AlgorithmDefinition = {
  id: 'kruskal',
  categoryId: 'graph',
  name: '크루스칼 알고리즘',
  nameEn: "Kruskal's MST",
  description: '간선을 가중치 순으로 정렬한 뒤, 사이클을 만들지 않는 간선을 하나씩 추가하여 최소 신장 트리를 구하는 알고리즘입니다. 유니온 파인드를 사용합니다.',

  pseudocode: [
    { code: '간선들을 가중치 기준으로 정렬', indentation: 0 },
    { code: 'MST = [], 유니온파인드 초기화', indentation: 0 },
    { code: 'for edge(u, v, w) in sorted edges:', indentation: 0 },
    { code: 'if find(u) != find(v):', indentation: 1 },
    { code: 'MST.add(edge)', indentation: 2 },
    { code: 'union(u, v)', indentation: 2 },
    { code: 'return MST', indentation: 0 },
  ],

  complexity: {
    time: { best: 'O(E log E)', average: 'O(E log E)', worst: 'O(E log E)' },
    space: 'O(V)',
  },

  inputFormat: {
    type: 'graph',
    language: 'json',
    placeholder: JSON.stringify(DEFAULT_INPUT, null, 2),
  },

  defaultInput: JSON.stringify(DEFAULT_INPUT, null, 2),

  parseInput(raw: string): unknown {
    return JSON.parse(raw);
  },

  validateInput(parsed: unknown): string | null {
    const p = parsed as KruskalInput;
    if (!p.nodes || !Array.isArray(p.nodes)) return '노드 배열이 필요합니다.';
    if (!p.edges || !Array.isArray(p.edges)) return '간선 배열이 필요합니다.';
    if (p.nodes.length < 2) return '최소 2개의 노드가 필요합니다.';
    if (p.edges.length < 1) return '최소 1개의 간선이 필요합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: KruskalInput = JSON.parse(input);
    const steps: AlgorithmStep[] = [];

    const nodeHighlights = new Map<string, GraphNodeState['highlight']>();
    const edgeHighlights = new Map<string, GraphEdgeState['highlight']>();

    // Union-Find
    const parent = new Map<string, string>();
    const rankMap = new Map<string, number>();
    for (const n of data.nodes) {
      parent.set(n.id, n.id);
      rankMap.set(n.id, 0);
    }

    function find(x: string): string {
      let root = x;
      while (parent.get(root) !== root) {
        root = parent.get(root)!;
      }
      // Path compression
      let cur = x;
      while (cur !== root) {
        const next = parent.get(cur)!;
        parent.set(cur, root);
        cur = next;
      }
      return root;
    }

    function union(a: string, b: string): boolean {
      const ra = find(a);
      const rb = find(b);
      if (ra === rb) return false;
      const rankA = rankMap.get(ra)!;
      const rankB = rankMap.get(rb)!;
      if (rankA < rankB) {
        parent.set(ra, rb);
      } else if (rankA > rankB) {
        parent.set(rb, ra);
      } else {
        parent.set(rb, ra);
        rankMap.set(ra, rankA + 1);
      }
      return true;
    }

    // Sort edges by weight
    const sortedEdges = [...data.edges].sort((a, b) => (a.weight ?? 0) - (b.weight ?? 0));

    // Initial state
    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 0,
      description: `크루스칼 알고리즘을 시작합니다. 간선을 가중치 순으로 정렬합니다: [${sortedEdges.map((e) => `(${e.from}-${e.to}:${e.weight})`).join(', ')}]`,
      auxiliaryData: { mstEdges: [], totalWeight: 0 },
    });

    let totalWeight = 0;
    let mstEdgeCount = 0;
    const mstEdgeList: string[] = [];

    for (const edge of sortedEdges) {
      const w = edge.weight ?? 0;
      const edgeKey = `${edge.from}-${edge.to}`;

      // Highlight edge being considered
      edgeHighlights.set(edgeKey, 'comparing');
      nodeHighlights.set(edge.from, 'current');
      nodeHighlights.set(edge.to, 'current');

      steps.push({
        visualization: {
          type: 'graph',
          nodes: makeNodes(data.nodes, nodeHighlights),
          edges: makeEdges(data.edges, edgeHighlights),
        },
        pointers: [],
        pseudocodeLine: 2,
        description: `간선 (${edge.from}-${edge.to}, 가중치: ${w})를 검사합니다.`,
        auxiliaryData: { mstEdges: [...mstEdgeList], totalWeight },
      });

      const rootFrom = find(edge.from);
      const rootTo = find(edge.to);

      if (rootFrom !== rootTo) {
        // Accept edge
        union(edge.from, edge.to);
        totalWeight += w;
        mstEdgeCount++;
        mstEdgeList.push(`${edge.from}-${edge.to}(${w})`);

        edgeHighlights.set(edgeKey, 'sorted');
        nodeHighlights.set(edge.from, 'visited');
        nodeHighlights.set(edge.to, 'visited');

        steps.push({
          visualization: {
            type: 'graph',
            nodes: makeNodes(data.nodes, nodeHighlights),
            edges: makeEdges(data.edges, edgeHighlights),
          },
          pointers: [],
          pseudocodeLine: 4,
          description: `간선 (${edge.from}-${edge.to}, 가중치: ${w})를 MST에 추가합니다. (사이클 없음)`,
          auxiliaryData: { mstEdges: [...mstEdgeList], totalWeight },
        });
      } else {
        // Reject edge - would form cycle
        edgeHighlights.set(edgeKey, 'swapping');

        steps.push({
          visualization: {
            type: 'graph',
            nodes: makeNodes(data.nodes, nodeHighlights),
            edges: makeEdges(data.edges, edgeHighlights),
          },
          pointers: [],
          pseudocodeLine: 3,
          description: `간선 (${edge.from}-${edge.to}, 가중치: ${w})는 사이클을 만들므로 건너뜁니다.`,
          auxiliaryData: { mstEdges: [...mstEdgeList], totalWeight },
        });

        // Reset rejected edge highlight
        edgeHighlights.set(edgeKey, 'default');
      }

      // Reset node highlights for non-MST display
      nodeHighlights.delete(edge.from);
      nodeHighlights.delete(edge.to);

      // Re-highlight MST-connected nodes
      for (const e of mstEdgeList) {
        const match = e.match(/^(\d+)-(\d+)/);
        if (match) {
          nodeHighlights.set(match[1], 'visited');
          nodeHighlights.set(match[2], 'visited');
        }
      }

      // Early termination if MST complete
      if (mstEdgeCount === data.nodes.length - 1) break;
    }

    // Final state
    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 6,
      description: `크루스칼 알고리즘 완료! MST 총 가중치: ${totalWeight}, 간선 수: ${mstEdgeCount}`,
      auxiliaryData: { mstEdges: [...mstEdgeList], totalWeight },
    });

    return steps;
  },
};
