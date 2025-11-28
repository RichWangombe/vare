import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import type { ReputationSubjectType } from '@vare/core';
import { scoreAndPersistSubject } from '../../../../../../src/lib/reputation';
import { publishReputationKnowledgeAsset } from '@vare/dkg-client';
import { prisma } from '../../../../../../src/lib/prisma';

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

  const asset = await publishReputationKnowledgeAsset(
    {
      subjectId: result.subject.id,
      subjectType,
      score: result.scoreResult.score,
      label: result.scoreResult.label,
      signals: result.signals,
    },
    {
      externalId: result.subject.externalId ?? undefined,
      displayName: result.subject.displayName,
    },
  );

  await prisma.knowledgeAsset.create({
    data: {
      subjectId: result.subject.id,
      dkgAssetId: asset.assetId,
      assetUrl: asset.assetUrl,
    },
  });

  return NextResponse.json({
    subject: {
      id: result.subject.id,
      displayName: result.subject.displayName,
      type: result.subject.type,
      externalId: result.subject.externalId,
    },
    score: result.scoreResult.score,
    label: result.scoreResult.label,
    assetUrl: asset.assetUrl,
  });
}
