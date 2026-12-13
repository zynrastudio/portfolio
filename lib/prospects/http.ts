export const USER_AGENT =
  'Mozilla/5.0 (compatible; ZynraStudioBot/1.0; +https://zynra.studio/privacy)';

export async function fetchText(url: string, timeoutMs = 12000, headers: Record<string, string> = {}) {
  const res = await fetch(url, {
    headers: { 'user-agent': USER_AGENT, accept: '*/*', ...headers },
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
    cache: 'no-store',
  });
  return { res, text: await res.text() };
}

export async function fetchJson<T>(url: string, timeoutMs = 15000): Promise<T> {
  const { res, text } = await fetchText(url, timeoutMs, { accept: 'application/json' });
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return JSON.parse(text) as T;
}

export function domainOf(url: string | undefined) {
  if (!url) return undefined;
  try {
    return new URL(url.startsWith('http') ? url : `https://${url}`).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return undefined;
  }
}

export function decodeEntities(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#8217;|&rsquo;/g, "'")
    .replace(/&#8216;|&lsquo;/g, "'")
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"')
    .replace(/&#8211;|&#8212;|&ndash;|&mdash;/g, '-')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) {
  const out: R[] = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}
