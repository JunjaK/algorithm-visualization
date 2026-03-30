import { AnimatePresence, motion } from 'framer-motion';
import type { AlgorithmStep } from '@/types/algorithm';

interface StepInfoProps {
  step: AlgorithmStep | null;
  stepIndex: number;
}

export function StepInfo({ step, stepIndex }: StepInfoProps) {
  if (!step) {
    return (
      <div>
        <h3 className="mb-3 text-sm font-semibold text-slate-300">
          단계 정보
        </h3>
        <p className="text-sm text-slate-500">
          실행 버튼을 눌러 알고리즘을 시작하세요.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-slate-300">단계 정보</h3>

      {/* Step description with animation */}
      <AnimatePresence mode="wait">
        <motion.p
          key={stepIndex}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
          className="text-sm leading-relaxed text-slate-200"
        >
          {step.description}
        </motion.p>
      </AnimatePresence>

      {/* Counters */}
      {(step.comparisons !== undefined || step.swaps !== undefined) && (
        <div className="mt-3 flex gap-4">
          {step.comparisons !== undefined && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">비교 횟수</span>
              <motion.span
                key={`cmp-${step.comparisons}`}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                className="rounded bg-slate-800 px-2 py-0.5 font-mono text-sm font-medium tabular-nums text-yellow-400"
              >
                {step.comparisons}
              </motion.span>
            </div>
          )}
          {step.swaps !== undefined && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">교환 횟수</span>
              <motion.span
                key={`swp-${step.swaps}`}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                className="rounded bg-slate-800 px-2 py-0.5 font-mono text-sm font-medium tabular-nums text-red-400"
              >
                {step.swaps}
              </motion.span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
