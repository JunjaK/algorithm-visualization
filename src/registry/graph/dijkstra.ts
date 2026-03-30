import type { AlgorithmDefinition, AlgorithmStep, GraphNodeState, GraphEdgeState } from '@/types/algorithm';

interface DijkstraInput {
  nodes: { id: string; label: string; x: number; y: number }[];
  edges: { from: string; to: string; weight?: number }[];
  start: string;
}

const DEFAULT_INPUT: DijkstraInput = {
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
  start: '0',
};

function buildWeightedAdj(edges: DijkstraInput['edges']): Map<string, { to: string; weight: number }[]> {
  const adj = new Map<string, { to: string; weight: number }[]>();
  for (const e of edges) {
    const w = e.weight ?? 1;
    if (!adj.has(e.from)) adj.set(e.from, []);
    if (!adj.has(e.to)) adj.set(e.to, []);
    adj.get(e.from)!.push({ to: e.to, weight: w });
    adj.get(e.to)!.push({ to: e.from, weight: w });
  }
  return adj;
}

function makeNodes(inputNodes: DijkstraInput['nodes'], highlights: Map<string, GraphNodeState['highlight']>): GraphNodeState[] {
  return inputNodes.map((n) => ({
    ...n,
    highlight: highlights.get(n.id) ?? 'default',
  }));
}

function makeEdges(inputEdges: DijkstraInput['edges'], highlights: Map<string, GraphEdgeState['highlight']>): GraphEdgeState[] {
  return inputEdges.map((e) => ({
    ...e,
    highlight: highlights.get(`${e.from}-${e.to}`) ?? highlights.get(`${e.to}-${e.from}`) ?? 'default',
  }));
}

