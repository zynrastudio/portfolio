import { Client } from '@notionhq/client';
import type { Prospect } from './types';

const databaseId = process.env.NOTION_PROSPECTS_DATABASE_ID || '435f62266c4481eab1f4fbee8904b057';

let client: Client | undefined;
let dataSourceId: string | undefined;

function notion() {
  const auth = process.env.NOTION_PROSPECTS_API_KEY || process.env.NOTION_ARTICLES_API_KEY || process.env.NOTION_API_KEY;
  if (!auth) throw new Error('No Notion API key is set');
  return (client ??= new Client({ auth }));
}

async function source() {
  if (dataSourceId) return dataSourceId;
  const db = await notion().databases.retrieve({ database_id: databaseId });
  const id = 'data_sources' in db ? db.data_sources[0]?.id : undefined;
  if (!id) throw new Error('Zynra Prospects database has no data source');
  return (dataSourceId = id);
}

const text = (value: string | null | undefined) => ({
  rich_text: (value ?? '')
    .match(/[\s\S]{1,1900}/g)
    ?.slice(0, 50)
    .map((content) => ({ type: 'text' as const, text: { content } })) ?? [],
});
const select = (name: string) => ({ select: { name } });
const url = (value: string | undefined) => ({ url: value || null });

export async function alreadyKnown(domain: string | undefined, company: string) {
  const data_source_id = await source();
  const filter = domain
    ? { or: [{ property: 'Domain', rich_text: { equals: domain } }, { property: 'Company', title: { equals: company } }] }
    : { property: 'Company', title: { equals: company } };
  const res = await notion().dataSources.query({ data_source_id, filter, page_size: 1 });
  return res.results.length > 0;
}

export async function saveProspect(p: Prospect) {
  const data_source_id = await source();
  const page = await notion().pages.create({
    parent: { type: 'data_source_id', data_source_id },
    properties: {
      Company: { title: [{ type: 'text', text: { content: p.company.slice(0, 200) } }] },
      Status: select('New'),
      Score: { number: p.score },
      Region: select(p.region),
      Country: text(p.country),
      Channel: select(p.channel),
      Source: select(p.source),
      Track: select(p.track),
      Signal: text(p.signal),
      Website: url(p.website),
      Domain: text(p.domain),
      Founder: text(p.founder),
      ...(p.contactEmail ? { Email: { email: p.contactEmail } } : {}),
      Gaps: { multi_select: p.gaps.map((name) => ({ name })) },
      Audit: text(p.contactFoundOn ? `${p.audit}\n\nEmail found on ${p.contactFoundOn}` : p.audit),
      ...(p.opportunities?.length ? { Opportunities: text(p.opportunities.map((o, i) => `${i + 1}. ${o}`).join('\n')) } : {}),
      Subject: text(p.subject),
      'First email': text(p.email),
      'Source link': url(p.sourceUrl),
      Found: { date: { start: new Date().toISOString().slice(0, 10) } },
    },
  });
  return 'url' in page ? page.url : undefined;
}

export interface InboundLead {
  domain: string;
  website: string;
  email: string;
  name?: string;
  readiness: number;
  gaps: string[];
  report: string;
  utm?: string;
}

// People who asked for a report on zynra.studio/check. They contacted us, so they skip the cold-outreach approval rules.
export async function saveInboundLead(l: InboundLead) {
  const data_source_id = await source();
  const page = await notion().pages.create({
    parent: { type: 'data_source_id', data_source_id },
    properties: {
      Company: { title: [{ type: 'text', text: { content: l.domain.slice(0, 200) } }] },
      Status: select('New'),
      Channel: select('Email'),
      Source: select('Check tool'),
      Signal: text(`Requested the free launch-readiness report on zynra.studio/check. Readiness ${l.readiness}/100.`),
      Website: url(l.website),
      Domain: text(l.domain),
      Founder: text(l.name),
      Email: { email: l.email },
      Gaps: { multi_select: l.gaps.map((name) => ({ name })) },
      Audit: text(l.report),
      'Source link': url('https://zynra.studio/check'),
      UTM: text(l.utm || 'direct'),
      Found: { date: { start: new Date().toISOString().slice(0, 10) } },
    },
  });
  return 'url' in page ? page.url : undefined;
}

export interface ApprovedLead {
  pageId: string;
  company: string;
  email: string;
  founder: string;
  website: string;
  subject: string;
  body: string;
}

type Props = Record<string, { type: string; [key: string]: unknown }>;
const plain = (props: Props, name: string) => {
  const p = props[name] as { rich_text?: { plain_text: string }[]; title?: { plain_text: string }[] } | undefined;
  return (p?.rich_text ?? p?.title ?? []).map((t) => t.plain_text).join('');
};

export async function approvedEmailLeads(): Promise<ApprovedLead[]> {
  const data_source_id = await source();
  const res = await notion().dataSources.query({
    data_source_id,
    page_size: 100,
    filter: {
      and: [
        { property: 'Status', select: { equals: 'Approved' } },
        { property: 'Channel', select: { equals: 'Email' } },
        { property: 'Email', email: { is_not_empty: true } },
      ],
    },
  });
  return res.results.flatMap((page) => {
    if (!('properties' in page)) return [];
    const props = page.properties as Props;
    return [
      {
        pageId: page.id,
        company: plain(props, 'Company'),
        email: (props.Email as { email?: string | null }).email ?? '',
        founder: plain(props, 'Founder'),
        website: (props.Website as { url?: string | null }).url ?? '',
        subject: plain(props, 'Subject'),
        body: plain(props, 'First email'),
      },
    ];
  });
}

export interface LeadMissingEmail {
  pageId: string;
  company: string;
  website: string;
  founder: string;
  audit: string;
}

// New email-channel leads saved before the engine looked up contact emails, or where none was found yet.
export async function leadsMissingEmail(): Promise<LeadMissingEmail[]> {
  const data_source_id = await source();
  const leads: LeadMissingEmail[] = [];
  let cursor: string | undefined;
  do {
    const res = await notion().dataSources.query({
      data_source_id,
      page_size: 100,
      start_cursor: cursor,
      filter: {
        and: [
          { property: 'Status', select: { equals: 'New' } },
          { property: 'Channel', select: { equals: 'Email' } },
          { property: 'Email', email: { is_empty: true } },
          { property: 'Website', url: { is_not_empty: true } },
        ],
      },
    });
    for (const page of res.results) {
      if (!('properties' in page)) continue;
      const props = page.properties as Props;
      leads.push({
        pageId: page.id,
        company: plain(props, 'Company'),
        website: (props.Website as { url?: string | null }).url ?? '',
        founder: plain(props, 'Founder'),
        audit: plain(props, 'Audit'),
      });
    }
    cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined;
  } while (cursor);
  return leads;
}

export async function setLeadEmail(lead: LeadMissingEmail, email: string, foundOn: string) {
  await notion().pages.update({
    page_id: lead.pageId,
    properties: { Email: { email }, Audit: text(`${lead.audit}\n\nEmail found on ${foundOn}`) },
  });
}

export async function markSent(pageId: string) {
  await notion().pages.update({ page_id: pageId, properties: { Status: select('Sent') } });
}
