'use client';

import { useState } from 'react';
import type { ReputationScoreResult, ReputationSubjectType } from '@vare/core';
import { VAREScoreCard } from '../../src/components/VAREScoreCard';
import { VARESignalList } from '../../src/components/VARESignalList';

 type SubjectType = ReputationSubjectType;

interface DemoResult {
  subject: {
    id: string;
    displayName: string;
    type: string;
    externalId: string | null;
  };
  score: ReputationScoreResult;
  asset?: {
    id: string;
    assetId: string;
    assetUrl: string;
  };
}

export default function DemoPage() {
  const [subjectType, setSubjectType] = useState<SubjectType>('content');
  const [urlOrHandle, setUrlOrHandle] = useState('');
  const [contentSnippet, setContentSnippet] = useState('');
  const [displayName, setDisplayName] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DemoResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/reputation/score-and-publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subjectType, urlOrHandle, contentSnippet, displayName }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to score subject');
      }

      const json = (await res.json()) as DemoResult;
      setResult(json);
    } catch (err: any) {
      setError(err.message ?? 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Interactive demo</h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Submit a subject and VARE will compute a transparent reputation score, persist it in Postgres, mint a
          Knowledge Asset on the OriginTrail DKG, and return a verifiable reputation object.
        </p>
      </section>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="space-y-1 text-xs">
            <label className="block text-slate-300">Subject type</label>
            <select
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
              value={subjectType}
              onChange={(e) => setSubjectType(e.target.value as SubjectType)}
            >
              <option value="agent">Agent</option>
              <option value="person">Person</option>
              <option value="content">Content</option>
              <option value="org">Org</option>
            </select>
          </div>

          <div className="space-y-1 text-xs">
            <label className="block text-slate-300">URL or handle</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
              placeholder="https://example.com/post or @handle"
              value={urlOrHandle}
              onChange={(e) => setUrlOrHandle(e.target.value)}
            />
          </div>

          <div className="space-y-1 text-xs">
            <label className="block text-slate-300">Display name (optional)</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
              placeholder="What should we call this subject?"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div className="space-y-1 text-xs">
            <label className="block text-slate-300">Content snippet (optional)</label>
            <textarea
              className="mt-1 h-32 w-full resize-none rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
              placeholder="Paste a short snippet of the content or description of the subject."
              value={contentSnippet}
              onChange={(e) => setContentSnippet(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-md bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {loading ? 'Scoring…' : 'Score and publish to DKG'}
          </button>

          {error && <p className="text-xs text-rose-400">{error}</p>}
        </form>

        <div className="space-y-4">
          {!result && !loading && (
            <p className="text-xs text-slate-400">
              Run a score to see a Reputation Card, signal breakdown, and a link to the minted Knowledge Asset on the
              DKG.
            </p>
          )}

          {result && (
            <div className="space-y-4">
              <VAREScoreCard
                subjectDisplayName={result.subject.displayName}
                externalId={result.subject.externalId}
                score={result.score}
                assetUrl={result.asset?.assetUrl}
              />
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-200">Signals</div>
                <VARESignalList signals={result.score.signals} />
              </div>
              {result.subject.id && (
                <div className="space-y-1 text-[11px] text-slate-400">
                  <div className="font-semibold text-slate-200">Embed badge</div>
                  <code className="block overflow-x-auto rounded bg-slate-950/80 px-2 py-1">
                    {`<img src="/api/public/badge/${result.subject.id}.svg" alt="VARE Reputation Score" />`}
                  </code>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
