import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { AlgorithmStep } from '@/types/algorithm';

interface StepInfoProps {
  steps: AlgorithmStep[];
  currentStepIndex: number;
}

export function StepInfo({ steps, currentStepIndex }: StepInfoProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to current step
  useEffect(() => {
    if (scrollRef.current) {
      const activeEl = scrollRef.current.querySelector('[data-active="true"]');
      activeEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentStepIndex]);

  if (steps.length === 0) {
    return (
      <div>
        <h3 className="mb-3 text-sm font-semibold text-slate-300">
          실행 히스토리
        </h3>
        <p className="text-sm text-slate-500">
          실행 버튼을 눌러 알고리즘을 시작하세요.
        </p>
      </div>
    );
  }

  const currentStep = steps[currentStepIndex];

  return (
    <div className="flex flex-col">
      <h3 className="mb-2 text-sm font-semibold text-slate-300">
        실행 히스토리
      </h3>

      {/* Counters */}
      {currentStep && (currentStep.comparisons !== undefined || currentStep.swaps !== undefined) && (
        <div className="mb-2 flex gap-3">
          {currentStep.comparisons !== undefined && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-500">비교</span>
              <motion.span
                key={`cmp-${currentStep.comparisons}`}
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs font-medium tabular-nums text-yellow-400"
              >
                {currentStep.comparisons}
              </motion.span>
            </div>
          )}
          {currentStep.swaps !== undefined && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-500">교환</span>
              <motion.span
                key={`swp-${currentStep.swaps}`}
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs font-medium tabular-nums text-red-400"
              >
                {currentStep.swaps}
              </motion.span>
            </div>
          )}
        </div>
      )}

      {/* History log */}
      <div
        ref={scrollRef}
        className="max-h-[200px] space-y-0.5 overflow-y-auto rounded-lg bg-slate-950/50 p-2 scrollbar-thin"
      >
        {steps.slice(0, currentStepIndex + 1).map((step, i) => (
          <div
            key={i}
            data-active={i === currentStepIndex}
            className={`flex gap-2 rounded px-2 py-1 text-xs transition-colors ${
              i === currentStepIndex
                ? 'bg-blue-500/15 text-blue-300'
                : i < currentStepIndex
                  ? 'text-slate-500'
                  : 'text-slate-600'
            }`}
          >
            <span className="shrink-0 font-mono tabular-nums text-slate-600">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className={i === currentStepIndex ? 'font-medium' : ''}>
              {step.description}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
