import { motion, AnimatePresence } from 'framer-motion';
import { HIGHLIGHT_COLORS } from '@/constants/highlightColors';
import type { StackQueueElementState } from '@/types/algorithm';

interface StackQueueVisualizerProps {
  elements: StackQueueElementState[];
  variant: 'stack' | 'queue';
}

const enterExit = {
  initial: { scale: 0, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0, opacity: 0 },
};

const springTransition = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 25,
};

export function StackQueueVisualizer({ elements, variant }: StackQueueVisualizerProps) {
  if (variant === 'stack') {
    return <StackLayout elements={elements} />;
  }
  return <QueueLayout elements={elements} />;
}

function StackLayout({ elements }: { elements: StackQueueElementState[] }) {
  // Display newest on top (elements array: index 0 = bottom, last = top)
  const reversed = [...elements].reverse();

  return (
    <div className="bg-slate-900 rounded-xl p-6 w-full">
      <div className="flex flex-col items-center gap-1 min-h-[300px] justify-end">
        {/* TOP label */}
        {elements.length > 0 && (
          <div className="text-xs font-bold text-blue-400 mb-1 select-none">TOP</div>
        )}

        <AnimatePresence mode="popLayout">
          {reversed.map((el) => (
            <motion.div
              key={el.id}
              layout
              {...enterExit}
              transition={springTransition}
              className="flex items-center justify-center rounded-md border border-slate-700 font-mono text-sm font-bold select-none"
              style={{
                width: 80,
                height: 44,
                backgroundColor: HIGHLIGHT_COLORS[el.highlight],
                color: '#f1f5f9',
              }}
            >
              {el.value}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* BOTTOM label */}
        {elements.length > 0 && (
          <div className="text-xs font-bold text-slate-500 mt-1 select-none">BOTTOM</div>
        )}

        {elements.length === 0 && (
          <div className="text-sm text-slate-500 select-none">Empty Stack</div>
        )}
      </div>
    </div>
  );
}

function QueueLayout({ elements }: { elements: StackQueueElementState[] }) {
  return (
    <div className="bg-slate-900 rounded-xl p-6 w-full">
      <div className="flex flex-col items-center min-h-[200px] justify-center">
        <div className="flex items-center gap-1">
          {/* FRONT label */}
          {elements.length > 0 && (
            <div className="text-xs font-bold text-blue-400 mr-2 select-none">FRONT</div>
          )}

          <AnimatePresence mode="popLayout">
            {elements.map((el) => (
              <motion.div
                key={el.id}
                layout
                {...enterExit}
                transition={springTransition}
                className="flex items-center justify-center rounded-md border border-slate-700 font-mono text-sm font-bold select-none"
                style={{
                  width: 60,
                  height: 44,
                  backgroundColor: HIGHLIGHT_COLORS[el.highlight],
                  color: '#f1f5f9',
                }}
              >
                {el.value}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* REAR label */}
          {elements.length > 0 && (
            <div className="text-xs font-bold text-slate-500 ml-2 select-none">REAR</div>
          )}
        </div>

        {elements.length === 0 && (
          <div className="text-sm text-slate-500 select-none">Empty Queue</div>
        )}
      </div>
    </div>
  );
}
