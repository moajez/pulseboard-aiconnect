import { NextResponse } from 'next/server';
import { listAllItems, recordFeatureVote } from '@/lib/roadmapData';
import type { VoteUrgency } from '@/lib/roadmapData';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ items: listAllItems() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      slug?: string;
      urgency?: VoteUrgency;
      useCase?: string;
      role?: string;
    };
    if (!body.slug || !body.useCase) {
      return NextResponse.json({ error: 'Missing slug or useCase' }, { status: 400 });
    }
    const urgency: VoteUrgency =
      body.urgency === 'blocker' || body.urgency === 'important' ? body.urgency : 'nice_to_have';
    const outcome = recordFeatureVote({
      slug: body.slug,
      urgency,
      useCase: body.useCase.slice(0, 280),
      role: body.role?.slice(0, 60),
    });
    if (!outcome.ok) {
      return NextResponse.json({ error: outcome.error }, { status: 400 });
    }
    return NextResponse.json({ item: outcome.item, note: outcome.note, items: listAllItems() });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request' }, { status: 400 });
  }
}
