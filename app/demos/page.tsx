import Link from 'next/link';
import type { Metadata } from 'next';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import { demos } from '@/lib/demos';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';

export const metadata: Metadata = generatePageMetadata({
  title: 'AI Agent Demos with Fictional Data',
  description:
    'Try working AI agent demos for service businesses. Each one runs on fictional data, shows every step in an audit log and waits for a person to approve before anything would be sent.',
  path: '/demos',
  keywords: ['AI agent demo', 'AI automation demo', 'accounting AI demo', 'human-in-the-loop AI'],
});

export default function DemosPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Demos', url: `${siteConfig.url}/demos` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Demos · fictional data"
          title="Try the agents before you talk to us."
          intro="Each demo runs a real model on fictional businesses and documents. You see what the AI read, what rules decided and what a person approves. Nothing is ever sent."
        />
        <section className="z-wrap py-16 lg:py-24" aria-label="Demos">
          <ul className="grid gap-px bg-line md:grid-cols-2">
            {demos.map((d) => (
              <li key={d.slug} className="bg-ink-1">
                <Link href={`/demos/${d.slug}`} className="group block h-full p-6 lg:p-8">
                  <p className="z-label">{d.industry}</p>
                  <h2 className="mt-4 text-2xl font-medium tracking-[-0.02em] text-text-1 group-hover:text-volt">{d.title}</h2>
                  <p className="mt-3 leading-relaxed text-text-2">{d.summary}</p>
                  <span className="mt-6 inline-block font-mono text-xs text-text-1">
                    Try the demo <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
