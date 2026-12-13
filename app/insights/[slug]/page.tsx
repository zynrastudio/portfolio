import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import ZRule from '@/components/zynra/z-rule';
import NotionBlocks from '@/components/zynra/notion-blocks';
import ShareButtons from '@/components/zynra/share-buttons';
import { generateMetadata as pageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { getArticle, getArticleBlocks, getArticles } from '@/lib/notion-articles';
import { coverSrc, coverUrl } from '@/lib/insight-cover';
import { siteConfig } from '@/lib/seo-config';
import { formatDate, jsonLd } from '@/lib/utils';

export const revalidate = 900;
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return pageMetadata({ title: 'Article not found', description: 'This article does not exist.', path: `/insights/${slug}`, noIndex: true });
  const meta = pageMetadata({
    title: article.title,
    description: article.summary,
    path: `/insights/${slug}`,
    image: coverUrl(article),
    keywords: article.tags,
  });
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: 'article', publishedTime: article.date, modifiedTime: article.updated, tags: article.tags },
  };
}

export default async function NotePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const blocks = await getArticleBlocks(article.id);
  const url = `${siteConfig.url}/insights/${slug}`;
  const shareText = `${article.title} via @zynrastudio`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.summary,
      url,
      mainEntityOfPage: url,
      datePublished: article.date,
      dateModified: article.updated,
      keywords: article.tags.join(', '),
      image: coverUrl(article),
      author: { '@type': article.author === siteConfig.name ? 'Organization' : 'Person', name: article.author },
      publisher: { '@id': `${siteConfig.url}/#organization` },
    },
    generateBreadcrumbSchema([
      { name: 'Home', url: siteConfig.url },
      { name: 'Insights', url: `${siteConfig.url}/insights` },
      { name: article.title, url },
    ]),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <Header />
      <main className="min-h-screen bg-ink-0 pt-32">
        <article className="z-wrap">
          <Link href="/insights" className="z-label hover:!text-text-1">
            ← Insights
          </Link>
          <header className="mt-10 max-w-4xl">
            <p className="z-label">
              <time dateTime={article.date}>{formatDate(article.date)}</time>
              {article.tags.length > 0 && ` · ${article.tags.join(' · ')}`}
            </p>
            <h1 className="z-display mt-6 text-[clamp(40px,5.4vw,80px)] text-text-1">{article.title}</h1>
            {article.summary && <p className="mt-8 max-w-2xl text-xl leading-relaxed text-text-2">{article.summary}</p>}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <p className="z-label">By {article.author}</p>
              <ShareButtons url={url} text={shareText} />
            </div>
          </header>
          <Image
            src={coverSrc(article)}
            alt={article.title}
            width={1200}
            height={630}
            priority
            unoptimized
            className="z-cut mt-14 h-auto w-full max-w-5xl border border-line"
          />
          <ZRule className="my-14" />
          <div className="z-prose mx-auto max-w-[68ch]">
            <NotionBlocks blocks={blocks} />
          </div>
          <div className="mx-auto max-w-[68ch] pb-24">
            <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
              <p className="z-label">Share this insight</p>
              <ShareButtons url={url} text={shareText} />
            </div>
            <aside className="z-cut mt-16 bg-ink-1 p-6">
              <p className="z-label">Free tool</p>
              <p className="mt-3 text-lg text-text-1">Is your AI product launch-ready?</p>
              <p className="mt-2 text-text-2">Paste your URL and get a score in about 15 seconds: speed, schema, llms.txt, AI-crawler access and more.</p>
              <Link href="/check" className="z-btn z-btn-primary z-cut-sm mt-5 inline-flex">
                Run the free check <span aria-hidden="true">/</span>
              </Link>
            </aside>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
