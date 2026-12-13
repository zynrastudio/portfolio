import { NextResponse } from 'next/server';
import { after } from 'next/server';
import { checkBotId } from 'botid/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { normalizeUrl } from '@/lib/check/checks';
import { allow, clientIp, DAY } from '@/lib/check/limits';
import { reportEmail, writeReport } from '@/lib/check/report';
import { runCheck } from '@/lib/check/run';
import { saveInboundLead } from '@/lib/prospects/notion';
import { escapeHtml, sendTelegram } from '@/lib/prospects/telegram';
import { siteConfig } from '@/lib/seo-config';

export const maxDuration = 120;

const schema = z.object({
  url: z.string().min(3).max(300),
  email: z.string().trim().toLowerCase().email().max(200),
  name: z.string().trim().max(100).optional(),
});

export async function POST(request: Request) {
  const { isBot } = await checkBotId();
  if (isBot) return NextResponse.json({ error: 'Automated requests are not allowed.' }, { status: 403 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  const url = parsed.success ? normalizeUrl(parsed.data.url) : null;
  if (!parsed.success || !url) return NextResponse.json({ error: 'Enter a valid work email.' }, { status: 400 });
  const { email, name } = parsed.data;

  if (!allow(`report:${clientIp(request)}`, 3, DAY) || !allow(`report:${email}`, 3, DAY) || !allow('report:all', 300, DAY)) {
    return NextResponse.json({ error: 'You’ve reached today’s report limit. Try again tomorrow.' }, { status: 429 });
  }
  if (!process.env.RESEND_API_KEY) return NextResponse.json({ error: 'Email isn’t set up yet. Please try later.' }, { status: 503 });

  try {
    const checked = await runCheck(url);
    if (!checked) return NextResponse.json({ error: 'We couldn’t load that site anymore. Try running the check again.' }, { status: 422 });
    const { result, site } = checked;
    const report = await writeReport(result, site);
    const message = reportEmail(result, report);

    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: 'Bright at Zynra Studio <contact@zynra.studio>',
      to: email,
      replyTo: siteConfig.links.email,
      subject: message.subject,
      html: message.html,
      text: message.text,
    });
    if (error) {
      console.error('Check report email error:', error);
      return NextResponse.json({ error: 'We couldn’t send the email. Check the address and try again.' }, { status: 502 });
    }

    after(async () => {
      const gaps = site.gaps as string[];
      const reportText = [report.summary, ...report.fixes.map((f, i) => `${i + 1}. ${f.title}: ${f.why}`)].join('\n');
      let notionUrl: string | undefined;
      try {
        notionUrl = await saveInboundLead({ domain: result.domain, website: result.url, email, name, readiness: result.score, gaps, report: reportText });
      } catch (err) {
        console.error('Check lead Notion error:', err);
      }
      try {
        const link = notionUrl ? ` · <a href="${escapeHtml(notionUrl)}">Notion</a>` : '';
        await sendTelegram(`<b>New /check report</b>: ${escapeHtml(result.domain)} (${result.score}/100) · ${escapeHtml(email)}${link}`);
      } catch (err) {
        console.error('Check lead Telegram error:', err);
      }
    });

    return NextResponse.json({ sent: true });
  } catch (err) {
    console.error('Check report error:', err);
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}
