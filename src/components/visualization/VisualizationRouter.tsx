import { lazy, Suspense } from 'react';
import type { AlgorithmStep, AlgorithmDefinition } from '@/types/algorithm';

const ArrayVisualizer = lazy(() =>
  import('@/components/visualization/ArrayVisualizer').then(m => ({ default: m.ArrayVisualizer })),
);
const GraphVisualizer = lazy(() =>
  import('@/components/visualization/GraphVisualizer').then(m => ({ default: m.GraphVisualizer })),
);
const GridVisualizer = lazy(() =>
  import('@/components/visualization/GridVisualizer').then(m => ({ default: m.GridVisualizer })),
);
const StackQueueVisualizer = lazy(() =>
  import('@/components/visualization/StackQueueVisualizer').then(m => ({ default: m.StackQueueVisualizer })),
);
const HashMapVisualizer = lazy(() =>
  import('@/components/visualization/HashMapVisualizer').then(m => ({ default: m.HashMapVisualizer })),
);

interface VisualizationRouterProps {
  step: AlgorithmStep | null;
  definition: AlgorithmDefinition;
}

function VisualizerFallback() {
  return (
    <div className="flex h-full min-h-[200px] items-center justify-center">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        시각화 로딩 중...
      </div>
    </div>
  );
}

export function VisualizationRouter({
  step,
  definition: _definition,
}: VisualizationRouterProps) {
  if (!step) {
    return (
      <div className="flex h-full min-h-[200px] items-center justify-center">
        <p className="text-sm text-slate-500">
          입력 데이터를 설정하고 실행하면 시각화가 표시됩니다.
        </p>
      </div>
    );
  }

  const { visualization, pointers } = step;

  return (
    <Suspense fallback={<VisualizerFallback />}>
      {(() => {
        switch (visualization.type) {
          case 'array':
            return (
              <ArrayVisualizer
                elements={visualization.elements}
                pointers={pointers}
              />
            );
          case 'array-dual':
            return (
              <ArrayVisualizer
                elements={visualization.primary}
                auxiliary={visualization.auxiliary}
                pointers={pointers}
              />
            );
          case 'graph':
            return (
              <GraphVisualizer
                nodes={visualization.nodes}
                edges={visualization.edges}
                pointers={pointers}
              />
            );
          case 'grid':
            return (
              <GridVisualizer
                cells={visualization.cells}
                rows={visualization.rows}
                cols={visualization.cols}
                pointers={pointers}
              />
            );
          case 'stack-queue':
            return (
              <StackQueueVisualizer
                elements={visualization.elements}
                variant={visualization.variant}
                pointers={pointers}
              />
            );
          case 'hash-map':
            return (
              <HashMapVisualizer
                buckets={visualization.buckets}
                size={visualization.size}
                pointers={pointers}
              />
            );
          default:
            return (
              <div className="flex h-full min-h-[200px] items-center justify-center">
                <p className="text-sm text-slate-500">
                  지원하지 않는 시각화 유형입니다.
                </p>
              </div>
            );
        }
      })()}
    </Suspense>
  );
}
