import type { ComplexityInfo as ComplexityInfoType } from '@/types/algorithm';

interface ComplexityInfoProps {
  complexity: ComplexityInfoType;
}

export function ComplexityInfo({ complexity }: ComplexityInfoProps) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-slate-300">복잡도</h3>

      {/* Time complexity */}
      <div className="mb-3">
        <h4 className="mb-1.5 text-xs font-medium text-slate-500">
          시간 복잡도
        </h4>
        <div className="grid grid-cols-3 gap-2">
          <ComplexityBadge label="최선" value={complexity.time.best} />
          <ComplexityBadge label="평균" value={complexity.time.average} />
          <ComplexityBadge label="최악" value={complexity.time.worst} />
        </div>
      </div>

      {/* Space complexity */}
      <div>
        <h4 className="mb-1.5 text-xs font-medium text-slate-500">
          공간 복잡도
        </h4>
        <div className="grid grid-cols-3 gap-2">
          <ComplexityBadge label="" value={complexity.space} />
        </div>
      </div>
    </div>
  );
}

/* ── Internal badge component ── */

function ComplexityBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-center">
      {label && (
        <p className="text-[10px] leading-tight text-slate-500">{label}</p>
      )}
      <p className="font-mono text-xs font-medium text-slate-200">{value}</p>
    </div>
  );
}
