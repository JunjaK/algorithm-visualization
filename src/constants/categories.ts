export type CategoryId =
  | 'sorting'
  | 'searching'
  | 'graph'
  | 'data-structures'
  | 'dp'
  | 'paradigms';

export interface Category {
  id: CategoryId;
  name: string;
  nameEn: string;
  icon: string;
  description: string;
  algorithmIds: string[];
}

export const CATEGORIES: Category[] = [
  {
    id: 'sorting',
    name: '정렬',
    nameEn: 'Sorting',
    icon: '📊',
    description: '배열의 원소를 특정 순서대로 나열하는 알고리즘',
    algorithmIds: ['bubble-sort', 'selection-sort', 'insertion-sort', 'merge-sort', 'quick-sort'],
  },
  {
    id: 'searching',
    name: '탐색',
    nameEn: 'Searching',
    icon: '🔍',
    description: '데이터에서 특정 값을 찾는 알고리즘',
    algorithmIds: ['binary-search'],
  },
  {
    id: 'graph',
    name: '그래프',
    nameEn: 'Graph',
    icon: '🕸',
    description: '그래프 자료구조를 탐색하고 처리하는 알고리즘',
    algorithmIds: ['bfs', 'dfs'],
  },
  {
    id: 'data-structures',
    name: '자료구조',
    nameEn: 'Data Structures',
    icon: '🏗',
    description: '기본 자료구조의 동작 원리와 연산 시각화',
    algorithmIds: ['stack', 'queue', 'hash-map'],
  },
  {
    id: 'dp',
    name: '동적 프로그래밍',
    nameEn: 'Dynamic Programming',
    icon: '📐',
    description: '하위 문제의 결과를 저장하여 효율적으로 풀기',
    algorithmIds: ['fibonacci'],
  },
  {
    id: 'paradigms',
    name: '알고리즘 패러다임',
    nameEn: 'Paradigms',
    icon: '🧩',
    description: '투 포인터, 슬라이딩 윈도우, 백트래킹 등 핵심 기법',
    algorithmIds: ['two-pointers', 'sliding-window', 'n-queens'],
  },
];

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find(c => c.id === id);
}
