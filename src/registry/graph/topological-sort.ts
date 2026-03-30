import type { AlgorithmDefinition, AlgorithmStep, GraphNodeState, GraphEdgeState } from '@/types/algorithm';

interface TopologicalSortInput {
  nodes: { id: string; label: string; x: number; y: number }[];
  edges: { from: string; to: string; weight?: number }[];
}

const DEFAULT_INPUT: TopologicalSortInput = {
  nodes: [
    { id: '0', label: '0', x: 100, y: 50 },
    { id: '1', label: '1', x: 300, y: 50 },
    { id: '2', label: '2', x: 500, y: 50 },
    { id: '3', label: '3', x: 200, y: 200 },
    { id: '4', label: '4', x: 400, y: 200 },
    { id: '5', label: '5', x: 300, y: 350 },
  ],
  edges: [
    { from: '0', to: '3' },
    { from: '1', to: '3' },
    { from: '1', to: '4' },
    { from: '2', to: '4' },
    { from: '3', to: '5' },
    { from: '4', to: '5' },
  ],
};

function makeNodes(inputNodes: TopologicalSortInput['nodes'], highlights: Map<string, GraphNodeState['highlight']>): GraphNodeState[] {
  return inputNodes.map((n) => ({
    ...n,
    highlight: highlights.get(n.id) ?? 'default',
  }));
}

function makeEdges(inputEdges: TopologicalSortInput['edges'], highlights: Map<string, GraphEdgeState['highlight']>): GraphEdgeState[] {
  return inputEdges.map((e) => ({
    ...e,
    highlight: highlights.get(`${e.from}-${e.to}`) ?? 'default',
  }));
}

