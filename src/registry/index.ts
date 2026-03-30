import type { AlgorithmDefinition } from '@/types/algorithm';
import { bubbleSort } from '@/registry/sorting/bubble-sort';
import { selectionSort } from '@/registry/sorting/selection-sort';
import { insertionSort } from '@/registry/sorting/insertion-sort';
import { mergeSort } from '@/registry/sorting/merge-sort';
import { quickSort } from '@/registry/sorting/quick-sort';
import { heapSort } from '@/registry/sorting/heap-sort';
import { countingSort } from '@/registry/sorting/counting-sort';
import { binarySearch } from '@/registry/searching/binary-search';
import { parametricSearch } from '@/registry/searching/parametric-search';
import { bfs } from '@/registry/graph/bfs';
import { dfs } from '@/registry/graph/dfs';
import { dijkstra } from '@/registry/graph/dijkstra';
import { topologicalSort } from '@/registry/graph/topological-sort';
import { unionFind } from '@/registry/graph/union-find';
import { kruskal } from '@/registry/graph/kruskal';
import { stack } from '@/registry/data-structures/stack';
import { queue } from '@/registry/data-structures/queue';
import { hashMap } from '@/registry/data-structures/hash-map';
import { linkedList } from '@/registry/data-structures/linked-list';
import { deque } from '@/registry/data-structures/deque';
import { heap } from '@/registry/data-structures/heap';
import { bst } from '@/registry/data-structures/bst';
import { trie } from '@/registry/data-structures/trie';
import { fibonacci } from '@/registry/dp/fibonacci';
import { coinChange } from '@/registry/dp/coin-change';
import { knapsack } from '@/registry/dp/knapsack';
import { lcs } from '@/registry/dp/lcs';
import { lis } from '@/registry/dp/lis';
import { twoPointers } from '@/registry/paradigms/two-pointers';
import { slidingWindow } from '@/registry/paradigms/sliding-window';
import { nQueens } from '@/registry/paradigms/n-queens';

const algorithms: AlgorithmDefinition[] = [
  bubbleSort,
  selectionSort,
  insertionSort,
  mergeSort,
  quickSort,
  heapSort,
  countingSort,
  binarySearch,
  parametricSearch,
  bfs,
  dfs,
  dijkstra,
  topologicalSort,
  unionFind,
  kruskal,
  stack,
  queue,
  hashMap,
  linkedList,
  deque,
  heap,
  bst,
  trie,
  fibonacci,
  coinChange,
  knapsack,
  lcs,
  lis,
  twoPointers,
  slidingWindow,
  nQueens,
];

export const algorithmRegistry: Record<string, AlgorithmDefinition> = Object.fromEntries(
  algorithms.map((alg) => [alg.id, alg]),
);

export function getAlgorithm(id: string): AlgorithmDefinition | undefined {
  return algorithmRegistry[id];
}
