export type ReputationSubjectType = 'agent' | 'person' | 'content' | 'org';

export interface ReputationSignal {
  name: string;
  weight: number; // 0-1 importance
  value: number; // 0-1 strength in favor
  description?: string;
}

export type ReputationLabel = 'Low' | 'Medium' | 'High' | 'Unknown';

export interface ReputationScoreResult {
  score: number; // 0-100
  label: ReputationLabel;
  signals: ReputationSignal[];
  rationale: string;
}
