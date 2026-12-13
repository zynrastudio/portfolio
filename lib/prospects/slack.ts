import type { Prospect } from './types';

export async function postDigest(saved: { prospect: Prospect; url?: string }[], notes: string[]) {
  const token = process.env.SLACK_BOT_TOKEN;
  const channel = process.env.PROSPECT_SLACK_CHANNEL;
  if (!token || !channel) return false;

  const top = [...saved].sort((a, b) => b.prospect.score - a.prospect.score);
  const lines = top.map(({ prospect: p, url }) => {
    const name = url ? `<${url}|${p.company}>` : p.company;
    const tag = p.channel === 'LinkedIn only' ? ' · LinkedIn only' : '';
    return `• *${name}* (${p.score}) · ${p.region}${tag} · ${p.source}: ${p.signal.slice(0, 110)}`;
  });
  const text = saved.length
    ? `*${saved.length} new prospects for review* in Zynra Prospects. Set Status to Approved to queue them.\n${lines.join('\n')}`
    : '*No new prospects today.*';

  const res = await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8', authorization: `Bearer ${token}` },
    body: JSON.stringify({ channel, text: notes.length ? `${text}\n_${notes.join(' · ')}_` : text, unfurl_links: false }),
  });
  const data = (await res.json()) as { ok: boolean; error?: string };
  if (!data.ok) throw new Error(`Slack: ${data.error}`);
  return true;
}
