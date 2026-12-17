'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, CheckCircle2, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import CheckResults from './check-results';
import CheckShare from './check-share';
import { attribution, track } from '@/lib/check/track';
import type { CheckOutcome } from '@/lib/check/checks';

interface Result {
  url: string;
  domain: string;
  score: number;
  checks: CheckOutcome[];
}

class LimitReached extends Error {}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 429) throw new LimitReached(data.error || 'You’ve reached today’s limit. Please try again tomorrow.');
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data as T;
}

const message = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong. Try again.');

function Notice({ text, limit }: { text: string; limit: boolean }) {
  return limit ? (
    <p role="status" className="z-cut-sm border border-line bg-ink-1 px-4 py-3 text-sm leading-relaxed text-text-1 sm:col-span-2">{text}</p>
  ) : (
    <p role="alert" className="text-sm text-red-400 sm:col-span-2">{text}</p>
  );
}

const verdict = (score: number) =>
  score >= 85 ? 'Launch-ready basics are in place.' : score >= 60 ? 'Close. A few fixes will make a real difference.' : 'Some important gaps to fix before you launch.';

export default function CheckTool() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [checkedUrl, setCheckedUrl] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [limited, setLimited] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportLimited, setReportLimited] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const ready = result !== null && url === checkedUrl;

  const showResults = () => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  useEffect(() => {
    if (result) showResults();
  }, [result]);

  const runCheck = async (e: FormEvent) => {
    e.preventDefault();
    if (ready) return showResults();
    setChecking(true);
    setError('');
    setLimited(false);
    setResult(null);
    setSent(false);
    track('check_started', { domain: url });
    try {
      const checked = await post<Result>('/api/check', { url });
      setResult(checked);
      setCheckedUrl(url);
      track('check_completed', { domain: checked.domain, score: checked.score });
    } catch (err) {
      setLimited(err instanceof LimitReached);
      setError(message(err));
    } finally {
      setChecking(false);
    }
  };

  const sendReport = async (e: FormEvent) => {
    e.preventDefault();
    if (!result) return;
    setSending(true);
    setReportError('');
    setReportLimited(false);
    try {
      const { utm, referrer } = attribution();
      await post('/api/check/report', { url: checkedUrl, email, name: name || undefined, utm, referrer });
      setSent(true);
    } catch (err) {
      setReportLimited(err instanceof LimitReached);
      setReportError(message(err));
    } finally {
      setSending(false);
    }
  };

  const shareable = result ? new URL(result.url).pathname === '/' && !new URL(result.url).search : false;

  return (
    <div className="space-y-10">
      <form onSubmit={runCheck} className="grid gap-3 sm:grid-cols-[1fr_auto]" aria-describedby="check-help">
        <Label htmlFor="check-url" className="sr-only">Website address</Label>
        <Input
          id="check-url"
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder="yourproduct.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={checking}
          required
          className="!h-12 text-base"
        />
        {ready ? (
          <button type="button" onClick={showResults} className="z-btn z-btn-primary z-cut-sm !h-12 justify-center !bg-volt !text-volt-ink">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Report ready below <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
        <button type="submit" disabled={checking} className="z-btn z-btn-primary z-cut-sm !h-12 justify-center disabled:opacity-60">
          {checking ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking…
            </>
          ) : (
            <>
              Run the check <span aria-hidden="true">/</span>
            </>
          )}
        </button>
        )}
        <p id="check-help" className="z-label sm:col-span-2">Free · about 15 seconds · we only read public pages</p>
        {error && <Notice text={error} limit={limited} />}
      </form>

      {result && (
        <div ref={resultsRef} aria-live="polite" className="scroll-mt-24 space-y-10">
          <CheckResults domain={result.domain} score={result.score} verdict={verdict(result.score)} checks={result.checks} />

          {shareable && (
            <div className="z-cut bg-ink-0 p-6 lg:p-8">
              <CheckShare domain={result.domain} score={result.score} />
            </div>
          )}

          <div className="z-cut bg-ink-0 p-6 lg:p-8">
            {sent ? (
              <div className="flex items-start gap-4">
                <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-volt-text" aria-hidden="true" />
                <div>
                  <p className="text-lg text-text-1">Your report is on its way to {email}.</p>
                  <p className="mt-1 text-sm text-text-2">It can take a minute. Check spam if you don’t see it.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={sendReport} className="space-y-5">
                <div>
                  <h3 className="text-2xl font-medium tracking-[-0.03em] text-text-1">Get the full report</h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-2">
                    Step-by-step fixes for each gap, written for your product by Zynra Studio, sent to your inbox.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="check-email">Work email</Label>
                    <Input id="check-email" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={sending} required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="check-name">First name <span className="text-text-3">(optional)</span></Label>
                    <Input id="check-name" type="text" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} disabled={sending} />
                  </div>
                </div>
                <button type="submit" disabled={sending} className="z-btn z-btn-primary z-cut-sm disabled:opacity-60">
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Writing your report…
                    </>
                  ) : (
                    <>
                      Email me the report <span aria-hidden="true">/</span>
                    </>
                  )}
                </button>
                {reportError && <Notice text={reportError} limit={reportLimited} />}
                <p className="text-xs leading-relaxed text-text-3">
                  One email with your full report and fixes. One follow-up at most, then nothing unless you reply. No newsletter, no sales call.{' '}
                  <a href="/privacy" className="underline hover:text-text-1">Privacy</a>
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
