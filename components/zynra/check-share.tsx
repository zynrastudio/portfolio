'use client';

import { useState } from 'react';
import { siteConfig } from '@/lib/seo-config';

const BADGE_MIN_SCORE = 90;

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.889 1.637-1.825 3.37-1.825 3.601 0 4.267 2.37 4.267 4.892v6.271ZM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125ZM7.119 20.452H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
    </svg>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
    setTimeout(() => setStatus('idle'), 2000);
  };
  return (
    <button type="button" onClick={copy} className="z-btn z-btn-ghost z-cut-sm">
      {status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed, select and copy instead' : label}
    </button>
  );
}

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
      <div className="flex flex-wrap gap-3">
        <CopyButton text={url} label="Copy link" />
        <a
          href={`https://x.com/intent/post?text=${encodeURIComponent(post)}&url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          title="Share on X"
          className="z-btn z-btn-ghost z-cut-sm"
        >
          <XIcon />
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn"
          title="Share on LinkedIn"
          className="z-btn z-btn-ghost z-cut-sm"
        >
          <LinkedInIcon />
        </a>
      </div>
      {score >= BADGE_MIN_SCORE && (
        <div className="space-y-3 border-t border-line pt-6">
          <p className="text-sm text-text-1">You scored {BADGE_MIN_SCORE}+. Add the badge to your site:</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={badge} alt={`Launch-readiness score ${score}/100`} width={196} height={28} />
          <label htmlFor="badge-code" className="sr-only">Badge embed code</label>
          <textarea id="badge-code" readOnly value={embed} rows={3} className="w-full resize-none bg-ink-0 p-3 font-mono text-xs text-text-2" onFocus={(e) => e.currentTarget.select()} />
          <CopyButton text={embed} label="Copy badge code" />
        </div>
      )}
    </div>
  );
}
