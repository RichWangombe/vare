import {
  computeReputationScore,
  type ReputationScoreResult,
  type ReputationSignal,
  type ReputationSubjectType,
} from '@vare/core';
import { prisma } from './prisma';
import { ReputationSubjectType as PrismaSubjectType } from '@prisma/client';

export interface ScoreRequestInput {
  subjectType: ReputationSubjectType;
  urlOrHandle?: string;
  contentSnippet?: string;
  displayName?: string;
}

export interface ScoreAndPersistResult {
  subject: {
    id: string;
    displayName: string;
    type: PrismaSubjectType;
    externalId: string | null;
  };
  scoreResult: ReputationScoreResult;
  scoreRecordId: string;
  signals: ReputationSignal[];
}

export function buildSignals(input: ScoreRequestInput): ReputationSignal[] {
  const signals: ReputationSignal[] = [];
  const hasUrl = !!input.urlOrHandle;
  const snippetLength = input.contentSnippet?.trim().length ?? 0;

  signals.push({
    name: 'dkg_subject_resolvability',
    weight: 0.3,
    value: hasUrl ? 1 : 0.4,
    description: hasUrl
      ? 'Subject has a canonical URL/handle that can be turned into a stable DKG subject IRI.'
      : 'No canonical URL/handle provided; harder to treat as a first-class subject in the DKG.',
  });

  signals.push({
    name: 'provenance_surface',
    weight: 0.3,
    value: snippetLength > 400 ? 1 : snippetLength > 80 ? 0.8 : snippetLength > 0 ? 0.5 : 0.1,
    description:
      snippetLength > 0
        ? 'Rich textual context available to hash and store as provenance on the Knowledge Asset.'
        : 'Little to no textual context; weaker provenance surface for the Knowledge Asset.',
  });

  const hasReferenceKeywords =
    (input.contentSnippet ?? '')
      .toLowerCase()
      .match(/https?:\/\/|arxiv|doi|wikipedia|github/) !== null;

  signals.push({
    name: 'reference_surface',
    weight: 0.2,
    value: hasReferenceKeywords ? 0.9 : hasUrl ? 0.6 : 0.3,
    description: hasReferenceKeywords
      ? 'Content references external resources (URLs, arXiv, DOI, Wikipedia, GitHub), improving graph connectivity.'
      : 'Few obvious reference hooks; the asset will be more isolated in the graph.',
  });

  signals.push({
    name: 'multi_agent_consensus_prior',
    weight: 0.2,
    value: input.subjectType === 'agent' || input.subjectType === 'org' ? 0.65 : 0.6,
    description:
      'Stub for future multi-agent consensus and cross-asset voting on this subject within the DKG.',
  });

  return signals;
}

export async function scoreAndPersistSubject(input: ScoreRequestInput): Promise<ScoreAndPersistResult> {
  const signals = buildSignals(input);
  const scoreResult = computeReputationScore({ subjectType: input.subjectType, signals });

  const prismaType = mapSubjectTypeToPrisma(input.subjectType);
  const externalId = input.urlOrHandle ?? null;
  const displayName = input.displayName ?? externalId ?? 'Unnamed subject';

  let subject = await prisma.reputationSubject.findFirst({
    where: {
      type: prismaType,
      externalId,
    },
  });

  if (!subject) {
    subject = await prisma.reputationSubject.create({
      data: {
        type: prismaType,
        externalId,
        displayName,
      },
    });
  } else if (displayName && subject.displayName !== displayName) {
    subject = await prisma.reputationSubject.update({
      where: { id: subject.id },
      data: { displayName },
    });
  }

  const scoreRecord = await prisma.reputationScore.create({
    data: {
      subjectId: subject.id,
      score: scoreResult.score,
      label: scoreResult.label,
      signals,
    },
  });

  return {
    subject: {
      id: subject.id,
      displayName: subject.displayName,
      type: subject.type,
      externalId: subject.externalId,
    },
    scoreResult,
    scoreRecordId: scoreRecord.id,
    signals,
  };
}

function mapSubjectTypeToPrisma(type: ReputationSubjectType): PrismaSubjectType {
  switch (type) {
    case 'agent':
      return PrismaSubjectType.AGENT;
    case 'person':
      return PrismaSubjectType.PERSON;
    case 'content':
      return PrismaSubjectType.CONTENT;
    case 'org':
      return PrismaSubjectType.ORG;
    default:
      return PrismaSubjectType.CONTENT;
  }
}
