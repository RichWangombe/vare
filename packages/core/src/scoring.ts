import { ReputationLabel, ReputationScoreResult, ReputationSignal, ReputationSubjectType } from './types';

export interface ComputeReputationScoreInput {
  subjectType: ReputationSubjectType;
  signals: ReputationSignal[];
}

const UNKNOWN_RESULT: ReputationScoreResult = {
  score: 0,
  label: 'Unknown',
  signals: [],
  rationale: 'No reputation signals were provided.',
};

export function computeReputationScore(input: ComputeReputationScoreInput): ReputationScoreResult {
  const { signals } = input;

  if (!signals || signals.length === 0) {
    return UNKNOWN_RESULT;
  }

  let weightedSum = 0;
  let totalWeight = 0;

  for (const signal of signals) {
    const clampedWeight = clamp(signal.weight, 0, 1);
    const clampedValue = clamp(signal.value, 0, 1);
    weightedSum += clampedWeight * clampedValue;
    totalWeight += clampedWeight;
  }

  if (totalWeight === 0) {
    return UNKNOWN_RESULT;
  }

  const normalized = weightedSum / totalWeight; // 0-1
  const score = Math.round(normalized * 100);
  const label = labelForScore(score, signals.length);
  const rationale = buildRationale(score, label, signals);

  return {
    score,
    label,
    signals,
    rationale,
  };
}

function labelForScore(score: number, signalCount: number): ReputationLabel {
  if (signalCount === 0) return 'Unknown';
  if (score < 40) return 'Low';
  if (score < 70) return 'Medium';
  return 'High';
}

function buildRationale(score: number, label: ReputationLabel, signals: ReputationSignal[]): string {
  const positives = signals.filter((s) => s.value >= 0.6);
  const negatives = signals.filter((s) => s.value <= 0.4);

  const parts: string[] = [];
  parts.push(`Overall reputation score is ${score}/100 (${label}).`);

  if (positives.length > 0) {
    const names = positives.map((s) => s.name).join(', ');
    parts.push(`Positive signals: ${names}.`);
  }

  if (negatives.length > 0) {
    const names = negatives.map((s) => s.name).join(', ');
    parts.push(`Negative signals: ${names}.`);
  }

  return parts.join(' ');
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
