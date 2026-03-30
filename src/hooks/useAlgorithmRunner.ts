import { useState, useCallback, useRef, useEffect } from 'react';
import type { AlgorithmDefinition, AlgorithmStep } from '@/types/algorithm';

export interface UseAlgorithmRunnerReturn {
  steps: AlgorithmStep[];
  error: string | null;
  run: (input: string) => void;
}

export function useAlgorithmRunner(
  definition: AlgorithmDefinition | undefined,
): UseAlgorithmRunnerReturn {
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [error, setError] = useState<string | null>(null);
  const prevDefId = useRef<string | undefined>(undefined);

  const run = useCallback(
    (input: string) => {
      if (!definition) {
        setError('알고리즘 정의가 없습니다.');
        setSteps([]);
        return;
      }

      setError(null);

      try {
        const parsed = definition.parseInput(input);
        const validationError = definition.validateInput(parsed);

        if (validationError) {
          setError(validationError);
          setSteps([]);
          return;
        }

        const generatedSteps = definition.generateSteps(input);
        setSteps(generatedSteps);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : '입력 처리 중 오류가 발생했습니다.';
        setError(message);
        setSteps([]);
      }
    },
    [definition],
  );

  // Reset when definition changes
  useEffect(() => {
    if (definition && definition.id !== prevDefId.current) {
      prevDefId.current = definition.id;
      setSteps([]);
      setError(null);
    }
  }, [definition]);

  return { steps, error, run };
}
