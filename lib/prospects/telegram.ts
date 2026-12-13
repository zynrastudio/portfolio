import type { Prospect } from './types';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function postDigest(saved: { prospect: Prospect; url?: string }[], notes: string[]) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  const top = [...saved].sort((a, b) => b.prospect.score - a.prospect.score);
  const lines = top.map(({ prospect: p, url }) => {
    const name = url ? `<a href="${escape(url)}">${escape(p.company)}</a>` : escape(p.company);
    const tag = p.channel === 'LinkedIn only' ? ' · LinkedIn only' : '';
    return `• <b>${name}</b> (${p.score}) · ${p.region}${tag} · ${p.source}: ${escape(p.signal.slice(0, 110))}`;
  });
  const text = saved.length
    ? `<b>${saved.length} new prospects for review</b> in Zynra Prospects. Set Status to Approved to queue them.\n${lines.join('\n')}`
    : '<b>No new prospects today.</b>';
  const footer = notes.length ? `\n<i>${escape(notes.join(' · ').slice(0, 500))}</i>` : '';

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: `${text}${footer}`.slice(0, 4096),
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
    }),
  });
  const data = (await res.json()) as { ok: boolean; description?: string };
  if (!data.ok) throw new Error(`Telegram: ${data.description}`);
  return true;
}
