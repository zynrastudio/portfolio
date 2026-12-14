import { lookup } from 'node:dns/promises';
import { isIP, type LookupFunction } from 'node:net';
import { Agent, fetch as undiciFetch, type Response as UndiciResponse } from 'undici';

export const USER_AGENT =
  'Mozilla/5.0 (compatible; ZynraStudioBot/1.0; +https://zynra.studio/privacy)';

const MAX_BYTES = 2_000_000;
const MAX_REDIRECTS = 5;

function isPrivateAddress(ip: string) {
  if (isIP(ip) === 6) {
    const v6 = ip.toLowerCase();
    const mapped = v6.match(/^::ffff:(?:([\d.]+)|([0-9a-f]{1,4}):([0-9a-f]{1,4}))$/);
    if (mapped) {
      if (mapped[1]) return isPrivateAddress(mapped[1]);
      const [hi, lo] = [parseInt(mapped[2], 16), parseInt(mapped[3], 16)];
      return isPrivateAddress(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
    }
    return v6 === '::1' || v6 === '::' || /^f[cd]/.test(v6) || /^fe[89ab]/.test(v6);
  }
  const [a, b] = ip.split('.').map(Number);
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

async function assertPublicUrl(url: URL) {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error(`Blocked protocol ${url.protocol}`);
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addresses.some(({ address }) => isPrivateAddress(address))) throw new Error(`Blocked private address for ${host}`);
}

// Resolves and validates in the same step the socket connects with, so a host can't pass the check and then rebind to a private address.
const publicLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { all: true, family: options.family ?? 0 }).then(
    (addresses) => {
      if (!addresses.length || addresses.some(({ address }) => isPrivateAddress(address))) {
        callback(Object.assign(new Error(`Blocked private address for ${hostname}`), { code: 'EBLOCKED' }), '', 4);
      } else if (options.all) {
        (callback as unknown as (err: null, addresses: { address: string; family: number }[]) => void)(null, addresses);
      } else {
        callback(null, addresses[0].address, addresses[0].family);
      }
    },
    (err: NodeJS.ErrnoException) => callback(err, '', 4),
  );
};

const publicAgent = new Agent({ connect: { lookup: publicLookup } });

async function readCapped(res: UndiciResponse) {
  if (!res.body) return { text: '', truncated: false };
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.byteLength;
  }
  await reader.cancel().catch(() => {});
  const text = new TextDecoder().decode(Buffer.concat(chunks).subarray(0, MAX_BYTES));
  return { text, truncated: size >= MAX_BYTES };
}

// Fetches untrusted public URLs: only public addresses (pinned at connect time), redirects re-checked hop by hop, body capped at 2 MB.
export async function fetchText(url: string, timeoutMs = 12000, headers: Record<string, string> = {}) {
  const signal = AbortSignal.timeout(timeoutMs);
  let current = new URL(url);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicUrl(current);
    const res = await undiciFetch(current, {
      headers: { 'user-agent': USER_AGENT, accept: '*/*', ...headers },
      redirect: 'manual',
      signal,
      dispatcher: publicAgent,
    });
    const location = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && location) {
      await res.body?.cancel().catch(() => {});
      current = new URL(location, current);
      continue;
    }
    return { res, url: current.toString(), ...(await readCapped(res)) };
  }
  throw new Error(`Too many redirects for ${url}`);
}

export async function fetchJson<T>(url: string, timeoutMs = 15000, headers: Record<string, string> = {}): Promise<T> {
  const { res, text } = await fetchText(url, timeoutMs, { accept: 'application/json', ...headers });
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return JSON.parse(text) as T;
}

// Job posts often link a careers subdomain (hiring.example.com); the company's own site is the parent domain.
export function companyOrigin(url: string) {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return url;
  }
  const parent = u.hostname.replace(/^(?:hiring|careers|jobs|apply|join|work)\./i, '');
  // Keep hosts like jobs.co.uk, where the parent would be a bare country suffix.
  if (parent === u.hostname || !parent.includes('.') || /^(?:co|com|org|net|ac|gov)\.[a-z]{2}$/i.test(parent)) return url;
  u.hostname = parent;
  return u.origin;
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
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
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
