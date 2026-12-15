import { scoreBand } from './checks';
import { cleanReferrer, cleanUtm, type CheckEvent } from './attribution';

export interface EventInput {
  event: CheckEvent;
  domain?: string;
  score?: number;
  channel?: 'x' | 'linkedin';
  utm?: unknown;
  referrer?: unknown;
}

// First-party event log in Supabase (table check_events); the anon key can only insert.
export async function logEvent(e: EventInput) {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!base || !key) return;
  const score = typeof e.score === 'number' && e.score >= 0 && e.score <= 100 ? Math.round(e.score) : null;
  const row = {
    event: e.event,
    domain: e.domain?.slice(0, 253) || null,
    score,
    score_band: score === null ? null : scoreBand(score),
    channel: e.channel ?? null,
    referrer: cleanReferrer(e.referrer) ?? null,
    ...cleanUtm(e.utm),
  };
  try {
    const res = await fetch(`${base}/rest/v1/check_events`, {
      method: 'POST',
      headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json', prefer: 'return=minimal' },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error('Check event log error:', res.status, await res.text());
  } catch (err) {
    console.error('Check event log error:', err);
  }
}
