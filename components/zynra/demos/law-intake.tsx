'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { conflictIndex, enquiries, type Flag, type IntakeRun } from '@/lib/demos/law-intake';

type Decision = { kind: 'approved' | 'rejected'; at: string; edited: boolean };

const FLAG: Record<Flag['kind'], { tag: string; className: string }> = {
  deadline: { tag: 'URGENT', className: 'text-red-400' },
  time: { tag: 'TIME', className: 'text-amber-300' },
  advice: { tag: 'ADVICE', className: 'text-amber-300' },
  unverified: { tag: 'CHECK', className: 'text-red-400' },
};

const ROLE = { enquirer: 'Enquirer', opposing: 'Other side', other: 'Other' } as const;

function without<T>(record: Record<string, T>, key: string) {
  const next = { ...record };
  delete next[key];
  return next;
}

const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export default function LawIntake() {
  const [enquiryId, setEnquiryId] = useState(enquiries[0].id);
  const [runs, setRuns] = useState<Record<string, IntakeRun>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [cleared, setCleared] = useState<Record<string, string>>({});
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const enquiry = enquiries.find((e) => e.id === enquiryId)!;
  const run = runs[enquiryId];
  const decision = decisions[enquiryId];
  const draftBody = drafts[enquiryId] ?? run?.draft.body ?? '';
  const needsClearing = Boolean(run?.conflicts.length) && !cleared[enquiryId];

  async function start() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/demos/law-intake', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ enquiryId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
      setRuns((r) => ({ ...r, [enquiryId]: data as IntakeRun }));
      setDrafts((d) => without(d, enquiryId));
      setCleared((c) => without(c, enquiryId));
      setDecisions((d) => without(d, enquiryId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  const decide = (kind: Decision['kind']) =>
    setDecisions((d) => ({ ...d, [enquiryId]: { kind, at: new Date().toISOString(), edited: draftBody !== run?.draft.body } }));

  const log = run
    ? [
        ...run.log,
        ...(cleared[enquiryId] ? [{ at: cleared[enquiryId], step: 'Lawyer reviewed the possible conflicts and cleared the enquiry for a reply.' }] : []),
        ...(decision ? [{ at: decision.at, step: `Lawyer ${decision.kind} the reply${decision.edited ? ' after editing it' : ''}.` }] : []),
      ]
    : [];

  return (
    <div className="grid gap-10">
      <div role="tablist" aria-label="Demo enquiries" className="grid gap-px bg-line sm:grid-cols-3">
        {enquiries.map((e) => (
          <button
            key={e.id}
            role="tab"
            aria-selected={e.id === enquiryId}
            onClick={() => {
              setEnquiryId(e.id);
              setError('');
            }}
            className={`p-5 text-left transition-colors ${e.id === enquiryId ? 'bg-ink-2' : 'bg-ink-1 hover:bg-ink-2'}`}
          >
            <span className={`block text-base font-medium ${e.id === enquiryId ? 'text-text-1' : 'text-text-2'}`}>{e.from}</span>
            <span className="mt-1 block text-sm text-text-3">{e.channel}</span>
            <span className="mt-3 block font-mono text-xs text-text-3">
              {e.received}
              {runs[e.id] ? ' · checked' : ''}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <section aria-labelledby="enquiry-title" className="lg:col-span-5">
          <h3 id="enquiry-title" className="z-label">The enquiry</h3>
          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap border border-line bg-ink-1 p-5 font-sans text-sm leading-relaxed text-text-2">{enquiry.text}</pre>
          <button onClick={start} disabled={loading} className="z-btn z-btn-primary z-cut-sm mt-6 disabled:opacity-60">
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            {loading ? 'Reading the enquiry…' : run ? 'Run again' : 'Run the assistant'}
            {!loading && <span aria-hidden="true">/</span>}
          </button>
          {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
          {run?.source === 'saved' && (
            <p role="status" className="z-cut-sm mt-4 border border-line bg-ink-1 px-4 py-3 text-sm leading-relaxed text-text-2">
              Saved run: {run.log[0]?.step}
            </p>
          )}
          <details className="mt-6">
            <summary className="cursor-pointer font-mono text-xs text-text-3 hover:text-text-1">
              The firm’s client and matter index ({conflictIndex.length} fictional entries)
            </summary>
            <ul className="mt-3 grid gap-px bg-line">
              {conflictIndex.map((entry) => (
                <li key={entry.name} className="bg-ink-1 px-4 py-3 text-sm">
                  <span className="text-text-1">{entry.name}</span>
                  <span className="text-text-3"> · {entry.relation}</span>
                  <span className="block font-mono text-xs text-text-3">{entry.matter}</span>
                </li>
              ))}
            </ul>
          </details>
        </section>

        <section aria-labelledby="summary-title" className="lg:col-span-7">
          <h3 id="summary-title" className="z-label">Intake summary for the lawyer</h3>
          {!run ? (
            <p className="mt-4 border border-dashed border-line p-5 text-sm leading-relaxed text-text-3">
              Run the assistant to see the summary, the named parties, the conflict pre-check and the flags.
            </p>
          ) : (
            <div className="mt-4 grid gap-px bg-line">
              <div className="bg-ink-1 p-5">
                <p className="font-mono text-xs text-text-3">{run.reading.practiceArea.toUpperCase()}</p>
                <p className="mt-2 text-sm leading-relaxed text-text-1">{run.reading.summary}</p>
                <dl className="mt-3 grid gap-1 text-sm text-text-2">
                  {run.reading.incidentDate && (
                    <div className="flex gap-3">
                      <dt>Incident:</dt>
                      <dd className="font-mono text-text-1">{run.reading.incidentDate}</dd>
                    </div>
                  )}
                  {run.reading.statedDeadline && (
                    <div className="flex flex-wrap gap-x-3">
                      <dt>Stated date:</dt>
                      <dd className="font-mono text-text-1">{run.reading.statedDeadline.date}</dd>
                      <dd>{run.reading.statedDeadline.what}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="bg-ink-1 p-5">
                <p className="font-mono text-xs text-text-3">NAMED PARTIES</p>
                <ul className="mt-2 grid gap-1 text-sm text-text-2">
                  {run.reading.parties.map((p) => (
                    <li key={`${p.role}-${p.name}`} className="flex flex-wrap gap-x-3">
                      <span className="w-24 shrink-0 text-text-3">{ROLE[p.role]}</span>
                      <span className="text-text-1">{p.name}</span>
                      {p.note && <span>{p.note}</span>}
                      <span className={`font-mono text-xs leading-5 ${p.foundInEnquiry ? 'text-text-3' : 'text-red-400'}`}>
                        {p.foundInEnquiry ? 'in enquiry' : 'not in enquiry, flagged'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-ink-1 p-5">
                <p className="font-mono text-xs text-text-3">CONFLICT PRE-CHECK</p>
                {run.conflicts.length === 0 ? (
                  <p className="mt-2 text-sm leading-relaxed text-text-2">
                    <span className="font-mono text-xs text-volt-text">NO MATCHES</span> No name matches the index. A lawyer still runs the firm’s full conflict check.
                  </p>
                ) : (
                  <ul className="mt-2 grid gap-3 text-sm leading-relaxed text-text-2">
                    {run.conflicts.map((c) => (
                      <li key={`${c.party}-${c.entry.name}`}>
                        <p className="flex flex-wrap gap-x-3">
                          <span className="font-mono text-xs leading-5 text-red-400">{c.match === 'exact' ? 'EXACT' : 'SIMILAR'}</span>
                          <span className="text-text-1">
                            {c.party} ↔ {c.entry.name}
                          </span>
                          <span className="font-mono text-xs leading-5 text-text-3">{c.entry.matter}</span>
                        </p>
                        <p className="mt-1">{c.why} It may be a different person; a lawyer decides.</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {run.flags.length > 0 && (
                <div className="bg-ink-1 p-5">
                  <p className="font-mono text-xs text-text-3">FLAGS</p>
                  <ul className="mt-2 grid gap-2 text-sm leading-relaxed text-text-2">
                    {run.flags.map((f) => (
                      <li key={f.text} className="flex items-start gap-3">
                        <span className={`mt-0.5 w-14 shrink-0 font-mono text-xs ${FLAG[f.kind].className}`}>{FLAG[f.kind].tag}</span>
                        {f.text}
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
          <section aria-labelledby="draft-title" className="lg:col-span-7">
            <h3 id="draft-title" className="z-label">Draft first reply for lawyer review</h3>
            <div className="mt-4 border border-line bg-ink-1 p-5">
              <p className="font-mono text-xs text-text-3">To: {enquiry.replyTo}</p>
              <p className="mt-2 text-sm font-medium text-text-1">{run.draft.subject}</p>
              <label htmlFor="draft-body" className="sr-only">Reply body</label>
              <Textarea
                id="draft-body"
                value={draftBody}
                onChange={(e) => setDrafts((d) => ({ ...d, [enquiryId]: e.target.value }))}
                disabled={Boolean(decision)}
                rows={11}
                className="mt-4 leading-relaxed"
              />
              {run.conflicts.length > 0 && !decision && (
                <label className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-text-2">
                  <input
                    type="checkbox"
                    checked={Boolean(cleared[enquiryId])}
                    onChange={(e) =>
                      setCleared((c) => (e.target.checked ? { ...c, [enquiryId]: new Date().toISOString() } : without(c, enquiryId)))
                    }
                    className="mt-1 accent-[var(--color-volt)]"
                  />
                  I’m a lawyer at the firm. I’ve reviewed the possible conflicts above and this enquiry can get a reply.
                </label>
              )}
              {decision ? (
                <p role="status" className="mt-4 text-sm leading-relaxed text-text-1">
                  <span className={`font-mono text-xs ${decision.kind === 'approved' ? 'text-volt-text' : 'text-red-400'}`}>
                    {decision.kind === 'approved' ? 'APPROVED' : 'REJECTED'}
                  </span>{' '}
                  {decision.kind === 'approved'
                    ? `In a real build this would go to the firm's send queue${decision.edited ? ' with your edits' : ''}. This demo sends nothing.`
                    : 'Nothing is sent. In a real build the enquiry goes back to the intake queue with your reason.'}{' '}
                  <button onClick={() => setDecisions((d) => without(d, enquiryId))} className="text-text-3 underline hover:text-text-1">
                    Undo
                  </button>
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={() => decide('approved')} disabled={needsClearing || !draftBody.trim()} className="z-btn z-btn-primary z-cut-sm disabled:opacity-50">
                    Approve
                  </button>
                  <button onClick={() => decide('rejected')} className="z-btn z-btn-ghost z-cut-sm">
                    Reject
                  </button>
                  <p className="self-center text-sm text-text-3">
                    {needsClearing
                      ? 'Clear the possible conflicts before approving.'
                      : !draftBody.trim()
                        ? 'Write a reply before approving, or reject it.'
                        : 'Edit the text above before approving if you like.'}
                  </p>
                </div>
              )}
            </div>
          </section>

          <section aria-labelledby="log-title" className="lg:col-span-5">
            <h3 id="log-title" className="z-label">Audit log</h3>
            <ol className="mt-4 grid gap-px bg-line">
              {log.map((l, i) => (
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
