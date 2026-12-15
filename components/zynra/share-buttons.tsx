'use client';

import { useState } from 'react';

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

export function CopyButton({ text, label, onCopy }: { text: string; label: string; onCopy?: () => void }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
      onCopy?.();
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

export default function ShareButtons({
  url,
  text,
  className = '',
  onShare,
}: {
  url: string;
  text: string;
  className?: string;
  onShare?: (channel: 'x' | 'linkedin') => void;
}) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <CopyButton text={url} label="Copy link" />
      <a
        href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onShare?.('x')}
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
        onClick={() => onShare?.('linkedin')}
        aria-label="Share on LinkedIn"
        title="Share on LinkedIn"
        className="z-btn z-btn-ghost z-cut-sm"
      >
        <LinkedInIcon />
      </a>
    </div>
  );
}
