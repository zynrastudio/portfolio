import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import ZRule from '@/components/zynra/z-rule';
import Slash from '@/components/zynra/slash';
import { generateMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { getArticles } from '@/lib/notion-articles';
import { coverSrc, coverUrl } from '@/lib/insight-cover';
import { siteConfig } from '@/lib/seo-config';
import { formatDate, jsonLd } from '@/lib/utils';

export const revalidate = 900;

export const metadata: Metadata = generateMetadata({
  title: 'Insights',
  description: 'Insights from Zynra Studio on shipping AI products: design, engineering, activation and AI search visibility.',
  path: '/insights',
  keywords: ['AI product insights', 'AI startup blog', 'GEO', 'AI UX', 'product engineering'],
});

export default async function InsightsPage() {
  const articles = await getArticles();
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
            <ul>
              {articles.map((a) => (
                <li key={a.id} className="border-b border-line">
                  <Link href={`/insights/${a.slug}`} className="group grid gap-5 py-8 lg:grid-cols-12 lg:items-center lg:gap-8">
                    <Image
                      src={coverSrc(a)}
                      alt={a.title}
                      width={1200}
                      height={630}
                      unoptimized
                      loading="lazy"
                      className="z-cut h-auto w-full border border-line transition-opacity group-hover:opacity-90 lg:col-span-4"
                    />
                    <div className="lg:col-span-7">
                      <time dateTime={a.date} className="z-label">
                        {formatDate(a.date)}
                      </time>
                      <h2 className="mt-3 text-2xl font-medium tracking-[-0.02em] text-text-1 transition-colors group-hover:text-volt">{a.title}</h2>
                      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-2">{a.summary}</p>
                    </div>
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
