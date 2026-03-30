import type { AlgorithmDefinition, AlgorithmStep, GridCellState } from '@/types/algorithm';

interface CoinChangeInput {
  coins: number[];
  amount: number;
}

const DEFAULT_INPUT: CoinChangeInput = { coins: [1, 3, 4], amount: 6 };

function makeRow(
  dp: (number | string)[],
  highlights: Map<number, GridCellState['highlight']>,
): GridCellState[][] {
  return [
    dp.map((val, i) => ({
      row: 0,
      col: i,
      value: val,
      highlight: highlights.get(i) ?? 'default',
    })),
  ];
}

export const coinChange: AlgorithmDefinition = {
  id: 'coin-change',
  categoryId: 'dp',
  name: '동전 교환',
  nameEn: 'Coin Change',
  description:
    '주어진 동전 종류를 사용하여 목표 금액을 만드는 최소 동전 수를 구합니다. 동적 프로그래밍의 상향식(Bottom-Up) 접근법을 사용합니다.',

  pseudocode: [
    { code: 'dp[0] = 0, dp[1..amount] = ∞', indentation: 0 },
    { code: 'for each coin in coins:', indentation: 0 },
    { code: 'for i = coin to amount:', indentation: 1 },
    { code: 'dp[i] = min(dp[i], dp[i - coin] + 1)', indentation: 2 },
    { code: 'return dp[amount] (∞이면 -1)', indentation: 0 },
  ],

  complexity: {
    time: { best: 'O(amount × coins)', average: 'O(amount × coins)', worst: 'O(amount × coins)' },
    space: 'O(amount)',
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
    const p = parsed as CoinChangeInput;
    if (!Array.isArray(p.coins) || p.coins.length === 0) return 'coins는 비어있지 않은 배열이어야 합니다.';
    if (!p.coins.every((c) => typeof c === 'number' && Number.isInteger(c) && c > 0))
      return '모든 동전 값은 양의 정수여야 합니다.';
    if (typeof p.amount !== 'number' || !Number.isInteger(p.amount) || p.amount < 0)
      return 'amount는 0 이상의 정수여야 합니다.';
    if (p.amount > 30) return 'amount는 최대 30까지 지원합니다.';
    if (p.coins.length > 10) return '동전 종류는 최대 10개까지 지원합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const data: CoinChangeInput = JSON.parse(input);
    const { coins, amount } = data;
    const steps: AlgorithmStep[] = [];
    const INF = amount + 1;
    const cols = amount + 1;

    const dp: number[] = new Array(cols).fill(INF);
    dp[0] = 0;

    // Display helper: show INF as '∞'
    function displayDp(): (number | string)[] {
      return dp.map((v) => (v >= INF ? '∞' : v));
    }

    // Initial state
    const hlInit = new Map<number, GridCellState['highlight']>();
    hlInit.set(0, 'current');
    steps.push({
      visualization: { type: 'grid', cells: makeRow(displayDp(), hlInit), rows: 1, cols },
      pointers: [],
      pseudocodeLine: 0,
      description: `dp[0] = 0으로 초기화, 나머지는 ∞로 설정 (동전: [${coins.join(', ')}], 목표: ${amount})`,
    });

    // Process each coin
    for (const coin of coins) {
      // Show which coin we're considering
      const hlCoin = new Map<number, GridCellState['highlight']>();
      for (let k = 0; k < cols; k++) {
        if (dp[k] < INF) hlCoin.set(k, 'sorted');
      }
      steps.push({
        visualization: { type: 'grid', cells: makeRow(displayDp(), hlCoin), rows: 1, cols },
        pointers: [],
        pseudocodeLine: 1,
        description: `동전 ${coin}을(를) 사용하여 dp 테이블을 갱신합니다.`,
      });

      for (let i = coin; i <= amount; i++) {
        // Highlight the referenced cell and the current cell
        const hlRef = new Map<number, GridCellState['highlight']>();
        for (let k = 0; k < cols; k++) {
          if (k !== i && k !== i - coin && dp[k] < INF) hlRef.set(k, 'sorted');
        }
        hlRef.set(i - coin, 'active');
        hlRef.set(i, 'current');

        const oldVal = dp[i];
        const newVal = dp[i - coin] + 1;
        const refDisplay = dp[i - coin] >= INF ? '∞' : dp[i - coin];
        const oldDisplay = oldVal >= INF ? '∞' : oldVal;
        const newDisplay = newVal >= INF ? '∞' : newVal;

        steps.push({
          visualization: { type: 'grid', cells: makeRow(displayDp(), hlRef), rows: 1, cols },
          pointers: [
            { name: 'i', index: i, color: '#60a5fa' },
            { name: `i-${coin}`, index: i - coin, color: '#f59e0b' },
          ],
          pseudocodeLine: 3,
          description: `dp[${i}] = min(${oldDisplay}, dp[${i - coin}] + 1) = min(${oldDisplay}, ${refDisplay} + 1) = ${Math.min(oldVal, newVal) >= INF ? '∞' : Math.min(oldVal, newVal)}`,
        });

        if (newVal < dp[i]) {
          dp[i] = newVal;

          // Show updated value
          const hlUpdated = new Map<number, GridCellState['highlight']>();
          for (let k = 0; k < cols; k++) {
            if (k !== i && dp[k] < INF) hlUpdated.set(k, 'sorted');
          }
          hlUpdated.set(i, 'current');

          steps.push({
            visualization: { type: 'grid', cells: makeRow(displayDp(), hlUpdated), rows: 1, cols },
            pointers: [{ name: 'i', index: i, color: '#60a5fa' }],
            pseudocodeLine: 3,
            description: `dp[${i}]이 ${dp[i]}로 갱신되었습니다.`,
          });
        }
      }
    }

    // Final state
    const hlFinal = new Map<number, GridCellState['highlight']>();
    for (let i = 0; i <= amount; i++) hlFinal.set(i, 'sorted');
    hlFinal.set(amount, 'found');

    const result = dp[amount] >= INF ? -1 : dp[amount];
    steps.push({
      visualization: { type: 'grid', cells: makeRow(displayDp(), hlFinal), rows: 1, cols },
      pointers: [],
      pseudocodeLine: 4,
      description: `계산 완료! 금액 ${amount}을(를) 만드는 최소 동전 수: ${result === -1 ? '불가능 (-1)' : result}`,
    });

    return steps;
  },
};
