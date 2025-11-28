import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    tools: [
      {
        name: 'vare.reputation.score_and_publish',
        description:
          'Score a subject with VARE and publish a reputation Knowledge Asset to the OriginTrail DKG. Requires x402 micropayment token for execution.',
        inputSchema: {
          type: 'object',
          properties: {
            subjectType: {
              type: 'string',
              enum: ['agent', 'person', 'content', 'org'],
            },
            urlOrHandle: {
              type: 'string',
              description: 'Canonical URL or handle for the subject.',
            },
            contentSnippet: {
              type: 'string',
              description: 'Optional text snippet or description used for scoring.',
            },
            displayName: {
              type: 'string',
              description: 'Human-readable display name for the subject.',
            },
          },
          required: ['subjectType'],
        },
      },
    ],
  });
}
