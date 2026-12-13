import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { checkBotId } from 'botid/server';
import { normalizeUrl } from '@/lib/check/checks';
import { allow, clientIp, DAY } from '@/lib/check/limits';
import { runCheck } from '@/lib/check/run';
import { shareDomain, shareTag } from '@/lib/check/share';

export const maxDuration = 60;

export async function POST(request: Request) {
  const { isBot } = await checkBotId();
  if (isBot) return NextResponse.json({ error: 'Automated requests are not allowed.' }, { status: 403 });

  const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
  const url = typeof body?.url === 'string' ? normalizeUrl(body.url) : null;
  if (!url) return NextResponse.json({ error: 'Enter a public website address, like yourproduct.com.' }, { status: 400 });

  if (!allow(`check:${clientIp(request)}`, 10, DAY) || !allow('check:all', 1000, DAY)) {
    return NextResponse.json({ error: 'You’ve reached today’s limit. Try again tomorrow.' }, { status: 429 });
  }

  try {
    const checked = await runCheck(url);
    if (!checked) {
      return NextResponse.json({ error: 'We couldn’t load that site. Check the address and that it’s publicly reachable.' }, { status: 422 });
    }
    const domain = shareDomain(checked.result.url);
    // A fresh check replaces the public score, so a link shared now shows what the visitor just saw.
    if (domain) revalidateTag(shareTag(domain), { expire: 0 });
    return NextResponse.json(checked.result);
  } catch (err) {
    console.error('Check error:', err);
    return NextResponse.json({ error: 'Something went wrong running the check. Try again.' }, { status: 500 });
  }
}
