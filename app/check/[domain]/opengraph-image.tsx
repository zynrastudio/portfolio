import { ImageResponse } from 'next/og';
import { getSharedResult, shareDomain } from '@/lib/check/share';

export const alt = 'Launch-readiness score by Zynra Studio';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ domain: string }> }) {
  const domain = shareDomain(decodeURIComponent((await params).domain));
  const result = domain ? await getSharedResult(domain) : null;
  const passed = result ? result.checks.filter((c) => c.passed).length : 0;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0b0b0c', padding: 64, color: '#f2f2ef' }}>
        <div style={{ display: 'flex', fontSize: 28, letterSpacing: -0.5 }}>Zynra Studio · Launch-readiness check</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 44, color: '#a3a3a8' }}>{domain ?? 'Your site'}</div>
          {result ? (
            <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 8 }}>
              <div style={{ display: 'flex', fontSize: 240, lineHeight: 0.9, letterSpacing: -12 }}>{result.score}</div>
              <div style={{ display: 'flex', fontSize: 56, color: '#d4ff3f', marginLeft: 16, marginBottom: 24 }}>/100</div>
            </div>
          ) : (
            <div style={{ display: 'flex', fontSize: 84, letterSpacing: -3.5, marginTop: 8 }}>Is it launch-ready?</div>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, color: '#a3a3a8' }}>
          <div style={{ display: 'flex' }}>{result ? `${passed} of ${result.checks.length} checks passed` : 'Speed · Schema · llms.txt · AI crawlers'}</div>
          <div style={{ display: 'flex', color: '#f2f2ef' }}>zynra.studio/check</div>
        </div>
      </div>
    ),
    size,
  );
}
