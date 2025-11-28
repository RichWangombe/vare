import type { ReputationSignal } from '@vare/core';

export interface PublishKnowledgeAssetInput {
  subjectId: string;
  subjectType: string;
  score: number;
  label: string;
  signals: ReputationSignal[];
}

export interface PublishKnowledgeAssetOptions {
  externalId?: string;
  displayName?: string;
  hashOfInput?: string;
}

export interface PublishKnowledgeAssetResult {
  assetId: string;
  assetUrl: string;
}

export interface VareReputationAsset {
  '@context': string | string[];
  '@id': string;
  '@type': string;
  subject: {
    '@id': string;
    type: string;
    externalId?: string;
    displayName?: string;
  };
  score: {
    value: number;
    label: string;
  };
  signals: ReputationSignal[];
  provenance: {
    createdAt: string;
    app: string;
    version: string;
    hashOfInput?: string;
  };
}
