import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { PseudocodeLine } from '@/types/algorithm';

interface PseudocodePanelProps {
  pseudocode: PseudocodeLine[];
  activeLine: number;
}

export function PseudocodePanel({
  pseudocode,
  activeLine,
}: PseudocodePanelProps) {
  const activeRef = useRef<HTMLDivElement>(null);

  // Auto-scroll active line into view
  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [activeLine]);

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-slate-300">의사코드</h3>
      <div className="max-h-64 overflow-y-auto scrollbar-thin">
        <div className="font-mono text-sm leading-relaxed">
          {pseudocode.map((line, index) => {
            const isActive = index === activeLine;

            return (
              <div
                key={index}
                ref={isActive ? activeRef : undefined}
                className="relative"
              >
                {/* Active line highlight */}
                {isActive && (
                  <motion.div
                    className="absolute inset-0 rounded-r border-l-2 border-blue-500 bg-blue-500/15"
                    layoutId="pseudocode-highlight"
                    transition={{
                      type: 'spring',
                      stiffness: 500,
                      damping: 35,
                    }}
                  />
                )}

                <div
                  className={`relative flex items-baseline gap-3 px-2 py-0.5 ${
                    isActive ? 'text-slate-100' : 'text-slate-400'
                  }`}
                  style={{
                    paddingLeft: `${line.indentation * 1.5 + 0.5}rem`,
                  }}
                >
                  {/* Line number */}
                  <span className="w-5 shrink-0 text-right text-xs text-slate-600 select-none">
                    {index + 1}
                  </span>

                  {/* Code text */}
                  <span className="whitespace-pre-wrap">{line.code}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
