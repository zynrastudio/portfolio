import { NextResponse } from 'next/server';
import { after } from 'next/server';
import { checkBotId } from 'botid/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { normalizeUrl } from '@/lib/check/checks';
import { cleanReferrer, cleanUtm, utmLabel } from '@/lib/check/attribution';
import { logEvent } from '@/lib/check/events';
import { allow, CAPS, clientIp, DAY } from '@/lib/check/limits';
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
  utm: z.record(z.string(), z.unknown()).optional(),
  referrer: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  const { isBot } = await checkBotId();
  if (isBot) return NextResponse.json({ error: 'Automated requests are not allowed.' }, { status: 403 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  const url = parsed.success ? normalizeUrl(parsed.data.url) : null;
  if (!parsed.success || !url) return NextResponse.json({ error: 'Enter a valid work email.' }, { status: 400 });
  const { email, name, referrer } = parsed.data;
  const utm = cleanUtm(parsed.data.utm);

  if (!allow(`report:${clientIp(request)}`, CAPS.reportsPerVisitor, DAY) || !allow(`report:${email}`, CAPS.reportsPerVisitor, DAY)) {
    return NextResponse.json(
      { error: `You’ve asked for ${CAPS.reportsPerVisitor} reports today, the daily limit. Please try again tomorrow, or email ${siteConfig.links.email} and we’ll send it.` },
      { status: 429 },
    );
  }
  if (!allow('report:all', CAPS.reportsPerDay, DAY)) {
    return NextResponse.json(
      { error: `We’ve written as many reports as we can for today. Please try again tomorrow, or email ${siteConfig.links.email} and we’ll send yours.` },
      { status: 429 },
    );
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
      await logEvent({ event: 'report_requested', domain: result.domain, score: result.score, utm, referrer });
      const gaps = site.gaps as string[];
      const reportText = [report.summary, ...report.fixes.map((f, i) => `${i + 1}. ${f.title}: ${f.why}`)].join('\n');
      let notionUrl: string | undefined;
      try {
        notionUrl = await saveInboundLead({ domain: result.domain, website: result.url, email, name, readiness: result.score, gaps, report: reportText, utm: utmLabel(utm) });
      } catch (err) {
        console.error('Check lead Notion error:', err);
      }
      try {
        const link = notionUrl ? ` · <a href="${escapeHtml(notionUrl)}">Notion</a>` : '';
        const source = utmLabel(utm) || (cleanReferrer(referrer) ? `referrer ${cleanReferrer(referrer)}` : 'direct');
        await sendTelegram(`<b>New /check report</b>: ${escapeHtml(result.domain)} (${result.score}/100) · ${escapeHtml(email)} · ${escapeHtml(source)}${link}`);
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
