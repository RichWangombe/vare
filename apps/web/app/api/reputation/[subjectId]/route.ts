import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../src/lib/prisma';

interface Params {
  params: {
    subjectId: string;
  };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const { subjectId } = params;

  const subject = await prisma.reputationSubject.findUnique({
    where: { id: subjectId },
    include: {
      scores: {
        take: 1,
        orderBy: { createdAt: 'desc' },
      },
      assets: {
        take: 1,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!subject) {
    return NextResponse.json({ error: 'Subject not found' }, { status: 404 });
  }

  const score = subject.scores[0] ?? null;
  const asset = subject.assets[0] ?? null;

  return NextResponse.json({
    subject: {
      id: subject.id,
      displayName: subject.displayName,
      type: subject.type,
      externalId: subject.externalId,
    },
    score,
    asset,
  });
}
