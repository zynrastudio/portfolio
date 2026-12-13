import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import ZRule from '@/components/zynra/z-rule';
import Slash from '@/components/zynra/slash';
import { generateMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { getArticles } from '@/lib/notion-articles';
import { siteConfig } from '@/lib/seo-config';
import { formatDate, jsonLd } from '@/lib/utils';

export const revalidate = 900;

export const metadata: Metadata = generateMetadata({
  title: 'Notes',
  description: 'Field notes from Zynra Studio on shipping AI products: design, engineering, activation and AI search visibility.',
  path: '/notes',
  keywords: ['AI product notes', 'AI startup blog', 'GEO', 'AI UX', 'product engineering'],
});

export default async function NotesPage() {
  const articles = await getArticles();
  const breadcrumb = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Notes', url: `${siteConfig.url}/notes` },
  ]);
  const blog = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${siteConfig.name} Notes`,
    url: `${siteConfig.url}/notes`,
    publisher: { '@id': `${siteConfig.url}/#organization` },
    blogPost: articles.map((a) => ({
      '@type': 'BlogPosting',
      headline: a.title,
      url: `${siteConfig.url}/notes/${a.slug}`,
      datePublished: a.date,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([breadcrumb, blog]) }} />
      <Header />
      <main className="min-h-screen bg-ink-0 pt-32">
        <div className="z-wrap">
          <p className="z-label">Notes</p>
          <h1 className="z-display mt-6 max-w-4xl text-[clamp(44px,6vw,88px)] text-text-1">
            What we learn shipping AI products<Slash />
          </h1>
          <ZRule className="mb-4 mt-16" />
          {articles.length === 0 ? (
            <p className="py-24 text-text-2">First notes are on the way.</p>
          ) : (
            <ul>
              {articles.map((a) => (
                <li key={a.id} className="border-b border-line">
                  <Link href={`/notes/${a.slug}`} className="group grid gap-3 py-8 lg:grid-cols-12 lg:items-baseline">
                    <time dateTime={a.date} className="z-label lg:col-span-2">
                      {formatDate(a.date)}
                    </time>
                    <h2 className="text-2xl font-medium tracking-[-0.02em] text-text-1 transition-colors group-hover:text-volt lg:col-span-6">{a.title}</h2>
                    <p className="text-sm leading-relaxed text-text-2 lg:col-span-3">{a.summary}</p>
                    <span className="z-label hidden justify-self-end group-hover:text-volt lg:col-span-1 lg:block">Read</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="h-24" />
      </main>
      <Footer />
    </>
  );
}
