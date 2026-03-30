import { motion, LayoutGroup } from 'framer-motion';
import { HIGHLIGHT_COLORS } from '@/constants/highlightColors';
import type { ArrayElementState, Pointer } from '@/types/algorithm';

interface ArrayVisualizerProps {
  elements: ArrayElementState[];
  pointers: Pointer[];
  auxiliary?: ArrayElementState[];
}

const springTransition = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 25,
};

const MAX_BAR_HEIGHT = 300;

function computeBarHeight(value: number, maxValue: number): number {
  if (maxValue === 0) return 20;
  return Math.max(20, (value / maxValue) * MAX_BAR_HEIGHT);
}

function BarRow({ elements, maxValue, groupId }: { elements: ArrayElementState[]; maxValue: number; groupId: string }) {
  return (
    <LayoutGroup id={groupId}>
      <div className="flex items-end justify-center gap-1 px-4" style={{ minHeight: MAX_BAR_HEIGHT + 40 }}>
        {elements.map((el) => {
          const height = computeBarHeight(el.value, maxValue);
          return (
            <motion.div
              key={el.id}
              layout
              transition={springTransition}
              className="flex flex-col items-center"
            >
              <span className="text-xs text-slate-300 mb-1 font-mono select-none">
                {el.value}
              </span>
              <motion.div
                layout
                transition={springTransition}
                className="rounded-t-sm min-w-[28px]"
                style={{
                  height,
                  width: Math.max(28, Math.min(56, 600 / elements.length)),
                  backgroundColor: HIGHLIGHT_COLORS[el.highlight],
                }}
              />
            </motion.div>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

function PointerRow({ pointers, elementCount }: { pointers: Pointer[]; elementCount: number }) {
  if (pointers.length === 0) return null;

  const barWidth = Math.max(28, Math.min(56, 600 / elementCount));
  const gap = 4; // matches gap-1 = 0.25rem = 4px

  return (
    <div className="relative px-4 mt-1" style={{ height: 32 }}>
      <div className="flex justify-center">
        <div className="relative" style={{ width: elementCount * (barWidth + gap) - gap }}>
          {pointers.map((ptr) => {
            const left = ptr.index * (barWidth + gap) + barWidth / 2;
            return (
              <div
                key={ptr.name}
                className="absolute flex flex-col items-center"
                style={{
                  left,
                  transform: 'translateX(-50%)',
                }}
              >
                <div
                  className="w-0 h-0"
                  style={{
                    borderLeft: '6px solid transparent',
                    borderRight: '6px solid transparent',
                    borderBottom: `8px solid ${ptr.color}`,
                  }}
                />
                <span
                  className="text-[10px] font-bold whitespace-nowrap select-none"
                  style={{ color: ptr.color }}
                >
                  {ptr.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ArrayVisualizer({ elements, pointers, auxiliary }: ArrayVisualizerProps) {
  const allValues = [
    ...elements.map((e) => e.value),
    ...(auxiliary?.map((e) => e.value) ?? []),
  ];
  const maxValue = Math.max(...allValues, 1);

  return (
    <div className="bg-slate-900 rounded-xl p-6 w-full">
      <BarRow elements={elements} maxValue={maxValue} groupId="primary" />
      <PointerRow pointers={pointers} elementCount={elements.length} />
      {auxiliary && auxiliary.length > 0 && (
        <>
          <div className="text-xs text-slate-500 text-center mt-4 mb-2 select-none">보조 배열</div>
          <BarRow elements={auxiliary} maxValue={maxValue} groupId="auxiliary" />
        </>
      )}
    </div>
  );
}
