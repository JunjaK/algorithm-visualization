import type { AlgorithmDefinition, AlgorithmStep, GridCellState } from '@/types/algorithm';

interface LcsInput {
  s1: string;
  s2: string;
}

const DEFAULT_INPUT: LcsInput = { s1: 'ABCBDAB', s2: 'BDCAB' };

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

export const lcs: AlgorithmDefinition = {
  id: 'lcs',
  categoryId: 'dp',
  name: '최장 공통 부분 수열',
  nameEn: 'Longest Common Subsequence',
  description:
    '두 문자열의 최장 공통 부분 수열(LCS)을 구합니다. 2차원 DP 테이블을 채운 후, 역추적(Traceback)을 통해 실제 LCS를 복원합니다.',

  pseudocode: [
    { code: 'dp[0..m][0..n] = 0 으로 초기화', indentation: 0 },
    { code: 'for i = 1 to m:', indentation: 0 },
    { code: 'for j = 1 to n:', indentation: 1 },
    { code: 'if s1[i-1] == s2[j-1]: dp[i][j] = dp[i-1][j-1] + 1', indentation: 2 },
    { code: 'else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])', indentation: 2 },
    { code: '역추적으로 LCS 복원', indentation: 0 },
    { code: 'return LCS', indentation: 0 },
  ],

  complexity: {
    time: { best: 'O(mn)', average: 'O(mn)', worst: 'O(mn)' },
    space: 'O(mn)',
  },

  improvements: [
    { name: '공간 최적화', nameEn: 'Space Optimized', description: '두 행만 유지하여 O(min(m,n)) 공간에 길이를 계산합니다.', complexity: { space: 'O(min(m,n))' } },
    { name: 'Hirschberg 알고리즘', nameEn: 'Hirschberg Algorithm', description: '분할 정복으로 O(min(m,n)) 공간에서 실제 LCS 문자열까지 복원합니다.' },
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
    const p = parsed as LcsInput;
    if (typeof p.s1 !== 'string' || p.s1.length === 0) return 's1은 비어있지 않은 문자열이어야 합니다.';
    if (typeof p.s2 !== 'string' || p.s2.length === 0) return 's2는 비어있지 않은 문자열이어야 합니다.';
    if (p.s1.length > 10) return 's1의 길이는 최대 10까지 지원합니다.';
    if (p.s2.length > 10) return 's2의 길이는 최대 10까지 지원합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: LcsInput = JSON.parse(input);
    const { s1, s2 } = data;
    const m = s1.length;
    const n = s2.length;
    const steps: AlgorithmStep[] = [];
    const rows = m + 1;
    const cols = n + 1;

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
      description: `dp 테이블 초기화. s1="${s1}" (길이 ${m}), s2="${s2}" (길이 ${n})`,
    });

    // Fill DP table
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const hl = new Map<string, GridCellState['highlight']>();

        // Mark finalized cells
        for (const fr of finalizedRows) {
          for (let c = 0; c < cols; c++) hl.set(key(fr, c), 'sorted');
        }
        // Mark already-computed cells in current row
        for (let c = 0; c < j; c++) hl.set(key(i, c), 'sorted');

        // Current cell
        hl.set(key(i, j), 'current');

        if (s1[i - 1] === s2[j - 1]) {
          // Characters match
          hl.set(key(i - 1, j - 1), 'active');

          dp[i][j] = dp[i - 1][j - 1] + 1;

          steps.push({
            visualization: { type: 'grid', cells: makeGrid(dp, rows, cols, hl), rows, cols },
            pointers: [
              { name: `s1[${i - 1}]='${s1[i - 1]}'`, index: i, color: '#60a5fa' },
              { name: `s2[${j - 1}]='${s2[j - 1]}'`, index: j, color: '#f59e0b' },
            ],
            pseudocodeLine: 3,
            description: `s1[${i - 1}]='${s1[i - 1]}' == s2[${j - 1}]='${s2[j - 1]}': dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${dp[i][j]}`,
          });
        } else {
          // Characters don't match
          hl.set(key(i - 1, j), 'active');
          hl.set(key(i, j - 1), 'active');

          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);

          steps.push({
            visualization: { type: 'grid', cells: makeGrid(dp, rows, cols, hl), rows, cols },
            pointers: [
              { name: `s1[${i - 1}]='${s1[i - 1]}'`, index: i, color: '#60a5fa' },
              { name: `s2[${j - 1}]='${s2[j - 1]}'`, index: j, color: '#f59e0b' },
            ],
            pseudocodeLine: 4,
            description: `s1[${i - 1}]='${s1[i - 1]}' ≠ s2[${j - 1}]='${s2[j - 1]}': dp[${i}][${j}] = max(dp[${i - 1}][${j}], dp[${i}][${j - 1}]) = max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}`,
          });
        }
      }

      finalizedRows.add(i);
    }

    // Show completed table
    const hlComplete = new Map<string, GridCellState['highlight']>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) hlComplete.set(key(r, c), 'sorted');
    }
    hlComplete.set(key(m, n), 'found');

    steps.push({
      visualization: { type: 'grid', cells: makeGrid(dp, rows, cols, hlComplete), rows, cols },
      pointers: [],
      pseudocodeLine: 5,
      description: `테이블 완성! LCS 길이: ${dp[m][n]}. 역추적을 시작합니다.`,
    });

    // Traceback to find the actual LCS
    const pathCells: [number, number][] = [];
    let ti = m;
    let tj = n;
    const lcsChars: string[] = [];

    while (ti > 0 && tj > 0) {
      pathCells.push([ti, tj]);

      if (s1[ti - 1] === s2[tj - 1]) {
        lcsChars.unshift(s1[ti - 1]);
        ti--;
        tj--;
      } else if (dp[ti - 1][tj] >= dp[ti][tj - 1]) {
        ti--;
      } else {
        tj--;
      }
    }

    // Show traceback path
    const hlPath = new Map<string, GridCellState['highlight']>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) hlPath.set(key(r, c), 'sorted');
    }
    for (const [pr, pc] of pathCells) {
      hlPath.set(key(pr, pc), 'path');
    }

    steps.push({
      visualization: { type: 'grid', cells: makeGrid(dp, rows, cols, hlPath), rows, cols },
      pointers: [],
      pseudocodeLine: 6,
      description: `계산 완료! LCS = "${lcsChars.join('')}" (길이: ${dp[m][n]})`,
    });

    return steps;
  },
};
