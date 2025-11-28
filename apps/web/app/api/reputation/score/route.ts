import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import type { ReputationSubjectType } from '@vare/core';
import { scoreAndPersistSubject } from '../../../../src/lib/reputation';

const BodySchema = z.object({
  subjectType: z.enum(['agent', 'person', 'content', 'org']),
  urlOrHandle: z.string().optional(),
  contentSnippet: z.string().optional(),
  displayName: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const json = await req.json();
  const parsed = BodySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request body', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { subjectType, urlOrHandle, contentSnippet, displayName } = parsed.data;

  const result = await scoreAndPersistSubject({
    subjectType: subjectType as ReputationSubjectType,
    urlOrHandle,
    contentSnippet,
    displayName,
  });

  return NextResponse.json({
    subject: result.subject,
    score: result.scoreResult,
  });
}
