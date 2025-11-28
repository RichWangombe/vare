import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../src/lib/prisma';

interface Params {
  params: {
    subjectId: string;
  };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const { subjectId } = params;

  const score = await prisma.reputationScore.findFirst({
    where: { subjectId },
    orderBy: { createdAt: 'desc' },
    include: { subject: true },
  });

  const value = score?.score ?? 0;
  const label = score?.label ?? 'Unknown';
  const subjectName = score?.subject.displayName ?? 'Unknown subject';

  const colorBg = value >= 70 ? '#064e3b' : value >= 40 ? '#78350f' : '#7f1d1d';
  const colorText = '#e5e7eb';

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="260" height="60" viewBox="0 0 260 60" role="img" aria-label="VARE reputation badge">
  <rect width="260" height="60" rx="10" fill="#020617" />
  <rect x="8" y="8" width="244" height="44" rx="8" fill="${colorBg}" />
  <text x="20" y="28" fill="${colorText}" font-size="11" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" opacity="0.8">
    VARE Reputation
  </text>
  <text x="20" y="42" fill="${colorText}" font-size="10" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" opacity="0.7">
    ${escapeXml(subjectName)}
  </text>
  <text x="240" y="28" text-anchor="end" fill="#bbf7d0" font-size="16" font-weight="600" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif">
    ${value.toFixed(0)}
  </text>
  <text x="240" y="44" text-anchor="end" fill="#d1fae5" font-size="10" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif">
    ${escapeXml(label)}
  </text>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  });
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
