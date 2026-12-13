import type { Metadata } from 'next';
import { Suspense } from 'react';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import ZRule from '@/components/zynra/z-rule';
import Slash from '@/components/zynra/slash';
import { generateMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { getArticles } from '@/lib/notion-articles';
import InsightsList, { InsightsListView } from '@/components/zynra/insights-list';
import { coverUrl } from '@/lib/insight-cover';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';

export const revalidate = 900;

export const metadata: Metadata = generateMetadata({
  title: 'Insights',
  description: 'Insights from Zynra Studio on shipping AI products: design, engineering, activation and AI search visibility.',
  path: '/insights',
  keywords: ['AI product insights', 'AI startup blog', 'GEO', 'AI UX', 'product engineering'],
});

export default async function InsightsPage() {
  const articles = await getArticles();
  const items = articles.map(({ id, slug, title, summary, date, tags, cover }) => ({ id, slug, title, summary, date, tags, cover }));
  const breadcrumb = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Insights', url: `${siteConfig.url}/insights` },
  ]);
  const blog = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${siteConfig.name} Insights`,
    url: `${siteConfig.url}/insights`,
    publisher: { '@id': `${siteConfig.url}/#organization` },
    blogPost: articles.map((a) => ({
      '@type': 'BlogPosting',
      headline: a.title,
      url: `${siteConfig.url}/insights/${a.slug}`,
      datePublished: a.date,
      image: coverUrl(a),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([breadcrumb, blog]) }} />
      <Header />
      <main className="min-h-screen bg-ink-0 pt-32">
        <div className="z-wrap">
          <p className="z-label">Insights</p>
          <h1 className="z-display mt-6 max-w-4xl text-[clamp(44px,6vw,88px)] text-text-1">
            What we learn shipping AI products<Slash />
          </h1>
          <ZRule className="mb-4 mt-16" />
          {articles.length === 0 ? (
            <p className="py-24 text-text-2">First insights are on the way.</p>
          ) : (
            <Suspense fallback={<InsightsListView articles={items} tag={null} page={1} />}>
              <InsightsList articles={items} />
            </Suspense>
          )}
        </div>
        <div className="h-24" />
      </main>
      <Footer />
    </>
  );
}
