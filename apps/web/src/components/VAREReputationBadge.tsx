interface Props {
  score: number;
  label: string;
}

export function VAREReputationBadge({ score, label }: Props) {
  const color = score >= 70 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50' : score >= 40
    ? 'bg-amber-500/10 text-amber-300 border-amber-500/40'
    : 'bg-rose-500/10 text-rose-300 border-rose-500/40';

  return (
    <div
      className={`inline-flex flex-col items-end rounded-lg border px-3 py-1.5 text-xs font-medium ${color}`}
    >
      <span className="text-[10px] uppercase tracking-wide text-slate-300/70">VARE score</span>
      <span className="text-sm leading-none">{score}/100 · {label}</span>
    </div>
  );
}
