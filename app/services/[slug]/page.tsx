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
import { formatMonthly, formatPrice, serviceOffers } from '@/lib/services-data';
import { projects } from '@/lib/projects-data';
import { industries } from '@/lib/industries-data';
import { demos } from '@/lib/demos';
import { DemoCards } from '@/components/zynra/demos/demo-chrome';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceOffers.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = serviceOffers.find((s) => s.slug === slug);
  if (!service) return {};
  return generatePageMetadata({
    title: `${service.title} for AI startups`,
    description: service.summary,
    path: `/services/${service.slug}`,
  });
}

export default async function ServicePage({ params }: PageProps) {
  const { slug } = await params;
  const service = serviceOffers.find((s) => s.slug === slug);
  if (!service) notFound();

  const url = `${siteConfig.url}/services/${service.slug}`;
  const project = projects.find((p) => p.slug === service.projectSlug);
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: service.title,
      description: service.summary,
      url,
      serviceType: service.title,
      provider: { '@id': `${siteConfig.url}/#organization` },
      areaServed: ['US', 'GB', 'Europe'],
      offers: [
        {
          '@type': 'Offer',
          url,
          priceCurrency: 'USD',
          ...(service.price.max
            ? {
                priceSpecification: {
                  '@type': 'PriceSpecification',
                  priceCurrency: 'USD',
                  minPrice: service.price.min,
                  maxPrice: service.price.max,
                },
              }
            : { price: service.price.min }),
        },
        ...(service.monthly
          ? [
              {
                '@type': 'Offer',
                name: service.monthly.name,
                url,
                priceCurrency: 'USD',
                priceSpecification: {
                  '@type': 'UnitPriceSpecification',
                  priceCurrency: 'USD',
                  price: service.monthly.amount,
                  unitCode: 'MON',
                },
              },
            ]
          : []),
      ],
    },
    generateFAQPageSchema(service.faqs),
    generateBreadcrumbSchema([
      { name: 'Home', url: siteConfig.url },
      { name: 'Services', url: `${siteConfig.url}/services` },
      { name: service.title, url },
    ]),
  ];

  return (
    <>
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      ))}
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero label="Services" title={service.title} intro={service.intro}>
          <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
            Book a call <span aria-hidden="true">/</span>
          </Link>
          <Link href="/check" className="z-btn z-btn-ghost z-cut-sm">
            Run the free check
          </Link>
        </PageHero>

        <div className="z-wrap pb-24">
          <dl className="grid grid-cols-2 gap-6 border-b border-line py-8 lg:grid-cols-3">
            <div>
              <dt className="z-label">Price</dt>
              <dd className="mt-2 text-2xl font-medium tracking-[-0.02em] text-text-1">{formatPrice(service.price)}</dd>
            </div>
            <div>
              <dt className="z-label">Timeline</dt>
              <dd className="mt-2 text-2xl font-medium tracking-[-0.02em] text-text-1">{service.timeline}</dd>
            </div>
            <div className="col-span-2 lg:col-span-1">
              <dt className="z-label">Terms</dt>
              <dd className="mt-2 text-sm leading-relaxed text-text-2">{service.price.note}</dd>
            </div>
            {service.monthly && (
              <div className="col-span-2 lg:col-span-3">
                <dt className="z-label">{service.monthly.name}</dt>
                <dd className="mt-2 text-2xl font-medium tracking-[-0.02em] text-text-1">{formatMonthly(service.monthly)}</dd>
                <dd className="mt-2 text-sm leading-relaxed text-text-2">{service.monthly.note}</dd>
              </div>
            )}
          </dl>

          <section className="grid gap-12 py-20 md:grid-cols-2">
            {[
              ['Who it’s for', service.forWho],
              ['What’s included', service.includes],
            ].map(([heading, items]) => (
              <div key={heading as string}>
                <ZRule className="mb-6" />
                <h2 className="z-label !text-text-1">{heading as string}</h2>
                <ul className="mt-5 space-y-4 leading-relaxed text-text-2">
                  {(items as string[]).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          {service.slug === 'ai-agent-development' && (
            <section className="border-t border-line py-14">
              <h2 className="z-label">By industry</h2>
              <ul className="mt-6 grid gap-6 sm:grid-cols-4">
                {industries.map((i) => (
                  <li key={i.slug}>
                    <Link href={`/industries/${i.slug}`} className="group block border-t border-line pt-4">
                      <span className="text-lg font-medium text-text-1 group-hover:text-volt-text">{i.name} →</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {service.showDemos && (
            <section className="border-t border-line py-14">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h2 className="z-label">Try the agents</h2>
                <Link href="/demos" className="z-label hover:!text-text-1">
                  All demos →
                </Link>
              </div>
              <p className="mt-4 max-w-2xl text-text-2">
                Three working agents on fictional businesses. A real model reads the input, plain rules make the calls that must be right, and a person approves every draft. Nothing is sent.
              </p>
              <div className="mt-8">
                <DemoCards items={demos} headingLevel="h3" />
              </div>
            </section>
          )}

          {project && (
            <section className="border-t border-line py-14">
              <h2 className="z-label">Related work</h2>
              <Link href={`/projects/${project.slug}`} className="group mt-6 block">
                <span className="text-[clamp(28px,3vw,44px)] font-medium tracking-[-0.03em] text-text-1 group-hover:text-volt-text">{project.title} →</span>
                <p className="mt-3 max-w-2xl text-text-2">{project.description}</p>
              </Link>
            </section>
          )}

          <section className="grid gap-10 border-t border-line py-14 lg:grid-cols-12" aria-labelledby="faq-title">
            <h2 id="faq-title" className="z-label lg:col-span-3">
              Questions
            </h2>
            <dl className="space-y-10 lg:col-span-8">
              {service.faqs.map((f) => (
                <div key={f.question}>
                  <dt className="text-xl font-medium tracking-[-0.02em] text-text-1">{f.question}</dt>
                  <dd className="mt-3 leading-relaxed text-text-2">{f.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="border-t border-line py-14">
            <h2 className="z-label">Other services</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-3">
              {serviceOffers
                .filter((s) => s.slug !== service.slug)
                .map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="group block border-t border-line pt-4">
                      <span className="text-lg font-medium text-text-1 group-hover:text-volt-text">{s.title}</span>
                      <span className="mt-1 block text-sm text-text-2">{formatPrice(s.price)}</span>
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
