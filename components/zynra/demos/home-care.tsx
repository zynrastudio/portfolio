'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { calls, checkText, type CallRun, type Route, type Rule } from '@/lib/demos/home-care';

type Decision = { kind: 'approved' | 'rejected'; at: string; edited: boolean };

const ROUTE: Record<Route, { tag: string; label: string; className: string }> = {
  'on-call': { tag: 'NOW', label: 'On-call coordinator, now', className: 'text-red-400' },
  callback: { tag: '9AM', label: 'Care coordinator, 9am callback', className: 'text-volt-text' },
  recruiting: { tag: 'HR', label: 'Recruiting team', className: 'text-text-1' },
};

const RULE: Record<Rule['kind'], { tag: string; className: string }> = {
  emergency: { tag: 'URGENT', className: 'text-red-400' },
  client: { tag: 'CLIENT', className: 'text-text-1' },
  applicant: { tag: 'ROUTE', className: 'text-text-1' },
  area: { tag: 'AREA', className: 'text-volt-text' },
  question: { tag: 'ASKS', className: 'text-amber-300' },
};

function without<T>(record: Record<string, T>, key: string) {
  const next = { ...record };
  delete next[key];
  return next;
}

const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export default function HomeCareCalls() {
  const [callId, setCallId] = useState(calls[0].id);
  const [runs, setRuns] = useState<Record<string, CallRun>>({});
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const call = calls.find((c) => c.id === callId)!;
  const run = runs[callId];
  const decision = decisions[callId];
  const text = texts[callId] ?? run?.text ?? '';
  const check = checkText(text, run?.route ?? 'callback');
  const canApprove = check.ok && text.trim().length > 0;

  async function start() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/demos/home-care', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ callId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
      setRuns((r) => ({ ...r, [callId]: data as CallRun }));
      setTexts((t) => without(t, callId));
      setDecisions((d) => without(d, callId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  const decide = (kind: Decision['kind']) =>
    setDecisions((d) => ({ ...d, [callId]: { kind, at: new Date().toISOString(), edited: text !== run?.text } }));

  return (
    <div className="grid gap-10">
      <div role="tablist" aria-label="Demo missed calls" className="grid gap-px bg-line sm:grid-cols-3">
        {calls.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={c.id === callId}
            onClick={() => {
              setCallId(c.id);
              setError('');
            }}
            className={`p-5 text-left transition-colors ${c.id === callId ? 'bg-ink-2' : 'bg-ink-1 hover:bg-ink-2'}`}
          >
            <span className={`block text-base font-medium ${c.id === callId ? 'text-text-1' : 'text-text-2'}`}>{c.label}</span>
            <span className="mt-1 block font-mono text-sm text-text-3">{c.callerPhone}</span>
            <span className="mt-3 block font-mono text-xs text-text-3">
              Missed at {c.at} · voicemail{runs[c.id] ? ' · sorted' : ''}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <section aria-labelledby="voicemail-title" className="lg:col-span-5">
          <h3 id="voicemail-title" className="z-label">Voicemail transcript</h3>
          <div className="mt-4 border border-line bg-ink-1 p-5">
            <p className="font-mono text-xs text-text-3">
              From {call.callerPhone} · {call.at}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-text-2">{call.voicemail}</p>
          </div>
          <button onClick={start} disabled={loading} className="z-btn z-btn-primary z-cut-sm mt-6 disabled:opacity-60">
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            {loading ? 'Sorting the call…' : run ? 'Run again' : 'Run the assistant'}
            {!loading && <span aria-hidden="true">/</span>}
          </button>
          {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
          {run?.source === 'saved' && (
            <p role="status" className="z-cut-sm mt-4 border border-line bg-ink-1 px-4 py-3 text-sm leading-relaxed text-text-2">
              Saved run: {run.log[0]?.step}
            </p>
          )}
        </section>

        <section aria-labelledby="sorted-title" className="lg:col-span-7">
          <h3 id="sorted-title" className="z-label">Sorted call for the coordinator</h3>
          {!run ? (
            <p className="mt-4 border border-dashed border-line p-5 text-sm leading-relaxed text-text-3">
              Run the assistant to see who called, what they need, where the call goes and the draft text-back.
            </p>
          ) : (
            <div className="mt-4 grid gap-px bg-line">
              <div className="bg-ink-1 p-5">
                <p className="text-xs font-mono text-text-3">ROUTED TO</p>
                <p className="mt-2 flex items-baseline gap-3 text-base font-medium text-text-1">
                  <span className={`font-mono text-xs ${ROUTE[run.route].className}`}>{ROUTE[run.route].tag}</span>
                  {ROUTE[run.route].label}
                </p>
              </div>
              <div className="bg-ink-1 p-5">
                <p className="font-mono text-xs text-text-3">{run.reading.callerType.toUpperCase()}</p>
                <p className="mt-2 text-sm leading-relaxed text-text-1">{run.reading.summary}</p>
                <dl className="mt-3 grid gap-1 text-sm text-text-2">
                  {[
                    ['Caller', run.reading.callerName],
                    ['For', run.reading.careRecipient],
                    ['Needs', run.reading.careNeeds.join(', ') || null],
                    ['ZIP', run.reading.zip],
                    ['Start', run.reading.requestedStart],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="flex gap-3">
                        <dt className="w-14 shrink-0 text-text-3">{k}</dt>
                        <dd className="text-text-1">{v}</dd>
                      </div>
                    ))}
                </dl>
              </div>
              {run.rules.length > 0 && (
                <div className="bg-ink-1 p-5">
                  <p className="font-mono text-xs text-text-3">RULES</p>
                  <ul className="mt-2 grid gap-2 text-sm leading-relaxed text-text-2">
                    {run.rules.map((r) => (
                      <li key={r.text} className="flex items-start gap-3">
                        <span className={`mt-0.5 w-14 shrink-0 font-mono text-xs ${RULE[r.kind].className}`}>{RULE[r.kind].tag}</span>
                        {r.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {run && (
        <div className="grid gap-10 lg:grid-cols-12">
          <section aria-labelledby="text-title" className="lg:col-span-7">
            <h3 id="text-title" className="z-label">Draft text-back for coordinator review</h3>
            <div className="mt-4 border border-line bg-ink-1 p-5">
              <p className="font-mono text-xs text-text-3">To: {call.callerPhone} · SMS</p>
              <label htmlFor="text-body" className="sr-only">Text message</label>
              <Textarea
                id="text-body"
                value={text}
                onChange={(e) => setTexts((t) => ({ ...t, [callId]: e.target.value }))}
                disabled={Boolean(decision)}
                rows={5}
                className="mt-4 leading-relaxed"
              />
              <p className={`mt-2 font-mono text-xs ${check.ok ? 'text-text-3' : 'text-red-400'}`}>
                {text.length}/320 characters ·{' '}
                {check.healthWords.length ? `health words: ${check.healthWords.join(', ')}. Texts aren’t private; remove them.` : 'no health details'}
                {check.missing911 ? ' · on-call texts must say to call 911 if anyone is hurt or in danger' : ''}
              </p>
              {decision ? (
                <p role="status" className="mt-4 text-sm leading-relaxed text-text-1">
                  <span className={`font-mono text-xs ${decision.kind === 'approved' ? 'text-volt-text' : 'text-red-400'}`}>
                    {decision.kind === 'approved' ? 'APPROVED' : 'REJECTED'}
                  </span>{' '}
                  {decision.kind === 'approved'
                    ? `In a real build this would go out from the agency's registered texting number${decision.edited ? ' with your edits' : ''}. This demo sends nothing.`
                    : 'Nothing is sent. The coordinator calls back instead.'}{' '}
                  <button onClick={() => setDecisions((d) => without(d, callId))} className="text-text-3 underline hover:text-text-1">
                    Undo
                  </button>
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={() => decide('approved')} disabled={!canApprove} className="z-btn z-btn-primary z-cut-sm disabled:opacity-50">
                    Approve
                  </button>
                  <button onClick={() => decide('rejected')} className="z-btn z-btn-ghost z-cut-sm">
                    Reject
                  </button>
                  <p className="self-center text-sm text-text-3">
                    {canApprove ? 'Edit the text above before approving if you like.' : 'Fix the text before approving, or reject it.'}
                  </p>
                </div>
              )}
            </div>
          </section>

          <section aria-labelledby="log-title" className="lg:col-span-5">
            <h3 id="log-title" className="z-label">Audit log</h3>
            <ol className="mt-4 grid gap-px bg-line">
              {[...run.log, ...(decision ? [{ at: decision.at, step: `Coordinator ${decision.kind} the text${decision.edited ? ' after editing it' : ''}.` }] : [])].map((l, i) => (
                <li key={i} className="flex gap-3 bg-ink-1 p-4 text-sm leading-relaxed text-text-2">
                  <span className="shrink-0 font-mono text-xs leading-5 text-text-3">{time(l.at)}</span>
                  {l.step}
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}
