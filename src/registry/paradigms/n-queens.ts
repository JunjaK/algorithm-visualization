import type { AlgorithmDefinition, AlgorithmStep, GridCellState } from '@/types/algorithm';

interface NQueensInput {
  n: number;
}

const DEFAULT_INPUT: NQueensInput = { n: 4 };

function makeGrid(n: number, queens: number[], highlights: Map<string, GridCellState['highlight']>): GridCellState[][] {
  const cells: GridCellState[][] = [];
  for (let r = 0; r < n; r++) {
    const row: GridCellState[] = [];
    for (let c = 0; c < n; c++) {
      const isQueen = queens[r] === c;
      const key = `${r}-${c}`;
      row.push({
        row: r,
        col: c,
        value: isQueen ? '\u265B' : '',
        highlight: highlights.get(key) ?? 'default',
      });
    }
    cells.push(row);
  }
  return cells;
}

function isSafe(queens: number[], row: number, col: number): boolean {
  for (let r = 0; r < row; r++) {
    const c = queens[r];
    if (c === col) return false;
    if (Math.abs(c - col) === Math.abs(r - row)) return false;
  }
  return true;
}

function getConflictCells(queens: number[], row: number, col: number): Set<string> {
  const conflicts = new Set<string>();
  for (let r = 0; r < row; r++) {
    const c = queens[r];
    if (c === col || Math.abs(c - col) === Math.abs(r - row)) {
      conflicts.add(`${r}-${c}`);
    }
  }
  return conflicts;
}

export const nQueens: AlgorithmDefinition = {
  id: 'n-queens',
  categoryId: 'paradigms',
  name: 'N-퀸',
  nameEn: 'N-Queens',
  description: 'N x N 체스판에 N개의 퀸을 서로 공격할 수 없는 위치에 배치하는 백트래킹 문제입니다.',

  pseudocode: [
    { code: 'solve(row):', indentation: 0 },
    { code: 'if row == n: 해를 찾음!', indentation: 1 },
    { code: 'for col = 0 to n-1:', indentation: 1 },
    { code: 'if isSafe(row, col):', indentation: 2 },
    { code: 'queens[row] = col', indentation: 3 },
    { code: 'solve(row + 1)', indentation: 3 },
    { code: 'queens[row] = -1  // 백트래킹', indentation: 3 },
  ],

  complexity: {
    time: { best: 'O(n!)', average: 'O(n!)', worst: 'O(n!)' },
    space: 'O(n)',
  },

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
    const p = parsed as NQueensInput;
    if (typeof p.n !== 'number' || !Number.isInteger(p.n)) return 'n은 정수여야 합니다.';
    if (p.n < 1) return 'n은 1 이상이어야 합니다.';
    if (p.n > 8) return 'n은 최대 8까지 지원합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: NQueensInput = JSON.parse(input);
    const n = data.n;
    const steps: AlgorithmStep[] = [];
    const queens: number[] = new Array(n).fill(-1);
    let solved = false;

    // Initial state
    steps.push({
      visualization: {
        type: 'grid',
        cells: makeGrid(n, queens, new Map()),
        rows: n,
        cols: n,
      },
      pointers: [],
      pseudocodeLine: 0,
      description: `${n}x${n} 체스판에 ${n}개의 퀸을 배치합니다.`,
    });

    function solve(row: number): boolean {
      if (solved) return true;

      if (row === n) {
        // Solution found
        const hlSolved = new Map<string, GridCellState['highlight']>();
        for (let r = 0; r < n; r++) {
          hlSolved.set(`${r}-${queens[r]}`, 'sorted');
        }

        steps.push({
          visualization: {
            type: 'grid',
            cells: makeGrid(n, queens, hlSolved),
            rows: n,
            cols: n,
          },
          pointers: [],
          pseudocodeLine: 1,
          description: `해를 찾았습니다! ${n}개의 퀸을 모두 배치했습니다.`,
        });
        solved = true;
        return true;
      }

      for (let col = 0; col < n; col++) {
        if (solved) return true;

        // Try placing at (row, col)
        const hlTry = new Map<string, GridCellState['highlight']>();
        // Show existing queens
        for (let r = 0; r < row; r++) {
          if (queens[r] >= 0) hlTry.set(`${r}-${queens[r]}`, 'sorted');
        }
        hlTry.set(`${row}-${col}`, 'active');

        steps.push({
          visualization: {
            type: 'grid',
            cells: makeGrid(n, queens, hlTry),
            rows: n,
            cols: n,
          },
          pointers: [],
          pseudocodeLine: 3,
          description: `행 ${row}, 열 ${col}에 퀸을 놓을 수 있는지 확인합니다.`,
        });

        if (isSafe(queens, row, col)) {
          queens[row] = col;

          // Show placement
          const hlPlace = new Map<string, GridCellState['highlight']>();
          for (let r = 0; r <= row; r++) {
            if (queens[r] >= 0) hlPlace.set(`${r}-${queens[r]}`, r === row ? 'current' : 'sorted');
          }

          steps.push({
            visualization: {
              type: 'grid',
              cells: makeGrid(n, queens, hlPlace),
              rows: n,
              cols: n,
            },
            pointers: [],
            pseudocodeLine: 4,
            description: `안전합니다! 행 ${row}, 열 ${col}에 퀸을 배치합니다.`,
          });

          if (solve(row + 1)) return true;

          // Backtrack
          queens[row] = -1;

          const hlBacktrack = new Map<string, GridCellState['highlight']>();
          for (let r = 0; r < row; r++) {
            if (queens[r] >= 0) hlBacktrack.set(`${r}-${queens[r]}`, 'sorted');
          }
          hlBacktrack.set(`${row}-${col}`, 'comparing');

          steps.push({
            visualization: {
              type: 'grid',
              cells: makeGrid(n, queens, hlBacktrack),
              rows: n,
              cols: n,
            },
            pointers: [],
            pseudocodeLine: 6,
            description: `백트래킹: 행 ${row}, 열 ${col}에서 퀸을 제거합니다.`,
          });
        } else {
          // Show conflict
          const conflicts = getConflictCells(queens, row, col);
          const hlConflict = new Map<string, GridCellState['highlight']>();
          for (let r = 0; r < row; r++) {
            if (queens[r] >= 0) hlConflict.set(`${r}-${queens[r]}`, 'sorted');
          }
          hlConflict.set(`${row}-${col}`, 'swapping');
          for (const c of conflicts) {
            hlConflict.set(c, 'swapping');
          }

          steps.push({
            visualization: {
              type: 'grid',
              cells: makeGrid(n, queens, hlConflict),
              rows: n,
              cols: n,
            },
            pointers: [],
            pseudocodeLine: 3,
            description: `행 ${row}, 열 ${col}은 안전하지 않습니다. 충돌이 발생합니다.`,
          });
        }
      }

      return false;
    }

    solve(0);

    return steps;
  },
};
