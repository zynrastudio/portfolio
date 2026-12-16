import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import ZRule from '@/components/zynra/z-rule';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema, generateFAQPageSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { industries, pilotOffer } from '@/lib/industries-data';
import { demoForIndustry } from '@/lib/demos';
import { formatMonthly, formatPrice, serviceOffers } from '@/lib/services-data';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const industry = industries.find((i) => i.slug === slug);
  if (!industry) return {};
  return generatePageMetadata({
    title: industry.title,
    description: industry.summary,
    path: `/industries/${industry.slug}`,
  });
}

const agentService = serviceOffers.find((s) => s.slug === 'ai-agent-development');

export default async function IndustryPage({ params }: PageProps) {
  const { slug } = await params;
  const industry = industries.find((i) => i.slug === slug);
  if (!industry) notFound();

  const url = `${siteConfig.url}/industries/${industry.slug}`;
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: industry.title,
      description: industry.summary,
      url,
      serviceType: 'AI workflow automation',
      audience: { '@type': 'BusinessAudience', name: industry.name },
      provider: { '@id': `${siteConfig.url}/#organization` },
      areaServed: ['US', 'GB'],
      offers: { '@type': 'Offer', name: pilotOffer.title, url, priceCurrency: 'USD', price: pilotOffer.price },
    },
    generateFAQPageSchema(industry.faqs),
    generateBreadcrumbSchema([
      { name: 'Home', url: siteConfig.url },
      { name: 'Industries', url: `${siteConfig.url}/industries` },
      { name: industry.name, url },
    ]),
  ];

  const demo = demoForIndustry(industry.slug);

  return (
    <>
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      ))}
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero label={`Industries / ${industry.name}`} title={industry.title} intro={industry.intro}>
          <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
            Book a call <span aria-hidden="true">/</span>
          </Link>
          <a href={`mailto:${siteConfig.links.email}?subject=${encodeURIComponent(`${pilotOffer.title}: ${industry.name}`)}`} className="z-btn z-btn-ghost z-cut-sm">
            Email us
          </a>
          <Link href={demo ? `/demos/${demo.slug}` : '/demos'} className="z-btn z-btn-ghost z-cut-sm">
            {demo ? 'Try the demo' : 'See the demos'}
          </Link>
        </PageHero>

        <div className="z-wrap pb-24">
          <section className="py-20">
            <ZRule className="mb-6" />
            <h2 className="z-label !text-text-1">Workflows we take on</h2>
            <ul className="mt-8 grid gap-10 md:grid-cols-2">
              {industry.workflows.map((w) => (
                <li key={w.title}>
                  <h3 className="text-2xl font-medium tracking-[-0.03em] text-text-1">{w.title}</h3>
                  <p className="mt-3 leading-relaxed text-text-2">{w.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-12 border-t border-line py-20 md:grid-cols-2">
            <div>
              <ZRule className="mb-6" />
              <h2 className="z-label !text-text-1">What stays with your team</h2>
              <p className="mt-5 leading-relaxed text-text-2">{industry.staysHuman}</p>
            </div>
            <div>
              <ZRule className="mb-6" />
              <h2 className="z-label !text-text-1">Privacy and data</h2>
              <p className="mt-5 leading-relaxed text-text-2">{industry.privacy}</p>
            </div>
          </section>

          <section className="grid gap-10 border-t border-line py-20 lg:grid-cols-12" aria-labelledby="pilot-title">
            <div className="lg:col-span-4">
              <h2 id="pilot-title" className="z-label">
                Start here
              </h2>
              <p className="mt-6 text-[clamp(28px,3vw,44px)] font-medium tracking-[-0.03em] text-text-1">{pilotOffer.title}</p>
              <dl className="mt-6 grid grid-cols-2 gap-6">
                <div>
                  <dt className="z-label">Price</dt>
                  <dd className="mt-2 text-2xl font-medium tracking-[-0.02em] text-text-1">{formatPrice({ min: pilotOffer.price })}</dd>
                </div>
                <div>
                  <dt className="z-label">Timeline</dt>
                  <dd className="mt-2 text-2xl font-medium tracking-[-0.02em] text-text-1">{pilotOffer.timeline}</dd>
                </div>
              </dl>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <p className="leading-relaxed text-text-2">{pilotOffer.summary}</p>
              <ol className="mt-8 space-y-4">
                {pilotOffer.steps.map((step, i) => (
                  <li key={step} className="flex gap-4 border-t border-line pt-4 text-text-2">
                    <span className="z-label">0{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              {agentService && (
                <p className="mt-8 text-sm text-text-2">
                  After the pilot:{' '}
                  <Link href={`/services/${agentService.slug}`} className="text-text-1 underline underline-offset-4 hover:text-volt-text">
                    {agentService.title}
                  </Link>
                  , {formatPrice(agentService.price)}
                  {agentService.monthly && `, then an optional ${agentService.monthly.name.toLowerCase()} at ${formatMonthly(agentService.monthly)}`}.
                </p>
              )}
            </div>
          </section>

          <section className="grid gap-10 border-t border-line py-14 lg:grid-cols-12" aria-labelledby="faq-title">
            <h2 id="faq-title" className="z-label lg:col-span-3">
              Questions
            </h2>
            <dl className="space-y-10 lg:col-span-8">
              {industry.faqs.map((f) => (
                <div key={f.question}>
                  <dt className="text-xl font-medium tracking-[-0.02em] text-text-1">{f.question}</dt>
                  <dd className="mt-3 leading-relaxed text-text-2">{f.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="border-t border-line py-14">
            <h2 className="z-label">Other industries</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-3">
              {industries
                .filter((i) => i.slug !== industry.slug)
                .map((i) => (
                  <li key={i.slug}>
                    <Link href={`/industries/${i.slug}`} className="group block border-t border-line pt-4">
                      <span className="text-lg font-medium text-text-1 group-hover:text-volt-text">{i.name}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
