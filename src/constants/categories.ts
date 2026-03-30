export type CategoryId =
  | 'sorting'
  | 'searching'
  | 'graph'
  | 'dp'
  | 'paradigms'
  | 'linear-ds'
  | 'hash-ds'
  | 'tree-ds';

export type SectionId = 'algorithm' | 'data-structure';

export interface Category {
  id: CategoryId;
  section: SectionId;
  name: string;
  nameEn: string;
  icon: string;
  description: string;
  algorithmIds: string[];
}

export interface Section {
  id: SectionId;
  name: string;
  icon: string;
}

export const SECTIONS: Section[] = [
  { id: 'algorithm', name: '알고리즘', icon: '📐' },
  { id: 'data-structure', name: '자료구조', icon: '🏗' },
];

export const CATEGORIES: Category[] = [
  // ===== 알고리즘 =====
  {
    id: 'sorting',
    section: 'algorithm',
    name: '정렬',
    nameEn: 'Sorting',
    icon: '📊',
    description: '배열의 원소를 특정 순서대로 나열하는 알고리즘',
    algorithmIds: [
      'bubble-sort', 'selection-sort', 'insertion-sort',
      'merge-sort', 'quick-sort', 'heap-sort', 'counting-sort',
    ],
  },
  {
    id: 'searching',
    section: 'algorithm',
    name: '탐색',
    nameEn: 'Searching',
    icon: '🔍',
    description: '데이터에서 특정 값을 찾는 알고리즘',
    algorithmIds: ['binary-search', 'parametric-search'],
  },
  {
    id: 'graph',
    section: 'algorithm',
    name: '그래프',
    nameEn: 'Graph',
    icon: '🕸',
    description: '그래프 탐색, 최단 경로, 최소 신장 트리 등',
    algorithmIds: ['bfs', 'dfs', 'dijkstra', 'topological-sort', 'union-find', 'kruskal'],
  },
  {
    id: 'dp',
    section: 'algorithm',
    name: '동적 프로그래밍',
    nameEn: 'Dynamic Programming',
    icon: '📐',
    description: '하위 문제의 결과를 저장하여 효율적으로 풀기',
    algorithmIds: ['fibonacci', 'coin-change', 'knapsack', 'lcs', 'lis'],
  },
  {
    id: 'paradigms',
    section: 'algorithm',
    name: '알고리즘 패러다임',
    nameEn: 'Paradigms',
    icon: '🧩',
    description: '투 포인터, 슬라이딩 윈도우, 백트래킹 등 핵심 기법',
    algorithmIds: ['two-pointers', 'sliding-window', 'n-queens'],
  },

  // ===== 자료구조 =====
  {
    id: 'linear-ds',
    section: 'data-structure',
    name: '선형 자료구조',
    nameEn: 'Linear',
    icon: '📏',
    description: '배열, 연결 리스트, 스택, 큐, 덱 등 순차적 자료구조',
    algorithmIds: ['linked-list', 'stack', 'queue', 'deque'],
  },
  {
    id: 'hash-ds',
    section: 'data-structure',
    name: '해시',
    nameEn: 'Hash',
    icon: '#️⃣',
    description: '해시 함수를 이용한 키-값 저장 구조',
    algorithmIds: ['hash-map'],
  },
  {
    id: 'tree-ds',
    section: 'data-structure',
    name: '트리',
    nameEn: 'Tree',
    icon: '🌳',
    description: '힙, 이진 탐색 트리, 트라이 등 계층적 자료구조',
    algorithmIds: ['heap', 'bst', 'trie'],
  },
];

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find(c => c.id === id);
}

export function getCategoriesBySection(section: SectionId): Category[] {
  return CATEGORIES.filter(c => c.section === section);
}