export const dijkstra: AlgorithmDefinition = {
  id: 'dijkstra',
  categoryId: 'graph',
  name: '다익스트라',
  nameEn: "Dijkstra's Algorithm",
  description: '시작 노드에서 모든 다른 노드까지의 최단 거리를 구하는 탐욕 알고리즘입니다. 음이 아닌 가중치 그래프에서 동작합니다.',

  pseudocode: [
    { code: 'dist[start] = 0, dist[*] = INF', indentation: 0 },
    { code: 'pq = [(0, start)]', indentation: 0 },
    { code: 'while pq is not empty:', indentation: 0 },
    { code: 'u = pq.extractMin()', indentation: 1 },
    { code: 'if u is visited: continue', indentation: 1 },
    { code: 'for (v, w) in adj[u]:', indentation: 1 },
    { code: 'if dist[u] + w < dist[v]:', indentation: 2 },
    { code: 'dist[v] = dist[u] + w; pq.insert(v)', indentation: 3 },
  ],

  complexity: {
    time: { best: 'O((V+E)logV)', average: 'O((V+E)logV)', worst: 'O((V+E)logV)' },
    space: 'O(V)',
  },

  improvements: [
    { name: 'A* 알고리즘', nameEn: 'A* Search', description: '휴리스틱 함수를 추가하여 목표 방향으로 우선 탐색합니다. 게임/네비게이션에서 광범위하게 사용.' },
    { name: '피보나치 힙 다익스트라', nameEn: 'Fibonacci Heap Dijkstra', description: '피보나치 힙으로 decrease-key를 O(1) 분할 상환 시간에 수행합니다.', complexity: { time: { best: 'O(V log V + E)', average: 'O(V log V + E)', worst: 'O(V log V + E)' } } },
  ],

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
    const p = parsed as DijkstraInput;
    if (!p.nodes || !Array.isArray(p.nodes)) return '노드 배열이 필요합니다.';
    if (!p.edges || !Array.isArray(p.edges)) return '간선 배열이 필요합니다.';
    if (!p.start) return '시작 노드를 지정해주세요.';
    const ids = new Set(p.nodes.map((n) => n.id));
    if (!ids.has(p.start)) return '시작 노드가 노드 목록에 없습니다.';
    for (const e of p.edges) {
      if (e.weight !== undefined && e.weight < 0) return '다익스트라 알고리즘은 음의 가중치를 지원하지 않습니다.';
    }
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: DijkstraInput = JSON.parse(input);
    const adj = buildWeightedAdj(data.edges);
    const steps: AlgorithmStep[] = [];

    const nodeHighlights = new Map<string, GraphNodeState['highlight']>();
    const edgeHighlights = new Map<string, GraphEdgeState['highlight']>();

    const dist = new Map<string, number>();
    const visited = new Set<string>();
    // Priority queue as array of [distance, nodeId]
    const pq: [number, string][] = [];

    // Initialize distances
    for (const n of data.nodes) {
      dist.set(n.id, Infinity);
    }
    dist.set(data.start, 0);

    const distTable = (): Record<string, number | string> => {
      const table: Record<string, number | string> = {};
      for (const n of data.nodes) {
        const d = dist.get(n.id)!;
        table[n.id] = d === Infinity ? 'INF' : d;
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
      description: `다익스트라 알고리즘을 시작합니다. 시작 노드 ${data.start}의 거리를 0으로 설정합니다.`,
      auxiliaryData: { distances: distTable() },
    });

    // Enqueue start
    pq.push([0, data.start]);
    nodeHighlights.set(data.start, 'queued');

    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 1,
      description: `시작 노드 ${data.start}를 우선순위 큐에 넣습니다.`,
      auxiliaryData: { distances: distTable(), priorityQueue: pq.map(([d, n]) => `(${n}:${d})`).join(', ') },
    });

    while (pq.length > 0) {
      // Extract min
      pq.sort((a, b) => a[0] - b[0]);
      const [uDist, u] = pq.shift()!;

      if (visited.has(u)) {
        continue;
      }

      visited.add(u);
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
        description: `우선순위 큐에서 노드 ${u} (거리: ${uDist})를 꺼냅니다.`,
        auxiliaryData: { distances: distTable(), priorityQueue: pq.map(([d, n]) => `(${n}:${d})`).join(', ') },
      });

      const neighbors = adj.get(u) ?? [];
      for (const { to: v, weight: w } of neighbors) {
        if (visited.has(v)) continue;

        const edgeKey = `${u}-${v}`;
        edgeHighlights.set(edgeKey, 'comparing');

        const newDist = uDist + w;
        const oldDist = dist.get(v)!;

        if (newDist < oldDist) {
          dist.set(v, newDist);
          pq.push([newDist, v]);
          nodeHighlights.set(v, 'queued');
          edgeHighlights.set(edgeKey, 'active');

          steps.push({
            visualization: {
              type: 'graph',
              nodes: makeNodes(data.nodes, nodeHighlights),
              edges: makeEdges(data.edges, edgeHighlights),
            },
            pointers: nodeIdx >= 0 ? [{ name: 'u', index: nodeIdx, color: '#60a5fa' }] : [],
            pseudocodeLine: 7,
            description: `노드 ${v}의 거리를 ${oldDist === Infinity ? 'INF' : oldDist}에서 ${newDist}로 갱신합니다. (경로: ${u} → ${v}, 가중치: ${w})`,
            auxiliaryData: { distances: distTable(), priorityQueue: pq.map(([d, n]) => `(${n}:${d})`).join(', ') },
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
            description: `노드 ${v}: 현재 거리 ${oldDist} <= ${newDist}이므로 갱신하지 않습니다.`,
            auxiliaryData: { distances: distTable(), priorityQueue: pq.map(([d, n]) => `(${n}:${d})`).join(', ') },
          });

          edgeHighlights.delete(edgeKey);
          // Also try reverse key
          edgeHighlights.delete(`${v}-${u}`);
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
        auxiliaryData: { distances: distTable(), priorityQueue: pq.map(([d, n]) => `(${n}:${d})`).join(', ') },
      });
    }

    // Final state
    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 2,
      description: '다익스트라 알고리즘 완료! 모든 노드까지의 최단 거리를 구했습니다.',
      auxiliaryData: { distances: distTable() },
    });

    return steps;
  },
};
