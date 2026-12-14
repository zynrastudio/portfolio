import { NextResponse } from 'next/server';
import { isAuthorizedCron } from '@/lib/prospects/auth';
import { runProspecting } from '@/lib/prospects/run';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(request: Request) {
  if (!isAuthorizedCron(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const track = new URL(request.url).searchParams.get('track') === 'agents' ? 'Agents' : 'Build/GEO';
    const result = await runProspecting({ track, log: (m) => console.log(`[prospects:${track}] ${m}`) });
    return NextResponse.json(result);
  } catch (err) {
    console.error('[prospects] run failed', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
