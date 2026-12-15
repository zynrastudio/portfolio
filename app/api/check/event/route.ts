import { NextResponse } from 'next/server';
import { after } from 'next/server';
import { EVENTS, type CheckEvent } from '@/lib/check/attribution';
import { logEvent } from '@/lib/check/events';
import { shareDomain } from '@/lib/check/share';
import { allow, clientIp, DAY } from '@/lib/check/limits';

// report_requested is logged by the report route itself, after the email is sent.
const CLIENT_EVENTS = new Set<CheckEvent>(EVENTS.filter((e) => e !== 'report_requested'));

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const event = body?.event as CheckEvent;
  if (!body || !CLIENT_EVENTS.has(event)) return new NextResponse(null, { status: 400 });
  if (!allow(`event:${clientIp(request)}`, 200, DAY)) return new NextResponse(null, { status: 204 });

  const domain = typeof body.domain === 'string' ? shareDomain(body.domain) ?? undefined : undefined;
  const channel = body.channel === 'x' || body.channel === 'linkedin' ? body.channel : undefined;
  const score = typeof body.score === 'number' ? body.score : undefined;
  after(() => logEvent({ event, domain, score, channel, utm: body.utm, referrer: body.referrer }));
  return new NextResponse(null, { status: 204 });
}
