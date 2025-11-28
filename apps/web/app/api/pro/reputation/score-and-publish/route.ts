import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import type { ReputationSubjectType } from '@vare/core';
import { scoreAndPersistSubject } from '../../../../../src/lib/reputation';
import { publishReputationKnowledgeAsset } from '@vare/dkg-client';
import { prisma } from '../../../../../src/lib/prisma';
import { buildX402Challenge, verifyPaymentFromRequest } from '@vare/x402-client';

const BodySchema = z.object({
  subjectType: z.enum(['agent', 'person', 'content', 'org']),
  urlOrHandle: z.string().optional(),
  contentSnippet: z.string().optional(),
  displayName: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const paid = await verifyPaymentFromRequest(req);

  if (!paid) {
    const challenge = buildX402Challenge(
      'VARE Pro: high-rate reputation scoring and DKG publishing with richer breakdowns.',
    );

    return new NextResponse(
      JSON.stringify({
        error: 'Payment required',
        description: challenge.description,
        priceCents: challenge.priceCents,
        asset: challenge.asset,
      }),
      {
        status: 402,
        headers: {
          'Content-Type': 'application/json',
          ...challenge.headers,
        },
      },
    );
  }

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

  const assetRecord = await prisma.knowledgeAsset.create({
    data: {
      subjectId: result.subject.id,
      dkgAssetId: asset.assetId,
      assetUrl: asset.assetUrl,
    },
  });

  return NextResponse.json({
    subject: result.subject,
    score: result.scoreResult,
    asset: {
      id: assetRecord.id,
      assetId: asset.assetId,
      assetUrl: asset.assetUrl,
    },
  });
}
