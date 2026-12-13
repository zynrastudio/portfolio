import { Client, isFullBlock, isFullPage } from '@notionhq/client';
import type { BlockObjectResponse, PageObjectResponse, RichTextItemResponse } from '@notionhq/client/build/src/api-endpoints';

/**
 * Articles CMS backed by a Notion database.
 * Expected properties: Title (title), Slug (rich text), Summary (rich text), Published (checkbox),
 * Date (date), Tags (multi-select), Author (rich text), Cover (files, optional).
 * Defaults to the "Zynra Insights" database; NOTION_ARTICLES_API_KEY must be an integration connected to it.
 */

export interface Article {
  id: string;
  title: string;
  slug: string;
  summary: string;
  date: string;
  updated: string;
  tags: string[];
  author: string;
  cover?: string;
}

export type NotionBlock = BlockObjectResponse & { children?: NotionBlock[] };

const databaseId = process.env.NOTION_ARTICLES_DATABASE_ID || '435f62266c44816eafa9e82c6887cc81';
const apiKey = process.env.NOTION_ARTICLES_API_KEY || process.env.NOTION_API_KEY;

export const articlesEnabled = Boolean(databaseId && apiKey);

let client: Client | null = null;
const notion = () => (client ??= new Client({ auth: apiKey }));

let dataSourceId: string | null = null;
async function getDataSourceId() {
  if (dataSourceId) return dataSourceId;
  const db = await notion().databases.retrieve({ database_id: databaseId! });
  const id = 'data_sources' in db ? db.data_sources[0]?.id : undefined;
  if (!id) throw new Error('Notion articles database has no data source');
  dataSourceId = id;
  return id;
}

const plain = (rt: RichTextItemResponse[] = []) => rt.map((t) => t.plain_text).join('');

function prop(page: PageObjectResponse, name: string) {
  return page.properties[name];
}

function toArticle(page: PageObjectResponse): Article | null {
  const title = prop(page, 'Title');
  const slug = prop(page, 'Slug');
  const summary = prop(page, 'Summary');
  const date = prop(page, 'Date');
  const tags = prop(page, 'Tags');
  const author = prop(page, 'Author');
  const cover = prop(page, 'Cover');

  const slugText = slug?.type === 'rich_text' ? plain(slug.rich_text).trim() : '';
  const titleText = title?.type === 'title' ? plain(title.title).trim() : '';
  if (!slugText || !titleText) return null;

  // Notion-hosted files expire after about an hour, so only external links can override the generated cover.
  let coverUrl: string | undefined;
  const file = cover?.type === 'files' ? cover.files[0] : undefined;
  if (file?.type === 'external') coverUrl = file.external.url;
  else if (page.cover?.type === 'external') coverUrl = page.cover.external.url;

  return {
    id: page.id,
    title: titleText,
    slug: slugText,
    summary: summary?.type === 'rich_text' ? plain(summary.rich_text) : '',
    date: (date?.type === 'date' && date.date?.start) || page.created_time,
    updated: page.last_edited_time,
    tags: tags?.type === 'multi_select' ? tags.multi_select.map((t) => t.name) : [],
    author: (author?.type === 'rich_text' && plain(author.rich_text)) || 'Zynra Studio',
    cover: coverUrl,
  };
}

export async function getArticles(): Promise<Article[]> {
  if (!articlesEnabled) return [];
  try {
    const dataSourceId = await getDataSourceId();
    const pages: PageObjectResponse[] = [];
    let cursor: string | undefined;
    do {
      const res = await notion().dataSources.query({
        data_source_id: dataSourceId,
        filter: { property: 'Published', checkbox: { equals: true } },
        sorts: [{ property: 'Date', direction: 'descending' }],
        page_size: 100,
        start_cursor: cursor,
      });
      pages.push(...res.results.filter(isFullPage));
      cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined;
    } while (cursor);
    return pages.map(toArticle).filter((a): a is Article => a !== null);
  } catch (error) {
    console.error('Failed to load articles from Notion:', error);
    return [];
  }
}

export async function getArticle(slug: string): Promise<Article | null> {
  const articles = await getArticles();
  return articles.find((a) => a.slug === slug) ?? null;
}

async function listChildren(blockId: string, depth = 0): Promise<NotionBlock[]> {
  const blocks: NotionBlock[] = [];
  let cursor: string | undefined;
  do {
    const res = await notion().blocks.children.list({ block_id: blockId, start_cursor: cursor, page_size: 100 });
    for (const block of res.results) {
      if (!isFullBlock(block)) continue;
      const b: NotionBlock = block;
      if (block.has_children && depth < 2 && block.type !== 'child_page' && block.type !== 'child_database') {
        b.children = await listChildren(block.id, depth + 1);
      }
      blocks.push(b);
    }
    cursor = res.has_more ? (res.next_cursor ?? undefined) : undefined;
  } while (cursor);
  return blocks;
}

export async function getArticleBlocks(pageId: string): Promise<NotionBlock[]> {
  if (!articlesEnabled) return [];
  return listChildren(pageId);
}

export function blocksToText(blocks: NotionBlock[]): string {
  return blocks
    .map((b) => {
      const data = (b as unknown as Record<string, { rich_text?: RichTextItemResponse[] }>)[b.type];
      const text = data?.rich_text ? plain(data.rich_text) : '';
      return [text, b.children ? blocksToText(b.children) : ''].filter(Boolean).join('\n');
    })
    .filter(Boolean)
    .join('\n');
}
