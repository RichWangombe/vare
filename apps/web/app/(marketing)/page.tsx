export default function LandingPage() {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <p className="inline-flex rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          Scaling Trust in the Age of AI  OriginTrail x Polkadot Hackathon
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
          VARE  Verifiable A.I. Reputation Engine
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Paste a URL, handle, or agent ID. VARE computes a transparent reputation score, mints a Knowledge
          Asset on the OriginTrail Decentralized Knowledge Graph, and exposes it to agents via simple APIs and
          MCP-style tools.
        </p>
        <div className="flex flex-wrap gap-3 text-sm">
          <a
            href="/demo"
            className="inline-flex items-center justify-center rounded-md bg-emerald-500 px-4 py-2 font-medium text-slate-950 shadow-sm hover:bg-emerald-400"
          >
            Try the demo
          </a>
          <a
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-md border border-slate-700 px-4 py-2 font-medium text-slate-100 hover:border-slate-500"
          >
            View dashboard
          </a>
        </div>
      </section>
      <section className="grid gap-6 md:grid-cols-3 text-sm text-slate-300">
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
          <h2 className="mb-2 text-sm font-semibold text-slate-100">Agent layer</h2>
          <p>
            Next.js route handlers expose REST + MCP-style tools so AI agents can score and look up subjects via
            HTTP.
          </p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
          <h2 className="mb-2 text-sm font-semibold text-slate-100">Knowledge layer (DKG)</h2>
          <p>
            Each score is minted as a JSON-LD Knowledge Asset on the OriginTrail DKG, with provenance and hashes
            for verifiable reputation.
          </p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
          <h2 className="mb-2 text-sm font-semibold text-slate-100">Trust & payments (x402)</h2>
          <p>
            Pro endpoints demonstrate x402-style micropayment gating via HTTP 402 + x402 headers for richer,
            higher-rate reputation access.
          </p>
        </div>
      </section>
    </div>
  );
}
