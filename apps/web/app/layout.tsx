import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'VARE  Verifiable A.I. Reputation Engine',
  description: 'Reputation layer for AI agents, people, and content, anchored on the OriginTrail DKG.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-8">
          <header className="mb-8 flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-emerald-500" />
              <div>
                <div className="text-sm font-semibold tracking-wide text-emerald-400">VARE</div>
                <div className="text-xs text-slate-400">Verifiable A.I. Reputation Engine</div>
              </div>
            </div>
            <nav className="flex gap-4 text-sm text-slate-300">
              <a href="/" className="hover:text-emerald-400">
                Home
              </a>
              <a href="/demo" className="hover:text-emerald-400">
                Demo
              </a>
              <a href="/dashboard" className="hover:text-emerald-400">
                Dashboard
              </a>
              <a
                href="/api/mcp/v1/tools/vare.reputation.list.json"
                target="_blank"
                className="rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-slate-700 transition-colors"
              >
                Agent API
              </a>
            </nav>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
