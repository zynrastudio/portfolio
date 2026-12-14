import { visibleText } from './gaps';
import { decodeEntities, domainOf, fetchText } from './http';

export interface ContactEmail {
  email: string;
  foundOn: string;
}

const EMAIL_RE = /[a-z0-9][a-z0-9._%+-]{0,63}@(?:[a-z0-9-]+\.)+[a-z]{2,24}/gi;
const CONTACT_LINK_RE = /href=["']([^"'#]*?\/(?:contact|contact-us|contactus|get-in-touch|about|about-us|kontakt|impressum)(?:\.html?|\.php)?\/?)["']/gi;
const FALLBACK_PATHS = ['/contact', '/contact-us'];

// Inboxes that are wrong for a first business email, or are not monitored.
const SKIP_LOCAL =
  /^(no-?reply|do-?not-?reply|bounce|mailer-daemon|postmaster|abuse|webmaster|hostmaster|privacy|gdpr|dpo|data-?protection|legal|compliance|security|unsubscribe|careers|jobs|hiring|recruit(ing|ment)?|hr|talent|apply|applications|press|media|pr|invoices?|billing|accounts-?payable|ap|payroll|complaints?)$/;
const ROLE_LOCAL =
  /^(hello|hi|hey|contact|info|enquiries|enquiry|inquiries|inquiry|office|team|admin|founders?|ceo|sales|partnerships?|business|intake|referrals?|appointments?|reception|frontdesk|general|mail)$/;

// Cloudflare email protection replaces addresses with a hex string XOR-ed with its first byte.
function decodeCfEmail(hex: string) {
  const key = parseInt(hex.slice(0, 2), 16);
  let out = '';
  for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return out;
}

export function emailsIn(html: string) {
  const found = new Set<string>();
  const add = (raw: string) => {
    for (const m of decodeEntities(raw).matchAll(EMAIL_RE)) found.add(m[0].toLowerCase().replace(/^[._%+-]+|[._%+-]+$/g, ''));
  };
  for (const m of html.matchAll(/href=["']mailto:([^"'?]+)/gi)) {
    try {
      add(decodeURIComponent(m[1]));
    } catch {
      add(m[1]);
    }
  }
  for (const m of html.matchAll(/data-cfemail=["']([0-9a-f]+)["']/gi)) add(decodeCfEmail(m[1]));
  for (const m of html.matchAll(/\/cdn-cgi\/l\/email-protection#([0-9a-f]+)/gi)) add(decodeCfEmail(m[1]));
  add(visibleText(html));
  return [...found];
}

// Only the company's own domain: no personal webmail, no vendor or agency addresses from the footer.
function onCompanyDomain(email: string, siteDomain: string) {
  const host = email.split('@')[1];
  if (/\.(png|jpe?g|gif|webp|svg|avif|css|js)$/.test(host)) return false;
  return host === siteDomain || host.endsWith(`.${siteDomain}`) || siteDomain.endsWith(`.${host}`);
}

export function pickEmail(emails: string[], siteDomain: string, founder?: string | null) {
  const first = founder?.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '');
  const last = founder?.trim().split(/\s+/).slice(-1)[0]?.toLowerCase().replace(/[^a-z]/g, '');
  const rank = (email: string) => {
    const local = email.split('@')[0];
    if (first && first.length > 1 && (local === first || local.startsWith(`${first}.`) || local === `${first[0]}${last}`)) return 0;
    if (ROLE_LOCAL.test(local)) return 1;
    if (local === 'support' || local === 'help') return 3;
    return 2;
  };
  return emails
    .filter((e) => onCompanyDomain(e, siteDomain))
    .filter((e) => !SKIP_LOCAL.test(e.split('@')[0]) && !/^[0-9a-f]{16,}$/.test(e.split('@')[0]))
    .sort((a, b) => rank(a) - rank(b))[0];
}

function contactLinks(html: string, finalUrl: string) {
  const origin = new URL(finalUrl).origin;
  const urls = new Set<string>();
  for (const m of html.matchAll(CONTACT_LINK_RE)) {
    try {
      const u = new URL(decodeEntities(m[1]), finalUrl);
      if (u.origin === origin) urls.add(u.toString().replace(/\/$/, ''));
    } catch {}
  }
  // Contact pages before about pages.
  const links = [...urls].sort((a, b) => Number(/about/i.test(a)) - Number(/about/i.test(b)));
  return links.length ? links.slice(0, 2) : FALLBACK_PATHS.map((p) => `${origin}${p}`);
}

// Finds a work email the company publishes on its own website: the home page first, then up to two contact or about pages.
export async function findContactEmail(html: string, finalUrl: string, founder?: string | null): Promise<ContactEmail | undefined> {
  const siteDomain = domainOf(finalUrl);
  if (!siteDomain) return undefined;
  const home = pickEmail(emailsIn(html), siteDomain, founder);
  const pages: { url: string; emails: string[] }[] = [{ url: finalUrl, emails: emailsIn(html) }];
  if (!home || !ROLE_LOCAL.test(home.split('@')[0])) {
    for (const url of contactLinks(html, finalUrl)) {
      try {
        const { res, text } = await fetchText(url, 8000, { accept: 'text/html' });
        if (res.ok) pages.push({ url, emails: emailsIn(text) });
      } catch {}
    }
  }
  const best = pickEmail(pages.flatMap((p) => p.emails), siteDomain, founder);
  if (!best) return undefined;
  return { email: best, foundOn: pages.find((p) => p.emails.includes(best))!.url };
}
