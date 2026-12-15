'use client';

import { siteConfig } from '@/lib/seo-config';
import { track } from '@/lib/check/track';
import ShareButtons, { CopyButton } from './share-buttons';

const BADGE_MIN_SCORE = 90;

export default function CheckShare({ domain, score }: { domain: string; score: number }) {
  const url = `${siteConfig.url}/check/${domain}`;
  const badge = `${url}/badge.svg`;
  const post = `${domain} scored ${score}/100 on the free launch-readiness check by @zynrastudio. Check yours:`;
  const embed = `<a href="${url}"><img src="${badge}" alt="Launch-readiness score ${score}/100 by Zynra Studio" width="196" height="28"></a>`;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-medium tracking-[-0.03em] text-text-1">Share your score</h3>
        <p className="mt-2 text-sm text-text-2">
          Your public results page: <a href={url} className="text-text-1 underline hover:text-volt">{url.replace('https://', '')}</a>
        </p>
      </div>
      <ShareButtons url={url} text={post} onShare={(channel) => track('share_clicked', { domain, score, channel })} />
      {score >= BADGE_MIN_SCORE && (
        <div className="space-y-3 border-t border-line pt-6">
          <p className="text-sm text-text-1">You scored {BADGE_MIN_SCORE}+. Add the badge to your site:</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={badge} alt={`Launch-readiness score ${score}/100`} width={196} height={28} />
          <label htmlFor="badge-code" className="sr-only">Badge embed code</label>
          <textarea id="badge-code" readOnly value={embed} rows={3} className="w-full resize-none bg-ink-0 p-3 font-mono text-xs text-text-2" onFocus={(e) => e.currentTarget.select()} />
          <CopyButton text={embed} label="Copy badge code" onCopy={() => track('badge_copied', { domain, score })} />
        </div>
      )}
    </div>
  );
}
