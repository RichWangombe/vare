import { prisma } from '../../src/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const scores = await prisma.reputationScore.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    include: {
      subject: {
        include: {
          assets: {
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
        },
      },
    },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Recent scores</h1>
      <p className="text-sm text-slate-300">
        Latest reputation scores computed by VARE, with links to their corresponding Knowledge Assets on the
        OriginTrail DKG.
      </p>
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
        <table className="min-w-full text-left text-xs text-slate-200">
          <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-3 py-2">Subject</th>
              <th className="px-3 py-2">Type</th>
              <th className="px-3 py-2">Score</th>
              <th className="px-3 py-2">Label</th>
              <th className="px-3 py-2">Created</th>
              <th className="px-3 py-2">DKG asset</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((score) => {
              const asset = score.subject.assets[0];
              return (
                <tr key={score.id} className="border-t border-slate-800/80 hover:bg-slate-900/60">
                  <td className="px-3 py-2 align-top">
                    <div className="font-medium text-slate-50">{score.subject.displayName}</div>
                    {score.subject.externalId && (
                      <div className="text-[11px] text-slate-400 break-all">{score.subject.externalId}</div>
                    )}
                  </td>
                  <td className="px-3 py-2 align-top text-[11px] text-slate-300">{score.subject.type}</td>
                  <td className="px-3 py-2 align-top text-[11px] text-emerald-300">{score.score.toFixed(0)}</td>
                  <td className="px-3 py-2 align-top text-[11px] text-slate-200">{score.label}</td>
                  <td className="px-3 py-2 align-top text-[11px] text-slate-400">
                    {new Date(score.createdAt).toLocaleString()}
                  </td>
                  <td className="px-3 py-2 align-top text-[11px]">
                    {asset ? (
                      <a
                        href={asset.assetUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-400 hover:text-emerald-300"
                      >
                        View on DKG →
                      </a>
                    ) : (
                      <span className="text-slate-500">Not published</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {scores.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-xs text-slate-500">
                  No scores yet. Run the demo to mint your first reputation asset.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
