import { motion } from 'framer-motion';
import { HIGHLIGHT_COLORS } from '@/constants/highlightColors';
import type { HashMapBucketState } from '@/types/algorithm';

interface HashMapVisualizerProps {
  buckets: HashMapBucketState[];
  size: number;
}

const cellTransition = { duration: 0.3, ease: 'easeInOut' as const };

export function HashMapVisualizer({ buckets }: HashMapVisualizerProps) {
  return (
    <div className="bg-slate-900 rounded-xl p-6 w-full overflow-auto">
      <div className="flex flex-col gap-2 min-w-[300px]">
        {buckets.map((bucket) => (
          <div key={bucket.index} className="flex items-center gap-2">
            {/* Bucket index label */}
            <motion.div
              className="flex items-center justify-center rounded-md font-mono text-xs font-bold select-none shrink-0"
              style={{
                width: 40,
                height: 36,
                color: '#f1f5f9',
              }}
              animate={{
                backgroundColor: HIGHLIGHT_COLORS[bucket.highlight],
              }}
              transition={cellTransition}
            >
              [{bucket.index}]
            </motion.div>

            {/* Arrow */}
            <div className="text-slate-600 select-none shrink-0">&rarr;</div>

            {/* Chain of entries */}
            <div className="flex items-center gap-1 flex-wrap">
              {bucket.entries.length === 0 && (
                <span className="text-xs text-slate-600 italic select-none">null</span>
              )}
              {bucket.entries.map((entry, entryIdx) => (
                <div key={`${bucket.index}-${entryIdx}`} className="flex items-center gap-1">
                  {entryIdx > 0 && (
                    <div className="text-slate-600 select-none text-xs">&rarr;</div>
                  )}
                  <motion.div
                    className="flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 font-mono text-xs font-bold select-none"
                    animate={{
                      backgroundColor: HIGHLIGHT_COLORS[entry.highlight],
                      scale: entry.highlight === 'active' || entry.highlight === 'current' ? [1, 1.05, 1] : 1,
                    }}
                    transition={cellTransition}
                    style={{ color: '#f1f5f9' }}
                  >
                    <span className="text-blue-300">{entry.key}</span>
                    <span className="text-slate-500">:</span>
                    <span>{entry.value}</span>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
