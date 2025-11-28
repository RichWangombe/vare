import type { ReputationSignal } from '@vare/core';

export function VARESignalList({ signals }: { signals: ReputationSignal[] }) {
  if (!signals || signals.length === 0) {
    return <p className="text-xs text-slate-400">No signals recorded for this subject yet.</p>;
  }

  return (
    <ul className="space-y-2 text-xs text-slate-200">
      {signals.map((signal) => (
        <li
          key={signal.name}
          className="flex items-start justify-between gap-3 rounded border border-slate-800 bg-slate-950/60 px-3 py-2"
        >
          <div className="space-y-0.5">
            <div className="font-medium text-slate-100">{signal.name}</div>
            {signal.description && <div className="text-[11px] text-slate-400">{signal.description}</div>}
          </div>
          <div className="flex flex-col items-end text-[11px] text-slate-400">
            <span>weight: {(signal.weight * 100).toFixed(0)}%</span>
            <span>value: {(signal.value * 100).toFixed(0)}%</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
