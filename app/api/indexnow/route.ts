import { NextResponse } from 'next/server';
import { isAuthorizedCron } from '@/lib/prospects/auth';
import { submitToIndexNow } from '@/lib/indexnow';
import sitemap from '@/app/sitemap';

export const dynamic = 'force-dynamic';

const DAY_MS = 26 * 60 * 60 * 1000;

// Daily: tell Bing (and other IndexNow engines) about pages changed in the last day.
// ?all=1 submits every sitemap URL, e.g. after a release that adds pages.
export async function GET(request: Request) {
  if (!isAuthorizedCron(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const all = new URL(request.url).searchParams.get('all') === '1';
  const entries = await sitemap();
  const since = Date.now() - DAY_MS;
  const urls = entries
    .filter((e) => all || (e.url.includes('/insights/') && e.lastModified && new Date(e.lastModified).getTime() >= since))
    .map((e) => e.url);
  try {
    const result = await submitToIndexNow(urls);
    if (!result.ok) console.error('[indexnow] rejected', result.status);
    return NextResponse.json(result, { status: result.ok ? 200 : 502 });
  } catch (err) {
    console.error('[indexnow] submit failed', err);
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }
}
