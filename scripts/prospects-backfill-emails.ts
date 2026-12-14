/**
 * Finds published work emails for New email-channel leads in Zynra Prospects that have none yet.
 *
 * Usage:
 *   NOTION_API_KEY=... npx tsx scripts/prospects-backfill-emails.ts          # preview only
 *   NOTION_API_KEY=... npx tsx scripts/prospects-backfill-emails.ts --write  # save to Notion
 */
import { findContactEmail } from '../lib/prospects/contacts';
import { checkSite } from '../lib/prospects/gaps';
import { domainOf, mapLimit } from '../lib/prospects/http';
import { leadsMissingEmail, setLeadEmail } from '../lib/prospects/notion';

const write = process.argv.includes('--write');

async function main() {
  const leads = await leadsMissingEmail();
  console.log(`${leads.length} leads without an email`);
  let found = 0;
  await mapLimit(leads, 4, async (lead) => {
    const site = await checkSite(lead.website);
    // A saved site that now redirects to another domain may belong to someone else; leave those for a person to check.
    if (site.finalUrl && domainOf(site.finalUrl) !== domainOf(lead.website)) {
      return console.log(`- ${lead.company}: redirects to ${domainOf(site.finalUrl)}, skipped`);
    }
    const contact = site.ok && site.html && site.finalUrl ? await findContactEmail(site.html, site.finalUrl, lead.founder) : undefined;
    if (!contact) return console.log(`- ${lead.company}: none found`);
    found++;
    console.log(`+ ${lead.company}: ${contact.email} (${contact.foundOn})`);
    if (write) await setLeadEmail(lead, contact.email, contact.foundOn);
  });
  console.log(`${found} of ${leads.length} found${write ? ' and saved' : ' (preview, nothing saved)'}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
