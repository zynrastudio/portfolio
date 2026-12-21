'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { clients, type ChaserRun, type ItemStatus } from '@/lib/demos/document-chaser';

type Decision = { kind: 'approved' | 'rejected'; at: string; edited: boolean };

const STATUS: Record<ItemStatus | 'pending', { tag: string; className: string }> = {
  received: { tag: 'RECEIVED', className: 'text-volt-text' },
  needs_attention: { tag: 'CHECK', className: 'text-amber-300' },
  missing: { tag: 'MISSING', className: 'text-red-400' },
  pending: { tag: 'NOT RUN', className: 'text-text-3' },
};

function without<T>(record: Record<string, T>, key: string) {
  const next = { ...record };
  delete next[key];
  return next;
}

const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export default function DocumentChaser() {
  const [clientId, setClientId] = useState(clients[0].id);
  const [runs, setRuns] = useState<Record<string, ChaserRun>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const client = clients.find((c) => c.id === clientId)!;
  const run = runs[clientId];
  const decision = decisions[clientId];
  const draftBody = drafts[clientId] ?? run?.draft.body ?? '';

  async function start() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/demos/document-chaser', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ clientId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
      setRuns((r) => ({ ...r, [clientId]: data as ChaserRun }));
      setDrafts((d) => without(d, clientId));
      setDecisions((d) => without(d, clientId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  const decide = (kind: Decision['kind']) =>
    setDecisions((d) => ({ ...d, [clientId]: { kind, at: new Date().toISOString(), edited: draftBody !== run?.draft.body } }));

  return (
    <div className="grid gap-10">
      <div role="tablist" aria-label="Demo clients" className="grid gap-px bg-line sm:grid-cols-3">
        {clients.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={c.id === clientId}
            onClick={() => {
              setClientId(c.id);
              setError('');
            }}
            className={`p-5 text-left transition-colors ${c.id === clientId ? 'bg-ink-2' : 'bg-ink-1 hover:bg-ink-2'}`}
          >
            <span className={`block text-base font-medium ${c.id === clientId ? 'text-text-1' : 'text-text-2'}`}>{c.name}</span>
            <span className="mt-1 block text-sm text-text-3">{c.situation}</span>
            <span className="mt-3 block font-mono text-xs text-text-3">
              {c.documents.length} uploads · {c.checklist.length} items needed{runs[c.id] ? ' · checked' : ''}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <section aria-labelledby="checklist-title" className="lg:col-span-5">
          <h3 id="checklist-title" className="z-label">Checklist for the 2026 return</h3>
          <ul className="mt-4 grid gap-px bg-line">
            {client.checklist.map((item) => {
              const result = run?.checklist.find((c) => c.itemId === item.id);
              const s = STATUS[result?.status ?? 'pending'];
              return (
                <li key={item.id} className="bg-ink-1 p-4">
                  <p className="flex items-start gap-3 text-sm text-text-1">
                    <span className={`mt-0.5 w-16 shrink-0 font-mono text-xs ${s.className}`}>{s.tag}</span>
                    {item.label}
                  </p>
                  {result && <p className="mt-2 pl-[76px] text-sm leading-relaxed text-text-2">{result.reason}</p>}
                </li>
              );
            })}
          </ul>
          <button onClick={start} disabled={loading} className="z-btn z-btn-primary z-cut-sm mt-6 disabled:opacity-60">
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            {loading ? 'Reading documents…' : run ? 'Run again' : 'Run the assistant'}
            {!loading && <span aria-hidden="true">/</span>}
          </button>
          {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
          {run?.source === 'saved' && (
            <p role="status" className="z-cut-sm mt-4 border border-line bg-ink-1 px-4 py-3 text-sm leading-relaxed text-text-2">
              Saved run: {run.log[0]?.step}
            </p>
          )}
        </section>

        <section aria-labelledby="uploads-title" className="lg:col-span-7">
          <h3 id="uploads-title" className="z-label">What the client uploaded</h3>
          <ul className="mt-4 grid gap-px bg-line">
            {client.documents.map((doc) => {
              const reading = run?.readings.find((r) => r.docId === doc.id);
              return (
                <li key={doc.id} className="bg-ink-1 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-mono text-sm text-text-1">{doc.fileName}</p>
                    <p className={`font-mono text-xs ${doc.ocrConfidence < 0.7 ? 'text-amber-300' : 'text-text-3'}`}>
                      OCR confidence {Math.round(doc.ocrConfidence * 100)}%
                    </p>
                  </div>
                  {reading && (
                    <div className="mt-3 text-sm leading-relaxed text-text-2">
                      <p className="text-text-1">
                        {reading.documentType}
                        {reading.taxYear ? `, tax year ${reading.taxYear}` : ''}
                        {reading.issuer ? ` · ${reading.issuer}` : ''}
                      </p>
                      {reading.keyValues.length > 0 && (
                        <ul className="mt-2 grid gap-1">
                          {reading.keyValues.map((v, i) => (
                            <li key={i} className="flex flex-wrap gap-x-3">
                              <span>{v.label}:</span>
                              <span className="font-mono text-text-1">{v.value}</span>
                              <span className={`font-mono text-xs leading-5 ${v.foundInDocument ? 'text-text-3' : 'text-red-400'}`}>
                                {v.foundInDocument ? 'matches document' : 'not in document, flagged'}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {reading.issues.map((i) => (
                        <p key={i} className="mt-2 text-amber-300">{i}</p>
                      ))}
                    </div>
                  )}
                  <details className="mt-3">
                    <summary className="cursor-pointer font-mono text-xs text-text-3 hover:text-text-1">Show scanned text</summary>
                    <pre className="mt-2 overflow-x-auto whitespace-pre-wrap bg-ink-0 p-3 font-mono text-xs leading-relaxed text-text-2">{doc.text}</pre>
                  </details>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {run && (
        <div className="grid gap-10 lg:grid-cols-12">
          <section aria-labelledby="draft-title" className="lg:col-span-7">
            <h3 id="draft-title" className="z-label">Draft reminder for staff review</h3>
            <div className="mt-4 border border-line bg-ink-1 p-5">
              <p className="font-mono text-xs text-text-3">To: {client.email}</p>
              <p className="mt-2 text-sm font-medium text-text-1">{run.draft.subject}</p>
              <label htmlFor="draft-body" className="sr-only">Email body</label>
              <Textarea
                id="draft-body"
                value={draftBody}
                onChange={(e) => setDrafts((d) => ({ ...d, [clientId]: e.target.value }))}
                disabled={Boolean(decision)}
                rows={12}
                className="mt-4 leading-relaxed"
              />
              {decision ? (
                <p role="status" className="mt-4 text-sm leading-relaxed text-text-1">
                  <span className={`font-mono text-xs ${decision.kind === 'approved' ? 'text-volt-text' : 'text-red-400'}`}>
                    {decision.kind === 'approved' ? 'APPROVED' : 'REJECTED'}
                  </span>{' '}
                  {decision.kind === 'approved'
                    ? `In a real build this would go to the firm's send queue${decision.edited ? ' with your edits' : ''}. This demo sends nothing.`
                    : 'Nothing is sent. In a real build the reason goes back into the log so the drafts improve.'}{' '}
                  <button onClick={() => setDecisions((d) => without(d, clientId))} className="text-text-3 underline hover:text-text-1">
                    Undo
                  </button>
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={() => decide('approved')} className="z-btn z-btn-primary z-cut-sm">
                    Approve
                  </button>
                  <button onClick={() => decide('rejected')} className="z-btn z-btn-ghost z-cut-sm">
                    Reject
                  </button>
                  <p className="self-center text-sm text-text-3">Edit the text above before approving if you like.</p>
                </div>
              )}
            </div>
          </section>

          <section aria-labelledby="log-title" className="lg:col-span-5">
            <h3 id="log-title" className="z-label">Audit log</h3>
            <ol className="mt-4 grid gap-px bg-line">
              {[...run.log, ...(decision ? [{ at: decision.at, step: `Staff ${decision.kind} the draft${decision.edited ? ' after editing it' : ''}.` }] : [])].map((l, i) => (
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
