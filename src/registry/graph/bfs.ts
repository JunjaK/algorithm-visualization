import type { AlgorithmDefinition, AlgorithmStep, GraphNodeState, GraphEdgeState } from '@/types/algorithm';

interface BFSInput {
  nodes: { id: string; label: string; x: number; y: number }[];
  edges: { from: string; to: string; weight?: number }[];
  start: string;
}

const DEFAULT_INPUT: BFSInput = {
  nodes: [
    { id: '0', label: '0', x: 250, y: 40 },
    { id: '1', label: '1', x: 130, y: 120 },
    { id: '2', label: '2', x: 370, y: 120 },
    { id: '3', label: '3', x: 70, y: 220 },
    { id: '4', label: '4', x: 190, y: 220 },
    { id: '5', label: '5', x: 310, y: 220 },
    { id: '6', label: '6', x: 430, y: 220 },
  ],
  edges: [
    { from: '0', to: '1' },
    { from: '0', to: '2' },
    { from: '1', to: '3' },
    { from: '1', to: '4' },
    { from: '2', to: '5' },
    { from: '2', to: '6' },
  ],
  start: '0',
};

function buildAdjList(edges: BFSInput['edges']): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    if (!adj.has(e.to)) adj.set(e.to, []);
    adj.get(e.from)!.push(e.to);
    adj.get(e.to)!.push(e.from);
  }
  return adj;
}

function makeNodes(inputNodes: BFSInput['nodes'], highlights: Map<string, GraphNodeState['highlight']>): GraphNodeState[] {
  return inputNodes.map((n) => ({
    ...n,
    highlight: highlights.get(n.id) ?? 'default',
  }));
}

function makeEdges(inputEdges: BFSInput['edges'], highlights: Map<string, GraphEdgeState['highlight']>): GraphEdgeState[] {
  return inputEdges.map((e) => ({
    ...e,
    highlight: highlights.get(`${e.from}-${e.to}`) ?? highlights.get(`${e.to}-${e.from}`) ?? 'default',
  }));
}

export const bfs: AlgorithmDefinition = {
  id: 'bfs',
  categoryId: 'graph',
  name: '너비 우선 탐색',
  nameEn: 'Breadth-First Search (BFS)',
  description: '시작 노드에서 출발하여 가까운 노드부터 레벨 단위로 탐색하는 그래프 탐색 알고리즘입니다.',

  pseudocode: [
    { code: 'queue = [start]', indentation: 0 },
    { code: 'visited[start] = true', indentation: 0 },
    { code: 'while queue is not empty:', indentation: 0 },
    { code: 'node = queue.dequeue()', indentation: 1 },
    { code: 'for neighbor in adj[node]:', indentation: 1 },
    { code: 'if not visited[neighbor]:', indentation: 2 },
    { code: 'visited[neighbor] = true', indentation: 3 },
    { code: 'queue.enqueue(neighbor)', indentation: 3 },
  ],

  complexity: {
    time: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)' },
    space: 'O(V)',
  },

  improvements: [
    { name: '양방향 BFS', nameEn: 'Bidirectional BFS', description: '시작과 목표에서 동시에 탐색하여 탐색 공간을 줄입니다. O(b^(d/2)).', complexity: { time: { best: 'O(b^(d/2))', average: 'O(b^(d/2))', worst: 'O(b^(d/2))' } } },
    { name: '0-1 BFS', nameEn: '0-1 BFS', description: '가중치가 0 또는 1인 그래프에서 Dijkstra 대신 덱을 사용하여 O(V+E)에 최단 경로를 구합니다.' },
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
    const p = parsed as BFSInput;
    if (!p.nodes || !Array.isArray(p.nodes)) return '노드 배열이 필요합니다.';
    if (!p.edges || !Array.isArray(p.edges)) return '간선 배열이 필요합니다.';
    if (!p.start) return '시작 노드를 지정해주세요.';
    const ids = new Set(p.nodes.map((n) => n.id));
    if (!ids.has(p.start)) return '시작 노드가 노드 목록에 없습니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: BFSInput = JSON.parse(input);
    const adj = buildAdjList(data.edges);
    const steps: AlgorithmStep[] = [];
    const visited = new Set<string>();
    const queue: string[] = [];

    const nodeHighlights = new Map<string, GraphNodeState['highlight']>();
    const edgeHighlights = new Map<string, GraphEdgeState['highlight']>();

    // Initial state
    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 0,
      description: 'BFS를 시작합니다. 시작 노드를 큐에 넣습니다.',
      auxiliaryData: { queue: [] },
    });

    // Enqueue start
    queue.push(data.start);
    visited.add(data.start);
    nodeHighlights.set(data.start, 'queued');

    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 1,
      description: `노드 ${data.start}를 방문 표시하고 큐에 넣습니다.`,
      auxiliaryData: { queue: [...queue] },
    });

    while (queue.length > 0) {
      const node = queue.shift()!;
      nodeHighlights.set(node, 'current');

      const nodeIdx = data.nodes.findIndex((n) => n.id === node);

      steps.push({
        visualization: {
          type: 'graph',
          nodes: makeNodes(data.nodes, nodeHighlights),
          edges: makeEdges(data.edges, edgeHighlights),
        },
        pointers: nodeIdx >= 0 ? [{ name: 'current', index: nodeIdx, color: '#60a5fa' }] : [],
        pseudocodeLine: 3,
        description: `큐에서 노드 ${node}를 꺼냅니다.`,
        auxiliaryData: { queue: [...queue] },
      });

      const neighbors = adj.get(node) ?? [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
          nodeHighlights.set(neighbor, 'queued');
          edgeHighlights.set(`${node}-${neighbor}`, 'active');

          steps.push({
            visualization: {
              type: 'graph',
              nodes: makeNodes(data.nodes, nodeHighlights),
              edges: makeEdges(data.edges, edgeHighlights),
            },
            pointers: nodeIdx >= 0 ? [{ name: 'current', index: nodeIdx, color: '#60a5fa' }] : [],
            pseudocodeLine: 7,
            description: `노드 ${neighbor}를 방문 표시하고 큐에 넣습니다.`,
            auxiliaryData: { queue: [...queue] },
          });
        }
      }

      nodeHighlights.set(node, 'visited');

      steps.push({
        visualization: {
          type: 'graph',
          nodes: makeNodes(data.nodes, nodeHighlights),
          edges: makeEdges(data.edges, edgeHighlights),
        },
        pointers: [],
        pseudocodeLine: 2,
        description: `노드 ${node}의 탐색을 완료했습니다.`,
        auxiliaryData: { queue: [...queue] },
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
      description: '모든 노드를 방문했습니다. BFS 탐색 완료!',
      auxiliaryData: { queue: [] },
    });

    return steps;
  },
};
