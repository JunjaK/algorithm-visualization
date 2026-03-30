import type { AlgorithmDefinition } from '@/types/algorithm';
import { bubbleSort } from '@/registry/sorting/bubble-sort';
import { selectionSort } from '@/registry/sorting/selection-sort';
import { insertionSort } from '@/registry/sorting/insertion-sort';
import { mergeSort } from '@/registry/sorting/merge-sort';
import { quickSort } from '@/registry/sorting/quick-sort';
import { binarySearch } from '@/registry/searching/binary-search';
import { bfs } from '@/registry/graph/bfs';
import { dfs } from '@/registry/graph/dfs';
import { stack } from '@/registry/data-structures/stack';
import { queue } from '@/registry/data-structures/queue';
import { hashMap } from '@/registry/data-structures/hash-map';
import { fibonacci } from '@/registry/dp/fibonacci';
import { twoPointers } from '@/registry/paradigms/two-pointers';
import { slidingWindow } from '@/registry/paradigms/sliding-window';
import { nQueens } from '@/registry/paradigms/n-queens';

const algorithms: AlgorithmDefinition[] = [
  bubbleSort,
  selectionSort,
  insertionSort,
  mergeSort,
  quickSort,
  binarySearch,
  bfs,
  dfs,
  stack,
  queue,
  hashMap,
  fibonacci,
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
