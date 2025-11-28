export interface X402Challenge {
  paymentRequired: boolean;
  description: string;
  priceCents?: number;
  asset?: string;
  headers: Record<string, string>;
}

export interface RequestLike {
  headers: {
    get(name: string): string | null;
  };
}
