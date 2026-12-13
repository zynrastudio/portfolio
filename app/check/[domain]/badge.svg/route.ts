import { getSharedResult, shareDomain } from '@/lib/check/share';

export const maxDuration = 60;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function badge(value: string, color: string, title: string) {
  const left = 'launch-ready';
  const lw = 104;
  const rw = 92;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${lw + rw}" height="28" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<rect width="${lw}" height="28" fill="#0b0b0c"/>
<rect x="${lw}" width="${rw}" height="28" fill="${color}"/>
<g font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11" text-anchor="middle">
<text x="${lw / 2}" y="18" fill="#f2f2ef">${left}</text>
<text x="${lw + rw / 2}" y="18" fill="#0b0b0c" font-weight="bold">${esc(value)}</text>
</g>
</svg>`;
}

export async function GET(_request: Request, { params }: { params: Promise<{ domain: string }> }) {
  const domain = shareDomain(decodeURIComponent((await params).domain));
  const result = domain ? await getSharedResult(domain) : null;
  const svg = result
    ? badge(`${result.score}/100`, result.score >= 90 ? '#d4ff3f' : result.score >= 60 ? '#f5c451' : '#f97066', `Launch-readiness score for ${domain}: ${result.score}/100, checked by Zynra Studio`)
    : badge('n/a', '#a3a3a8', 'Launch-readiness score unavailable');
  return new Response(svg, {
    headers: {
      'content-type': 'image/svg+xml; charset=utf-8',
      'cache-control': result ? 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' : 'public, max-age=300, s-maxage=3600',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
