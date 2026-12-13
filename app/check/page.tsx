import type { Metadata } from 'next';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import { CHECKS } from '@/lib/check/checks';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import SectionHead from '@/components/zynra/section-head';
import CheckTool from '@/components/zynra/check-tool';

export const metadata: Metadata = generatePageMetadata({
  title: 'Free Launch-Readiness Check for AI Products',
  description:
    'Paste your URL and get a free launch-readiness score in seconds: speed, metadata, structured data, llms.txt, AI-crawler access and sitemap. Built by Zynra Studio for AI founders.',
  path: '/check',
  keywords: ['launch readiness check', 'AI SEO checker', 'llms.txt checker', 'GEO audit', 'AI crawler check', 'free website audit'],
});

export default function CheckPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Free check', url: `${siteConfig.url}/check` },
  ]);
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Zynra Launch-Readiness Check',
    url: `${siteConfig.url}/check`,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    creator: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
    description: 'Free check of an AI product website for launch readiness and AI search visibility.',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(appSchema) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Free tool"
          title="Is your AI product launch-ready?"
          intro="Paste your URL. In about 15 seconds you’ll see how your site scores on the basics that decide whether people, Google and AI assistants can find and understand it."
        />

        <section className="z-wrap py-16 lg:py-24" aria-labelledby="check-title">
          <h2 id="check-title" className="sr-only">Run the check</h2>
          <div className="z-cut bg-ink-1 p-6 lg:p-10">
            <CheckTool />
          </div>
        </section>

        <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="what-title">
          <SectionHead id="what-title" index="01" label="What we check" title={<>Eight checks, weighted by impact.</>} />
          <ol>
            {CHECKS.map((c, i) => (
              <li key={c.gap} className="z-in grid gap-4 border-t border-line py-6 last:border-b lg:grid-cols-12 lg:items-baseline">
                <span className="z-label lg:col-span-1">0{i + 1}</span>
                <h3 className="text-[clamp(20px,2vw,28px)] font-medium tracking-[-0.03em] text-text-1 lg:col-span-4">{c.label}</h3>
                <p className="text-base leading-relaxed text-text-2 lg:col-span-6">{c.fail}</p>
                <span className="font-mono text-xs text-text-3 lg:col-span-1 lg:text-right">{c.weight} pts</span>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-2xl leading-relaxed text-text-2">
            Want a human look at onboarding, product clarity and AI-search visibility too?{' '}
            <a href="/audit" className="text-text-1 underline hover:text-volt">Apply for the free video audit</a> or{' '}
            <a href="/contact" className="text-text-1 underline hover:text-volt">book a call</a>.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
