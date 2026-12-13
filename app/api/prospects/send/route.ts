import { NextResponse } from 'next/server';
import { isAuthorizedCron } from '@/lib/prospects/auth';
import { pushApprovedToInstantly } from '@/lib/prospects/instantly';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: Request) {
  if (!isAuthorizedCron(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    return NextResponse.json(await pushApprovedToInstantly());
  } catch (err) {
    console.error('[prospects] send failed', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
