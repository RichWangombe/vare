import crypto from 'crypto';

export function hashReputationInput(input: unknown): string {
  const serialized = typeof input === 'string' ? input : JSON.stringify(input);
  return crypto.createHash('sha256').update(serialized).digest('hex');
}