export const topologicalSort: AlgorithmDefinition = {
  id: 'topological-sort',
  categoryId: 'graph',
  name: '위상 정렬',
  nameEn: 'Topological Sort',
  description: '방향 비순환 그래프(DAG)에서 모든 간선의 방향을 거스르지 않도록 노드를 순서대로 나열하는 알고리즘입니다. Kahn의 BFS 기반 방식을 사용합니다.',

  pseudocode: [
    { code: 'inDegree[v] 계산 (모든 v에 대해)', indentation: 0 },
    { code: 'queue = [inDegree가 0인 노드들]', indentation: 0 },
    { code: 'while queue is not empty:', indentation: 0 },
    { code: 'u = queue.dequeue()', indentation: 1 },
    { code: 'result.append(u)', indentation: 1 },
    { code: 'for v in adj[u]:', indentation: 1 },
    { code: 'inDegree[v]--; if 0: queue.enqueue(v)', indentation: 2 },
  ],

  complexity: {
    time: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)' },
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
    const p = parsed as TopologicalSortInput;
    if (!p.nodes || !Array.isArray(p.nodes)) return '노드 배열이 필요합니다.';
    if (!p.edges || !Array.isArray(p.edges)) return '간선 배열이 필요합니다.';
    if (p.nodes.length < 2) return '최소 2개의 노드가 필요합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: TopologicalSortInput = JSON.parse(input);
    const steps: AlgorithmStep[] = [];

    const nodeHighlights = new Map<string, GraphNodeState['highlight']>();
    const edgeHighlights = new Map<string, GraphEdgeState['highlight']>();

    // Build adjacency list (directed)
    const adj = new Map<string, string[]>();
    const inDegree = new Map<string, number>();

    for (const n of data.nodes) {
      adj.set(n.id, []);
      inDegree.set(n.id, 0);
    }

    for (const e of data.edges) {
      adj.get(e.from)!.push(e.to);
      inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
    }

    const inDegreeTable = (): Record<string, number> => {
      const table: Record<string, number> = {};
      for (const n of data.nodes) {
        table[n.id] = inDegree.get(n.id) ?? 0;
      }
      return table;
    };

    // Initial state
    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 0,
      description: '위상 정렬을 시작합니다. 각 노드의 진입 차수를 계산합니다.',
      auxiliaryData: { inDegree: inDegreeTable(), result: [], queue: [] },
    });

    // Find all nodes with in-degree 0
    const queue: string[] = [];
    for (const n of data.nodes) {
      if (inDegree.get(n.id) === 0) {
        queue.push(n.id);
        nodeHighlights.set(n.id, 'queued');
      }
    }

    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 1,
      description: `진입 차수가 0인 노드 [${queue.join(', ')}]를 큐에 넣습니다.`,
      auxiliaryData: { inDegree: inDegreeTable(), result: [], queue: [...queue] },
    });

    const result: string[] = [];

    while (queue.length > 0) {
      const u = queue.shift()!;
      nodeHighlights.set(u, 'current');

      const nodeIdx = data.nodes.findIndex((n) => n.id === u);

      steps.push({
        visualization: {
          type: 'graph',
          nodes: makeNodes(data.nodes, nodeHighlights),
          edges: makeEdges(data.edges, edgeHighlights),
        },
        pointers: nodeIdx >= 0 ? [{ name: 'u', index: nodeIdx, color: '#60a5fa' }] : [],
        pseudocodeLine: 3,
        description: `큐에서 노드 ${u}를 꺼냅니다.`,
        auxiliaryData: { inDegree: inDegreeTable(), result: [...result], queue: [...queue] },
      });

      result.push(u);

      steps.push({
        visualization: {
          type: 'graph',
          nodes: makeNodes(data.nodes, nodeHighlights),
          edges: makeEdges(data.edges, edgeHighlights),
        },
        pointers: nodeIdx >= 0 ? [{ name: 'u', index: nodeIdx, color: '#60a5fa' }] : [],
        pseudocodeLine: 4,
        description: `노드 ${u}를 결과에 추가합니다. 현재 결과: [${result.join(', ')}]`,
        auxiliaryData: { inDegree: inDegreeTable(), result: [...result], queue: [...queue] },
      });

      const neighbors = adj.get(u) ?? [];
      for (const v of neighbors) {
        edgeHighlights.set(`${u}-${v}`, 'active');
        const newDeg = (inDegree.get(v) ?? 1) - 1;
        inDegree.set(v, newDeg);

        if (newDeg === 0) {
          queue.push(v);
          nodeHighlights.set(v, 'queued');

          steps.push({
            visualization: {
              type: 'graph',
              nodes: makeNodes(data.nodes, nodeHighlights),
              edges: makeEdges(data.edges, edgeHighlights),
            },
            pointers: nodeIdx >= 0 ? [{ name: 'u', index: nodeIdx, color: '#60a5fa' }] : [],
            pseudocodeLine: 6,
            description: `노드 ${v}의 진입 차수가 0이 되어 큐에 추가합니다.`,
            auxiliaryData: { inDegree: inDegreeTable(), result: [...result], queue: [...queue] },
          });
        } else {
          steps.push({
            visualization: {
              type: 'graph',
              nodes: makeNodes(data.nodes, nodeHighlights),
              edges: makeEdges(data.edges, edgeHighlights),
            },
            pointers: nodeIdx >= 0 ? [{ name: 'u', index: nodeIdx, color: '#60a5fa' }] : [],
            pseudocodeLine: 6,
            description: `노드 ${v}의 진입 차수를 ${newDeg + 1}에서 ${newDeg}로 감소시킵니다.`,
            auxiliaryData: { inDegree: inDegreeTable(), result: [...result], queue: [...queue] },
          });
        }
      }

      nodeHighlights.set(u, 'visited');

      steps.push({
        visualization: {
          type: 'graph',
          nodes: makeNodes(data.nodes, nodeHighlights),
          edges: makeEdges(data.edges, edgeHighlights),
        },
        pointers: [],
        pseudocodeLine: 2,
        description: `노드 ${u}의 처리를 완료했습니다.`,
        auxiliaryData: { inDegree: inDegreeTable(), result: [...result], queue: [...queue] },
      });
    }

    // Final state
    const hasCycle = result.length !== data.nodes.length;
    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 2,
      description: hasCycle
        ? `사이클이 감지되었습니다! 위상 정렬을 완료할 수 없습니다. (정렬된 노드: ${result.length}/${data.nodes.length})`
        : `위상 정렬 완료! 결과: [${result.join(' → ')}]`,
      auxiliaryData: { inDegree: inDegreeTable(), result: [...result], queue: [] },
    });

    return steps;
  },
};
