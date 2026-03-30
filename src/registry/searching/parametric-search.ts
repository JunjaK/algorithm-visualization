import type { AlgorithmDefinition, AlgorithmStep, ArrayElementState } from '@/types/algorithm';

interface ParametricSearchInput {
  weights: number[];
  days: number;
}

function makeElements(arr: number[], ids: string[], highlights: Map<number, ArrayElementState['highlight']>): ArrayElementState[] {
  return arr.map((value, i) => ({
    value,
    id: ids[i],
    highlight: highlights.get(i) ?? 'default',
  }));
}

function canShipInDays(weights: number[], capacity: number, days: number): { possible: boolean; usedDays: number; splits: number[] } {
  let usedDays = 1;
  let currentLoad = 0;
  const splits: number[] = [0]; // starting indices of each day's shipment

  for (let i = 0; i < weights.length; i++) {
    if (currentLoad + weights[i] > capacity) {
      usedDays++;
      currentLoad = weights[i];
      splits.push(i);
    } else {
      currentLoad += weights[i];
    }
  }

  return { possible: usedDays <= days, usedDays, splits };
}

export const parametricSearch: AlgorithmDefinition = {
  id: 'parametric-search',
  categoryId: 'searching',
  name: '매개변수 탐색',
  nameEn: 'Parametric Search',
  description: '이진 탐색을 활용하여 최적의 답을 찾는 기법입니다. 주어진 일수 내에 모든 화물을 배송할 수 있는 최소 적재 용량을 구합니다.',

  pseudocode: [
    { code: 'low = max(weights), high = sum(weights)', indentation: 0 },
    { code: 'while low < high:', indentation: 0 },
    { code: 'mid = (low + high) / 2', indentation: 1 },
    { code: 'if canShip(mid, days):', indentation: 1 },
    { code: 'high = mid  // 가능하면 더 작은 값 시도', indentation: 2 },
    { code: 'else:', indentation: 1 },
    { code: 'low = mid + 1  // 불가능하면 늘림', indentation: 2 },
    { code: 'return low', indentation: 0 },
  ],

  complexity: {
    time: { best: 'O(n log(sum))', average: 'O(n log(sum))', worst: 'O(n log(sum))' },
    space: 'O(1)',
  },

  inputFormat: {
    type: 'custom',
    language: 'json',
    placeholder: '{ "weights": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "days": 5 }',
  },

  defaultInput: '{ "weights": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "days": 5 }',

  parseInput(raw: string): unknown {
    return JSON.parse(raw);
  },

  validateInput(parsed: unknown): string | null {
    if (typeof parsed !== 'object' || parsed === null) return 'JSON 객체를 입력해주세요.';
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.weights)) return '"weights" 필드에 배열을 입력해주세요.';
    if (typeof obj.days !== 'number' || obj.days < 1) return '"days"는 1 이상의 정수여야 합니다.';
    if (obj.weights.length < 1) return '화물이 최소 1개 필요합니다.';
    if (obj.weights.length > 30) return '최대 30개의 화물까지 지원합니다.';
    if (!obj.weights.every((v: unknown) => typeof v === 'number' && Number.isInteger(v) && v > 0)) return '모든 화물 무게는 양의 정수여야 합니다.';
    return null;
  },

  generateSteps(input: string): AlgorithmStep[] {
    const { weights, days } = JSON.parse(input) as ParametricSearchInput;
    const n = weights.length;
    const ids = weights.map((_: number, i: number) => `el-${i}`);
    const steps: AlgorithmStep[] = [];
    let comparisons = 0;

    const maxWeight = Math.max(...weights);
    const sumWeight = weights.reduce((a, b) => a + b, 0);

    // Initial state
    steps.push({
      visualization: { type: 'array', elements: makeElements(weights, ids, new Map()) },
      pointers: [],
      pseudocodeLine: 0,
      description: `매개변수 탐색을 시작합니다. 화물: [${weights.join(', ')}], 일수: ${days}일. 탐색 범위: [${maxWeight}, ${sumWeight}]`,
      comparisons: 0,
      auxiliaryData: { low: maxWeight, high: sumWeight, days },
    });

    let low = maxWeight;
    let high = sumWeight;

    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      comparisons++;

      // Show the array with the current capacity attempt
      const hlMid = new Map<number, ArrayElementState['highlight']>();
      for (let i = 0; i < n; i++) hlMid.set(i, 'active');

      steps.push({
        visualization: { type: 'array', elements: makeElements(weights, ids, hlMid) },
        pointers: [],
        pseudocodeLine: 2,
        description: `mid = (${low} + ${high}) / 2 = ${mid}. 용량 ${mid}으로 ${days}일 내 배송 가능한지 확인합니다.`,
        comparisons,
        auxiliaryData: { low, high, mid, days },
      });

      // Check feasibility and show the partition
      const { possible, usedDays, splits } = canShipInDays(weights, mid, days);

      // Highlight the day-splits
      const hlCheck = new Map<number, ArrayElementState['highlight']>();
      const highlightColors: ArrayElementState['highlight'][] = ['current', 'active', 'queued', 'pivot', 'comparing', 'path'];

      for (let i = 0; i < n; i++) {
        // Determine which day this item belongs to
        let dayIdx = 0;
        for (let s = splits.length - 1; s >= 0; s--) {
          if (i >= splits[s]) {
            dayIdx = s;
            break;
          }
        }
        hlCheck.set(i, highlightColors[dayIdx % highlightColors.length]);
      }

      const resultLabel = possible ? '가능' : '불가능';
      const resultLine = possible ? 4 : 6;

      steps.push({
        visualization: { type: 'array', elements: makeElements(weights, ids, hlCheck) },
        pointers: [],
        pseudocodeLine: 3,
        description: `용량 ${mid}: ${usedDays}일 필요 → ${resultLabel} (제한: ${days}일)`,
        comparisons,
        auxiliaryData: { low, high, mid, days, result: resultLabel, usedDays },
      });

      if (possible) {
        high = mid;

        steps.push({
          visualization: { type: 'array', elements: makeElements(weights, ids, hlCheck) },
          pointers: [],
          pseudocodeLine: resultLine,
          description: `가능하므로 high = ${mid}. 더 작은 용량을 시도합니다. 새 범위: [${low}, ${high}]`,
          comparisons,
          auxiliaryData: { low, high, days },
        });
      } else {
        low = mid + 1;

        steps.push({
          visualization: { type: 'array', elements: makeElements(weights, ids, hlCheck) },
          pointers: [],
          pseudocodeLine: resultLine,
          description: `불가능하므로 low = ${mid + 1}. 더 큰 용량을 시도합니다. 새 범위: [${low}, ${high}]`,
          comparisons,
          auxiliaryData: { low, high, days },
        });
      }
    }

    // Final result - show partition with optimal capacity
    const { usedDays: finalDays, splits: finalSplits } = canShipInDays(weights, low, days);
    const hlFinal = new Map<number, ArrayElementState['highlight']>();
    const highlightColors: ArrayElementState['highlight'][] = ['current', 'active', 'queued', 'pivot', 'comparing', 'path'];

    for (let i = 0; i < n; i++) {
      let dayIdx = 0;
      for (let s = finalSplits.length - 1; s >= 0; s--) {
        if (i >= finalSplits[s]) {
          dayIdx = s;
          break;
        }
      }
      hlFinal.set(i, highlightColors[dayIdx % highlightColors.length]);
    }

    steps.push({
      visualization: { type: 'array', elements: makeElements(weights, ids, hlFinal) },
      pointers: [],
      pseudocodeLine: 7,
      description: `매개변수 탐색 완료! 최소 적재 용량: ${low}, ${finalDays}일에 배송 가능합니다.`,
      comparisons,
      auxiliaryData: { answer: low, days: finalDays },
    });

    return steps;
  },
};
