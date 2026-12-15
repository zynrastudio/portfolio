// Per-instance memory: a soft limit on top of BotID, not a guarantee across all servers.
const hits = new Map<string, { count: number; resetAt: number }>();

export function allow(key: string, max: number, windowMs: number) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count++;
  return true;
}

// Show HN (6 Jan 2027) and Product Hunt (13 Jan 2027), each with two days of tail, in Pacific time.
const LAUNCH_WINDOWS = [
  ['2027-01-06T00:00:00-08:00', '2027-01-09T00:00:00-08:00'],
  ['2027-01-13T00:00:00-08:00', '2027-01-16T00:00:00-08:00'],
].map(([from, to]) => [Date.parse(from), Date.parse(to)]);

export const isLaunchWindow = (now = Date.now()) => LAUNCH_WINDOWS.some(([from, to]) => now >= from && now < to);

export const CAPS = {
  checksPerVisitor: 10,
  checksPerDay: () => (isLaunchWindow() ? 5000 : 1000),
  sharesPerDay: () => (isLaunchWindow() ? 5000 : 2000),
  reportsPerVisitor: 3,
  reportsPerDay: 300,
};

export function clientIp(request: Request) {
  return request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

const cache = new Map<string, { value: unknown; expiresAt: number }>();

export async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>, keep: (value: T) => boolean = () => true): Promise<T> {
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > now) return hit.value as T;
  const value = await fn();
  if (!keep(value)) return value;
  if (cache.size > 1000) cache.clear();
  cache.set(key, { value, expiresAt: now + ttlMs });
  return value;
}

export const DAY = 24 * 60 * 60 * 1000;
