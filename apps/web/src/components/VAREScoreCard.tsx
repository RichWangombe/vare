import type { ReputationScoreResult } from '@vare/core';
import { VAREReputationBadge } from './VAREReputationBadge';

interface Props {
  subjectDisplayName: string;
  externalId?: string | null;
  score: ReputationScoreResult;
  assetUrl?: string;
}

export function VAREScoreCard({ subjectDisplayName, externalId, score, assetUrl }: Props) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wide text-slate-400">Subject</div>
          <div className="text-sm font-medium text-slate-50">{subjectDisplayName}</div>
          {externalId && (
            <div className="text-xs text-slate-400 break-all">{externalId}</div>
          )}
        </div>
        <VAREReputationBadge score={score.score} label={score.label} />
      </div>
      <div className="h-px bg-slate-800" />
      <div className="space-y-1 text-xs text-slate-300">
        <div className="flex items-center justify-between">
          <span>Overall score</span>
          <span className="font-semibold text-emerald-400">{score.score}/100</span>
        </div>
        <div className="text-slate-400">{score.rationale}</div>
        {assetUrl && assetUrl !== '#' ? (
          <a
            href={assetUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex text-xs font-medium text-emerald-400 hover:text-emerald-300"
          >
            View Knowledge Asset on DKG →
          </a>
        ) : assetUrl === '#' ? (
          <span className="inline-flex text-xs font-medium text-slate-500 cursor-default">
            Mock Knowledge Asset created (DKG node offline)
          </span>
        ) : null}
      </div>
    </div>
  );
}
