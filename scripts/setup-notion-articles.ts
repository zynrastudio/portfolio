/**
 * Creates the Notion database used as the Notes CMS.
 *
 * Usage:
 *   NOTION_API_KEY=... NOTION_ARTICLES_PARENT_PAGE_ID=... npx tsx scripts/setup-notion-articles.ts
 *
 * Share the parent page with your Notion integration first, then set the printed ID
 * as NOTION_ARTICLES_DATABASE_ID in Vercel.
 */
import { Client } from '@notionhq/client';

async function main() {
  const auth = process.env.NOTION_API_KEY;
  const parent = process.env.NOTION_ARTICLES_PARENT_PAGE_ID;
  if (!auth || !parent) throw new Error('Set NOTION_API_KEY and NOTION_ARTICLES_PARENT_PAGE_ID');

  const notion = new Client({ auth });
  const db = await notion.databases.create({
    parent: { type: 'page_id', page_id: parent },
    title: [{ type: 'text', text: { content: 'Zynra Notes' } }],
    initial_data_source: {
      properties: {
        Title: { title: {} },
        Slug: { rich_text: {} },
        Summary: { rich_text: {} },
        Published: { checkbox: {} },
        Date: { date: {} },
        Tags: { multi_select: { options: [{ name: 'AI' }, { name: 'GEO' }, { name: 'Design' }, { name: 'Engineering' }, { name: 'Studio' }] } },
        Author: { rich_text: {} },
        Cover: { files: {} },
      },
    },
  });
  console.log(`NOTION_ARTICLES_DATABASE_ID=${db.id}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
