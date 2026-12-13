import type { ReactNode } from 'react';
import type { RichTextItemResponse } from '@notionhq/client/build/src/api-endpoints';
import type { NotionBlock } from '@/lib/notion-articles';

function Rich({ text }: { text: RichTextItemResponse[] }) {
  return (
    <>
      {text.map((t, i) => {
        let node: ReactNode = t.plain_text;
        const a = t.annotations;
        if (a.code) node = <code>{node}</code>;
        if (a.bold) node = <strong>{node}</strong>;
        if (a.italic) node = <em>{node}</em>;
        if (a.strikethrough) node = <s>{node}</s>;
        if (a.underline) node = <u>{node}</u>;
        if (t.href) {
          const external = /^https?:/.test(t.href);
          node = (
            <a href={t.href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
              {node}
            </a>
          );
        }
        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

const fileUrl = (f: { type: 'external'; external: { url: string } } | { type: 'file'; file: { url: string } }) =>
  f.type === 'external' ? f.external.url : f.file.url;

function Block({ block }: { block: NotionBlock }) {
  const kids = block.children?.length ? <NotionBlocks blocks={block.children} /> : null;
  switch (block.type) {
    case 'paragraph':
      return (
        <p>
          <Rich text={block.paragraph.rich_text} />
        </p>
      );
    case 'heading_1':
    case 'heading_2': {
      const text = block.type === 'heading_1' ? block.heading_1.rich_text : block.heading_2.rich_text;
      return (
        <>
          <h2 id={slugify(text)}>
            <Rich text={text} />
          </h2>
          {kids}
        </>
      );
    }
    case 'heading_3':
      return (
        <>
          <h3 id={slugify(block.heading_3.rich_text)}>
            <Rich text={block.heading_3.rich_text} />
          </h3>
          {kids}
        </>
      );
    case 'bulleted_list_item':
      return (
        <li>
          <Rich text={block.bulleted_list_item.rich_text} />
          {kids}
        </li>
      );
    case 'numbered_list_item':
      return (
        <li>
          <Rich text={block.numbered_list_item.rich_text} />
          {kids}
        </li>
      );
    case 'to_do':
      return (
        <div>
          {block.to_do.checked ? '☑' : '☐'} <Rich text={block.to_do.rich_text} />
          {kids}
        </div>
      );
    case 'quote':
      return (
        <blockquote>
          <Rich text={block.quote.rich_text} />
          {kids}
        </blockquote>
      );
    case 'callout':
      return (
        <div className="callout">
          {block.callout.icon?.type === 'emoji' && <span aria-hidden="true">{block.callout.icon.emoji}</span>}
          <div>
            <Rich text={block.callout.rich_text} />
            {kids}
          </div>
        </div>
      );
    case 'toggle':
      return (
        <details>
          <summary>
            <Rich text={block.toggle.rich_text} />
          </summary>
          {kids}
        </details>
      );
    case 'code':
      return (
        <pre>
          <code data-lang={block.code.language}>{block.code.rich_text.map((t) => t.plain_text).join('')}</code>
        </pre>
      );
    case 'divider':
      return <hr />;
    case 'image': {
      const caption = block.image.caption;
      const alt = caption.map((t) => t.plain_text).join('') || '';
      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element -- Notion-hosted, signed URLs */}
          <img src={fileUrl(block.image)} alt={alt} loading="lazy" />
          {caption.length > 0 && (
            <figcaption>
              <Rich text={caption} />
            </figcaption>
          )}
        </figure>
      );
    }
    case 'video': {
      const url = fileUrl(block.video);
      const yt = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\//.test(url) && url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
      const vimeo = url.match(/vimeo\.com\/(\d+)/);
      const src = yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}` : vimeo ? `https://player.vimeo.com/video/${vimeo[1]}?dnt=1` : null;
      return src ? (
        <div className="relative aspect-video">
          <iframe src={src} title="Embedded video" loading="lazy" allow="fullscreen; picture-in-picture" className="absolute inset-0 h-full w-full" />
        </div>
      ) : (
        <video src={url} controls preload="metadata" className="w-full" />
      );
    }
    case 'bookmark':
    case 'embed': {
      const url = block.type === 'bookmark' ? block.bookmark.url : block.embed.url;
      return (
        <p>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {url}
          </a>
        </p>
      );
    }
    case 'table':
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <tbody>
              {block.children?.map((row, r) =>
                row.type === 'table_row' ? (
                  <tr key={row.id} className="border-b border-line">
                    {row.table_row.cells.map((cell, c) => {
                      const Cell = r === 0 && block.table.has_column_header ? 'th' : 'td';
                      return (
                        <Cell key={c} className="py-2 pr-4 align-top">
                          <Rich text={cell} />
                        </Cell>
                      );
                    })}
                  </tr>
                ) : null,
              )}
            </tbody>
          </table>
        </div>
      );
    default:
      return kids;
  }
}

export function slugify(text: RichTextItemResponse[]) {
  return text
    .map((t) => t.plain_text)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/** Renders Notion blocks, grouping consecutive list items into <ul>/<ol>. */
export default function NotionBlocks({ blocks }: { blocks: NotionBlock[] }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const type = blocks[i].type;
    if (type === 'bulleted_list_item' || type === 'numbered_list_item') {
      const group: NotionBlock[] = [];
      while (i < blocks.length && blocks[i].type === type) group.push(blocks[i++]);
      i--;
      const List = type === 'bulleted_list_item' ? 'ul' : 'ol';
      out.push(
        <List key={group[0].id}>
          {group.map((b) => (
            <Block key={b.id} block={b} />
          ))}
        </List>,
      );
    } else {
      out.push(<Block key={blocks[i].id} block={blocks[i]} />);
    }
  }
  return <>{out}</>;
}
