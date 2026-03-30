import type { AlgorithmDefinition, AlgorithmStep, GridCellState } from '@/types/algorithm';

interface KnapsackInput {
  weights: number[];
  values: number[];
  capacity: number;
}

const DEFAULT_INPUT: KnapsackInput = { weights: [2, 3, 4, 5], values: [3, 4, 5, 6], capacity: 5 };

function makeGrid(
  dp: number[][],
  rows: number,
  cols: number,
  highlights: Map<string, GridCellState['highlight']>,
): GridCellState[][] {
  const cells: GridCellState[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: GridCellState[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({
        row: r,
        col: c,
        value: dp[r][c],
        highlight: highlights.get(`${r},${c}`) ?? 'default',
      });
    }
    cells.push(row);
  }
  return cells;
}

function key(r: number, c: number): string {
  return `${r},${c}`;
}

export const knapsack: AlgorithmDefinition = {
  id: 'knapsack',
  categoryId: 'dp',
  name: '배낭 문제',
  nameEn: '0/1 Knapsack',
  description:
    '각 물건을 넣거나 넣지 않는 선택을 통해 배낭의 무게 제한 내에서 최대 가치를 구합니다. 2차원 DP 테이블을 사용하는 상향식 접근법입니다.',

  pseudocode: [
    { code: 'dp[0..n][0..W] = 0 으로 초기화', indentation: 0 },
    { code: 'for i = 1 to n:', indentation: 0 },
    { code: 'for w = 1 to W:', indentation: 1 },
    { code: 'if weights[i-1] <= w:', indentation: 2 },
    { code: 'dp[i][w] = max(dp[i-1][w], dp[i-1][w-weights[i-1]] + values[i-1])', indentation: 3 },
    { code: 'else: dp[i][w] = dp[i-1][w]', indentation: 2 },
    { code: 'return dp[n][W]', indentation: 0 },
  ],

  complexity: {
    time: { best: 'O(nW)', average: 'O(nW)', worst: 'O(nW)' },
    space: 'O(nW)',
  },

  improvements: [
    { name: '공간 최적화', nameEn: 'Space Optimized', description: '1차원 DP 배열로 역순 순회하여 O(W) 공간에 풀 수 있습니다.', complexity: { space: 'O(W)' } },
    { name: '분기 한정법', nameEn: 'Branch and Bound', description: '상한(bound)을 계산하여 유망하지 않은 가지를 가지치기합니다. 실무에서 정확해에 사용.' },
  ],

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
    const p = parsed as KnapsackInput;
    if (!Array.isArray(p.weights) || p.weights.length === 0) return 'weights는 비어있지 않은 배열이어야 합니다.';
    if (!Array.isArray(p.values) || p.values.length === 0) return 'values는 비어있지 않은 배열이어야 합니다.';
    if (p.weights.length !== p.values.length) return 'weights와 values의 길이가 같아야 합니다.';
    if (!p.weights.every((w) => typeof w === 'number' && Number.isInteger(w) && w > 0))
      return '모든 무게는 양의 정수여야 합니다.';
    if (!p.values.every((v) => typeof v === 'number' && Number.isInteger(v) && v > 0))
      return '모든 가치는 양의 정수여야 합니다.';
    if (typeof p.capacity !== 'number' || !Number.isInteger(p.capacity) || p.capacity < 1)
      return 'capacity는 양의 정수여야 합니다.';
    if (p.weights.length > 8) return '물건 수는 최대 8개까지 지원합니다.';
    if (p.capacity > 15) return 'capacity는 최대 15까지 지원합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: KnapsackInput = JSON.parse(input);
    const { weights, values, capacity } = data;
    const n = weights.length;
    const steps: AlgorithmStep[] = [];
    const rows = n + 1;
    const cols = capacity + 1;

    // Initialize DP table
    const dp: number[][] = Array.from({ length: rows }, () => new Array(cols).fill(0));

    // Track finalized rows
    const finalizedRows = new Set<number>();
    finalizedRows.add(0);

    // Initial state
    const hlInit = new Map<string, GridCellState['highlight']>();
    steps.push({
      visualization: { type: 'grid', cells: makeGrid(dp, rows, cols, hlInit), rows, cols },
      pointers: [],
      pseudocodeLine: 0,
      description: `dp 테이블 초기화 (물건 ${n}개, 용량 ${capacity}). 행=물건(0~${n}), 열=용량(0~${capacity})`,
    });

    // Fill DP table
    for (let i = 1; i <= n; i++) {
      const itemWeight = weights[i - 1];
      const itemValue = values[i - 1];

      // Show which item we're considering
      const hlItem = new Map<string, GridCellState['highlight']>();
      for (const fr of finalizedRows) {
        for (let c = 0; c < cols; c++) hlItem.set(key(fr, c), 'sorted');
      }
      steps.push({
        visualization: { type: 'grid', cells: makeGrid(dp, rows, cols, hlItem), rows, cols },
        pointers: [],
        pseudocodeLine: 1,
        description: `물건 ${i} 처리: 무게=${itemWeight}, 가치=${itemValue}`,
      });

      for (let w = 1; w <= capacity; w++) {
        const hl = new Map<string, GridCellState['highlight']>();

        // Mark finalized cells
        for (const fr of finalizedRows) {
          for (let c = 0; c < cols; c++) hl.set(key(fr, c), 'sorted');
        }
        // Mark already-computed cells in current row
        for (let c = 0; c < w; c++) {
          if (c > 0 || i > 0) hl.set(key(i, c), 'sorted');
        }

        // Current cell
        hl.set(key(i, w), 'current');

        if (itemWeight <= w) {
          // Can include this item
          const withoutItem = dp[i - 1][w];
          const withItem = dp[i - 1][w - itemWeight] + itemValue;

          // Mark referenced cells
          hl.set(key(i - 1, w), 'active');
          hl.set(key(i - 1, w - itemWeight), 'active');

          steps.push({
            visualization: { type: 'grid', cells: makeGrid(dp, rows, cols, hl), rows, cols },
            pointers: [
              { name: `i=${i}`, index: i, color: '#60a5fa' },
              { name: `w=${w}`, index: w, color: '#f59e0b' },
            ],
            pseudocodeLine: 4,
            description: `dp[${i}][${w}] = max(dp[${i - 1}][${w}], dp[${i - 1}][${w - itemWeight}] + ${itemValue}) = max(${withoutItem}, ${dp[i - 1][w - itemWeight]} + ${itemValue}) = ${Math.max(withoutItem, withItem)}`,
          });

          dp[i][w] = Math.max(withoutItem, withItem);
        } else {
          // Cannot include this item
          hl.set(key(i - 1, w), 'active');

          steps.push({
            visualization: { type: 'grid', cells: makeGrid(dp, rows, cols, hl), rows, cols },
            pointers: [
              { name: `i=${i}`, index: i, color: '#60a5fa' },
              { name: `w=${w}`, index: w, color: '#f59e0b' },
            ],
            pseudocodeLine: 5,
            description: `무게 ${itemWeight} > 용량 ${w}: dp[${i}][${w}] = dp[${i - 1}][${w}] = ${dp[i - 1][w]}`,
          });

          dp[i][w] = dp[i - 1][w];
        }

        // Show the updated cell
        const hlUpdated = new Map<string, GridCellState['highlight']>();
        for (const fr of finalizedRows) {
          for (let c = 0; c < cols; c++) hlUpdated.set(key(fr, c), 'sorted');
        }
        for (let c = 0; c <= w; c++) hlUpdated.set(key(i, c), 'sorted');
        hlUpdated.set(key(i, w), 'current');

        steps.push({
          visualization: { type: 'grid', cells: makeGrid(dp, rows, cols, hlUpdated), rows, cols },
          pointers: [
            { name: `i=${i}`, index: i, color: '#60a5fa' },
            { name: `w=${w}`, index: w, color: '#f59e0b' },
          ],
          pseudocodeLine: 4,
          description: `dp[${i}][${w}] = ${dp[i][w]}`,
        });
      }

      finalizedRows.add(i);
    }

    // Final state
    const hlFinal = new Map<string, GridCellState['highlight']>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) hlFinal.set(key(r, c), 'sorted');
    }
    hlFinal.set(key(n, capacity), 'found');

    steps.push({
      visualization: { type: 'grid', cells: makeGrid(dp, rows, cols, hlFinal), rows, cols },
      pointers: [],
      pseudocodeLine: 6,
      description: `계산 완료! 최대 가치: ${dp[n][capacity]}`,
    });

    return steps;
  },
};
