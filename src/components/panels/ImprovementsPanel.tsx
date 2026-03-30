import type { ImprovementInfo } from '@/types/algorithm';

interface ImprovementsPanelProps {
  improvements: ImprovementInfo[];
}

export function ImprovementsPanel({ improvements }: ImprovementsPanelProps) {
  if (improvements.length === 0) return null;

  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-slate-300">
        개선된 알고리즘
      </h3>
      <div className="space-y-2">
        {improvements.map((imp, i) => (
          <div
            key={i}
            className="rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-2"
          >
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs font-semibold text-slate-200">
                {imp.name}
              </span>
              <span className="text-[10px] text-slate-500">{imp.nameEn}</span>
            </div>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
              {imp.description}
            </p>
            {imp.complexity && (
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                {imp.complexity.time && (
                  <span className="text-[10px] text-slate-500">
                    시간: <span className="font-mono text-emerald-400/80">{imp.complexity.time.average || imp.complexity.time.worst}</span>
                  </span>
                )}
                {imp.complexity.space && (
                  <span className="text-[10px] text-slate-500">
                    공간: <span className="font-mono text-emerald-400/80">{imp.complexity.space}</span>
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
