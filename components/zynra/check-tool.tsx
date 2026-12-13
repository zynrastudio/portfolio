'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Result {
  url: string;
  domain: string;
  score: number;
  checks: { label: string; passed: boolean; detail: string; weight: number }[];
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data as T;
}

const verdict = (score: number) =>
  score >= 85 ? 'Launch-ready basics are in place.' : score >= 60 ? 'Close. A few fixes will make a real difference.' : 'Some important gaps to fix before you launch.';

export default function CheckTool() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [checkedUrl, setCheckedUrl] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [reportError, setReportError] = useState('');

  const runCheck = async (e: FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setError('');
    setResult(null);
    setSent(false);
    try {
      setResult(await post<Result>('/api/check', { url }));
      setCheckedUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setChecking(false);
    }
  };

  const sendReport = async (e: FormEvent) => {
    e.preventDefault();
    if (!result) return;
    setSending(true);
    setReportError('');
    try {
      await post('/api/check/report', { url: checkedUrl, email, name: name || undefined });
      setSent(true);
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setSending(false);
    }
  };

  const failed = result?.checks.filter((c) => !c.passed).length ?? 0;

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
        <p id="check-help" className="z-label sm:col-span-2">Free · about 15 seconds · we only read public pages</p>
        {error && <p role="alert" className="text-sm text-red-400 sm:col-span-2">{error}</p>}
      </form>

      {result && (
        <div aria-live="polite" className="space-y-10">
          <div className="grid gap-6 border-t border-line pt-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4">
              <p className="z-label">{result.domain}</p>
              <p className="mt-3 text-[clamp(64px,8vw,112px)] font-medium leading-none tracking-[-0.05em] text-text-1">
                {result.score}
                <span className="text-2xl text-text-3">/100</span>
              </p>
            </div>
            <p className="text-xl leading-snug text-text-2 lg:col-span-8">
              {verdict(result.score)} {failed > 0 && `${failed} of ${result.checks.length} checks need attention.`}
            </p>
          </div>

          <ul className="grid gap-px bg-line md:grid-cols-2">
            {result.checks.map((c) => (
              <li key={c.label} className="bg-ink-1 p-5">
                <p className="flex items-center gap-2 text-sm font-medium text-text-1">
                  <span className={`font-mono text-xs ${c.passed ? 'text-volt' : 'text-red-400'}`}>{c.passed ? 'PASS' : 'FIX'}</span>
                  {c.label}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-2">{c.detail}</p>
              </li>
            ))}
          </ul>

          <div className="z-cut bg-ink-0 p-6 lg:p-8">
            {sent ? (
              <div className="flex items-start gap-4">
                <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-volt" aria-hidden="true" />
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
                    <Label htmlFor="check-name">First name <span className="text-white/40">(optional)</span></Label>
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
                {reportError && <p role="alert" className="text-sm text-red-400">{reportError}</p>}
                <p className="text-xs leading-relaxed text-text-3">
                  We’ll email the report and may send one follow-up about it. Reply “stop” to opt out. See our{' '}
                  <a href="/privacy" className="underline hover:text-text-1">privacy notice</a>.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
