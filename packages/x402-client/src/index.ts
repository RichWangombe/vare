import type { RequestLike, X402Challenge } from './types';

export function buildX402Challenge(
  description: string,
  priceCents = 25,
  asset = 'vare.reputation.pro',
): X402Challenge {
  return {
    paymentRequired: true,
    description,
    priceCents,
    asset,
    headers: {
      'x-402-price': priceCents.toString(),
      'x-402-asset': asset,
      'x-402-description': description,
    },
  };
}

export async function verifyPaymentFromRequest(req: RequestLike): Promise<boolean> {
  const demoToken = process.env.X402_DEMO_TOKEN;
  if (!demoToken) return false;

  const token = req.headers.get('x-demo-pro-token');
  return token === demoToken;
}
