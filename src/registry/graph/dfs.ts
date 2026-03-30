import type { AlgorithmDefinition, AlgorithmStep, GraphNodeState, GraphEdgeState } from '@/types/algorithm';

interface DFSInput {
  nodes: { id: string; label: string; x: number; y: number }[];
  edges: { from: string; to: string; weight?: number }[];
  start: string;
}

const DEFAULT_INPUT: DFSInput = {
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

function buildAdjList(edges: DFSInput['edges']): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    if (!adj.has(e.to)) adj.set(e.to, []);
    adj.get(e.from)!.push(e.to);
    adj.get(e.to)!.push(e.from);
  }
  return adj;
}

function makeNodes(inputNodes: DFSInput['nodes'], highlights: Map<string, GraphNodeState['highlight']>): GraphNodeState[] {
  return inputNodes.map((n) => ({
    ...n,
    highlight: highlights.get(n.id) ?? 'default',
  }));
}

function makeEdges(inputEdges: DFSInput['edges'], highlights: Map<string, GraphEdgeState['highlight']>): GraphEdgeState[] {
  return inputEdges.map((e) => ({
    ...e,
    highlight: highlights.get(`${e.from}-${e.to}`) ?? highlights.get(`${e.to}-${e.from}`) ?? 'default',
  }));
}

export const dfs: AlgorithmDefinition = {
  id: 'dfs',
  categoryId: 'graph',
  name: '깊이 우선 탐색',
  nameEn: 'Depth-First Search (DFS)',
  description: '시작 노드에서 출발하여 한 방향으로 깊이 들어간 후 더 이상 진행할 수 없으면 되돌아오는 그래프 탐색 알고리즘입니다.',

  pseudocode: [
    { code: 'stack = [start]', indentation: 0 },
    { code: 'while stack is not empty:', indentation: 0 },
    { code: 'node = stack.pop()', indentation: 1 },
    { code: 'if not visited[node]:', indentation: 1 },
    { code: 'visited[node] = true', indentation: 2 },
    { code: 'for neighbor in adj[node]:', indentation: 2 },
    { code: 'if not visited[neighbor]:', indentation: 3 },
    { code: 'stack.push(neighbor)', indentation: 4 },
  ],

  complexity: {
    time: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)' },
    space: 'O(V)',
  },

  improvements: [
    { name: '반복적 DFS', nameEn: 'Iterative DFS', description: '재귀 대신 스택을 사용하여 스택 오버플로우를 방지합니다. 깊은 그래프에서 안전합니다.' },
    { name: 'IDDFS', nameEn: 'Iterative Deepening DFS', description: '깊이 제한을 점차 늘리며 DFS를 반복합니다. BFS의 최적성 + DFS의 메모리 효율.', complexity: { space: 'O(d)' } },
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
    const p = parsed as DFSInput;
    if (!p.nodes || !Array.isArray(p.nodes)) return '노드 배열이 필요합니다.';
    if (!p.edges || !Array.isArray(p.edges)) return '간선 배열이 필요합니다.';
    if (!p.start) return '시작 노드를 지정해주세요.';
    const ids = new Set(p.nodes.map((n) => n.id));
    if (!ids.has(p.start)) return '시작 노드가 노드 목록에 없습니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: DFSInput = JSON.parse(input);
    const adj = buildAdjList(data.edges);
    const steps: AlgorithmStep[] = [];
    const visited = new Set<string>();
    const stack: string[] = [];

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
      description: 'DFS를 시작합니다. 시작 노드를 스택에 넣습니다.',
      auxiliaryData: { stack: [] },
    });

    // Push start
    stack.push(data.start);

    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 0,
      description: `노드 ${data.start}를 스택에 넣습니다.`,
      auxiliaryData: { stack: [...stack] },
    });

    while (stack.length > 0) {
      const node = stack.pop()!;

      if (visited.has(node)) {
        continue;
      }

      visited.add(node);
      nodeHighlights.set(node, 'current');

      const nodeIdx = data.nodes.findIndex((n) => n.id === node);

      steps.push({
        visualization: {
          type: 'graph',
          nodes: makeNodes(data.nodes, nodeHighlights),
          edges: makeEdges(data.edges, edgeHighlights),
        },
        pointers: nodeIdx >= 0 ? [{ name: 'current', index: nodeIdx, color: '#60a5fa' }] : [],
        pseudocodeLine: 4,
        description: `스택에서 노드 ${node}를 꺼내 방문합니다.`,
        auxiliaryData: { stack: [...stack] },
      });

      const neighbors = (adj.get(node) ?? []).slice().reverse();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          stack.push(neighbor);
          edgeHighlights.set(`${node}-${neighbor}`, 'active');

          steps.push({
            visualization: {
              type: 'graph',
              nodes: makeNodes(data.nodes, nodeHighlights),
              edges: makeEdges(data.edges, edgeHighlights),
            },
            pointers: nodeIdx >= 0 ? [{ name: 'current', index: nodeIdx, color: '#60a5fa' }] : [],
            pseudocodeLine: 7,
            description: `이웃 노드 ${neighbor}를 스택에 넣습니다.`,
            auxiliaryData: { stack: [...stack] },
          });
        }
      }

      // Mark current as path (backtrack color), then visited
      nodeHighlights.set(node, 'path');

      steps.push({
        visualization: {
          type: 'graph',
          nodes: makeNodes(data.nodes, nodeHighlights),
          edges: makeEdges(data.edges, edgeHighlights),
        },
        pointers: [],
        pseudocodeLine: 1,
        description: `노드 ${node}의 이웃 탐색을 완료했습니다.`,
        auxiliaryData: { stack: [...stack] },
      });

      nodeHighlights.set(node, 'visited');
    }

    // Final state
    steps.push({
      visualization: {
        type: 'graph',
        nodes: makeNodes(data.nodes, nodeHighlights),
        edges: makeEdges(data.edges, edgeHighlights),
      },
      pointers: [],
      pseudocodeLine: 1,
      description: '모든 노드를 방문했습니다. DFS 탐색 완료!',
      auxiliaryData: { stack: [] },
    });

    return steps;
  },
};
