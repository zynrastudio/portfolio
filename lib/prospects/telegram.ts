import type { Prospect, Track } from './types';

const MAX_LENGTH = 4096;

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function postDigest(saved: { prospect: Prospect; url?: string }[], notes: string[], track: Track = 'Build/GEO') {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  const top = [...saved].sort((a, b) => b.prospect.score - a.prospect.score);
  const lines = top.map(({ prospect: p, url }) => {
    const name = url ? `<a href="${escape(url)}">${escape(p.company)}</a>` : escape(p.company);
    const tag = p.channel === 'LinkedIn only' ? ' · LinkedIn only' : p.contactEmail ? '' : ' · no email found';
    return `• <b>${name}</b> (${p.score}) · ${p.region}${tag} · ${p.source}: ${escape(p.signal.slice(0, 110))}`;
  });
  const footer = notes.length ? `\n<i>${escape(notes.join(' · ').slice(0, 500))}</i>` : '';
  let text = saved.length
    ? `<b>${track}: ${saved.length} new prospects for review</b> in Zynra Prospects. Set Status to Approved to queue them.`
    : `<b>${track}: no new prospects today.</b>`;
  for (const [i, line] of lines.entries()) {
    const more = `\n…and ${lines.length - i} more in Notion.`;
    if (text.length + line.length + 1 + footer.length + more.length > MAX_LENGTH) {
      text += more;
      break;
    }
    text += `\n${line}`;
  }

  return sendTelegram(`${text}${footer}`);
}

export async function sendTelegram(html: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: html.slice(0, MAX_LENGTH),
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
    }),
  });
  const data = (await res.json()) as { ok: boolean; description?: string };
  if (!data.ok) throw new Error(`Telegram: ${data.description}`);
  return true;
}

export const escapeHtml = escape;
