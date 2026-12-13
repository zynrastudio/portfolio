import { approvedEmailLeads, markSent } from './notion';

export function sendingEnabled() {
  return Boolean(
    process.env.PROSPECT_SENDING_ENABLED === 'true' && process.env.INSTANTLY_API_KEY && process.env.INSTANTLY_CAMPAIGN_ID,
  );
}

// Adds approved leads to an Instantly campaign. The campaign's first step should use
// {{subject}} and {{body}} so each lead gets its reviewed Notion draft.
export async function pushApprovedToInstantly() {
  if (!sendingEnabled()) return { enabled: false, pushed: 0, failed: [] as string[] };
  const leads = await approvedEmailLeads();
  const failed: string[] = [];
  let pushed = 0;
  for (const lead of leads) {
    const res = await fetch('https://api.instantly.ai/api/v2/leads', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.INSTANTLY_API_KEY}` },
      body: JSON.stringify({
        campaign: process.env.INSTANTLY_CAMPAIGN_ID,
        email: lead.email,
        first_name: lead.founder.split(' ')[0] || undefined,
        last_name: lead.founder.split(' ').slice(1).join(' ') || undefined,
        company_name: lead.company,
        website: lead.website || undefined,
        skip_if_in_workspace: true,
        custom_variables: { subject: lead.subject, body: lead.body },
      }),
    });
    if (res.ok) {
      await markSent(lead.pageId);
      pushed++;
    } else {
      failed.push(`${lead.company}: ${res.status}`);
    }
  }
  return { enabled: true, pushed, failed };
}
