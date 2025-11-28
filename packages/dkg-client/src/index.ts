import { hashReputationInput } from '@vare/core';
import type {
  PublishKnowledgeAssetInput,
  PublishKnowledgeAssetOptions,
  PublishKnowledgeAssetResult,
  VareReputationAsset,
} from './types';

function getDkgBaseUrl(): string | null {
  return process.env.DKG_EDGE_NODE_URL ?? null;
}

function getDkgApiKey(): string | null {
  return process.env.DKG_API_KEY ?? null;
}

export async function publishReputationKnowledgeAsset(
  input: PublishKnowledgeAssetInput,
  options: PublishKnowledgeAssetOptions = {},
): Promise<PublishKnowledgeAssetResult> {
  const baseUrl = getDkgBaseUrl();

  const asset: VareReputationAsset = {
    '@context': 'https://schema.origintrail.io/vare/reputation/v1',
    '@id': `urn:vare:reputation:${input.subjectId}:${Date.now()}`,
    '@type': 'VAREReputationAsset',
    subject: {
      '@id': `urn:vare:subject:${input.subjectId}`,
      type: input.subjectType,
      externalId: options.externalId,
      displayName: options.displayName,
    },
    score: {
      value: input.score,
      label: input.label,
    },
    signals: input.signals,
    provenance: {
      createdAt: new Date().toISOString(),
      app: 'VARE',
      version: 'vare-v1',
      hashOfInput: options.hashOfInput ?? hashReputationInput({
        subjectId: input.subjectId,
        score: input.score,
        signals: input.signals,
      }),
    },
  };

  // If no DKG is configured, return a mock result so the demo still works.
  if (!baseUrl) {
    return {
      assetId: asset['@id'],
      assetUrl: '#',
    };
  }

  try {
    const apiKey = getDkgApiKey();
    const response = await fetch(`${baseUrl}/assets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify(asset),
    });

    if (!response.ok) {
      console.error('Failed to publish Knowledge Asset to DKG', await safeReadErrorBody(response));
      return {
        assetId: asset['@id'],
        assetUrl: `${baseUrl}/assets/${encodeURIComponent(asset['@id'])}`,
      };
    }

    const json = (await response.json()) as any;
    const assetId: string = json.assetId ?? json.id ?? asset['@id'];
    const assetUrl: string = json.assetUrl ?? `${baseUrl}/assets/${encodeURIComponent(assetId)}`;

    return { assetId, assetUrl };
  } catch (err) {
    console.error('Error calling DKG Edge Node', err);
    return {
      assetId: asset['@id'],
      assetUrl: `${baseUrl}/assets/${encodeURIComponent(asset['@id'])}`,
    };
  }
}

export async function getKnowledgeAsset(assetId: string): Promise<VareReputationAsset | null> {
  const baseUrl = getDkgBaseUrl();
  if (!baseUrl) return null;

  try {
    const response = await fetch(`${baseUrl}/assets/${encodeURIComponent(assetId)}`);
    if (!response.ok) return null;
    const json = (await response.json()) as VareReputationAsset;
    return json;
  } catch (err) {
    console.error('Error fetching Knowledge Asset from DKG', err);
    return null;
  }
}

async function safeReadErrorBody(response: Response): Promise<any> {
  try {
    return await response.json();
  } catch {
    try {
      return await response.text();
    } catch {
      return null;
    }
  }
}
