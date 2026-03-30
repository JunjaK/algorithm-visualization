import { motion } from 'framer-motion';
import { HIGHLIGHT_COLORS } from '@/constants/highlightColors';
import type { GridCellState } from '@/types/algorithm';

interface GridVisualizerProps {
  cells: GridCellState[][];
  rows: number;
  cols: number;
}

const cellTransition = { duration: 0.3, ease: 'easeInOut' as const };

export function GridVisualizer({ cells, rows, cols }: GridVisualizerProps) {
  // Adapt cell size based on grid dimensions
  const cellSize = Math.max(36, Math.min(50, 400 / Math.max(rows, cols)));

  return (
    <div className="bg-slate-900 rounded-xl p-6 w-full overflow-auto">
      <div
        className="mx-auto"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
          gap: 2,
          width: 'fit-content',
        }}
      >
        {cells.flat().map((cell) => {
          const isQueen = cell.value === '\u265B';
          return (
            <motion.div
              key={`${cell.row}-${cell.col}`}
              className="flex items-center justify-center rounded-sm select-none font-mono"
              style={{
                width: cellSize,
                height: cellSize,
                fontSize: isQueen ? cellSize * 0.55 : cellSize * 0.35,
                fontWeight: isQueen ? 'normal' : 'bold',
              }}
              animate={{
                backgroundColor: HIGHLIGHT_COLORS[cell.highlight],
                scale: cell.highlight === 'active' || cell.highlight === 'current' ? [1, 1.05, 1] : 1,
              }}
              transition={cellTransition}
            >
              <span className="text-slate-100">
                {cell.value === 0 || cell.value === '' ? '' : cell.value}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
