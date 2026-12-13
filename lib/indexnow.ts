import { siteConfig } from '@/lib/seo-config';

// IndexNow keys are public by design: the key file at /<key>.txt proves we own the host.
export const INDEXNOW_KEY = 'c1e1dc423a892d101261b96e26dc1a47';

export async function submitToIndexNow(urls: string[]) {
  if (!urls.length) return { ok: true, submitted: 0, status: 0 };
  const host = new URL(siteConfig.url).host;
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host,
      key: INDEXNOW_KEY,
      keyLocation: `${siteConfig.url}/${INDEXNOW_KEY}.txt`,
      urlList: urls.slice(0, 10000),
    }),
  });
  return { ok: res.ok, submitted: res.ok ? urls.length : 0, status: res.status };
}
