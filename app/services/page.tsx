import type { Metadata } from 'next';
import { generateMetadata } from '@/lib/metadata';
import { generateServiceSchema, generateFAQPageSchema, generateBreadcrumbSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import { capabilities, process } from '@/lib/site-content';
import { formatMonthly, formatPrice, serviceOffers } from '@/lib/services-data';
import Link from 'next/link';

export const metadata: Metadata = generateMetadata({
  title: 'Services for AI Founders',
  description: 'Product design and build, AI agents, product completion, AI UX and GEO visibility for early-stage AI founders.',
  path: '/services',
  keywords: [
    'product completion',
    'UI/UX',
    'GEO',
    'AI founders',
    'generative engine optimization',
    'AI agents',
    'AI agent development',
  ],
});

export default function ServicesPage() {
  // Generate Service schemas for each service
  const serviceSchemas = capabilities.map((c) => generateServiceSchema(c.title, c.summary, c.title));

  // Generate FAQPage schema
  const faqSchema = generateFAQPageSchema([
    {
      question: 'Who do you work with?',
      answer: 'Early-stage AI founders: pre-launch to early traction. We focus on product completion, AI UX, and GEO. We don\'t target enterprise.',
    },
    {
      question: 'What does product completion include?',
      answer: 'Advanced feature implementation, AI agent architecture, integrations (OpenAI, Supabase, Stripe), and performance optimization. We help you ship what you started.',
    },
    {
      question: 'What is GEO?',
      answer: 'Generative Engine Optimization — being discoverable where AI answers are generated (ChatGPT, Perplexity). We work on entity structure, answer-based content, and AI engine discoverability.',
    },
    {
      question: 'Do you build AI agents?',
      answer: 'Yes. We design and build AI agents that do real work inside your product: voice, document generation, workflows and integrations with your existing tools.',
    },
    {
      question: 'How does the engagement work?',
      answer: 'We start with a 30-minute call to align on where you\'re stuck. Then we scope a focused engagement in clear phases. No long lock-in; you stay in control of scope and budget.',
    },
    {
      question: 'How do I get started?',
      answer: 'Book a 30-minute call via our contact page. We\'ll discuss your situation and whether we\'re a fit, then define next steps.',
    },
  ]);

  // Generate BreadcrumbList schema
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Services', url: `${siteConfig.url}/services` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      {serviceSchemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema),
          }}
        />
      ))}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema),
        }}
      />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero label="Services" title="One team from idea to launch. And after" intro="Design, engineering and growth for early-stage AI founders. Hire us for one service or the whole build." />
        <div className="z-wrap pb-24">
          <section className="py-14" aria-labelledby="packages-title">
            <h2 id="packages-title" className="z-label">
              Packages
            </h2>
            <ul className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2">
              {serviceOffers.map((s) => (
                <li key={s.slug} className="bg-ink-0">
                  <Link href={`/services/${s.slug}`} className="group flex h-full flex-col p-8 hover:bg-ink-1">
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="text-2xl font-medium tracking-[-0.03em] text-text-1 group-hover:text-volt-text">{s.title}</span>
                      <span className="font-mono text-sm text-text-1">{formatPrice(s.price)}</span>
                    </span>
                    <span className="mt-4 text-sm leading-relaxed text-text-2">{s.summary}</span>
                    {s.monthly && (
                      <span className="mt-4 font-mono text-xs text-text-2">
                        {s.monthly.name}: {formatMonthly(s.monthly)}
                      </span>
                    )}
                    <span className="z-label mt-6">{s.timeline} →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <ol>
            {capabilities.map((c, i) => (
              <li key={c.title} id={c.title.toLowerCase().replace(/[^a-z]+/g, '-')} className="grid scroll-mt-24 gap-6 border-b border-line py-14 lg:grid-cols-12">
                <span className="z-label lg:col-span-1">0{i + 1}</span>
                <div className="lg:col-span-6">
                  <h2 className="flex flex-wrap items-center gap-3 text-[clamp(28px,3vw,44px)] font-medium tracking-[-0.03em] text-text-1">
                    {c.title}
                    {c.isNew && <span className="z-cut-sm bg-volt px-2 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-volt-ink">New</span>}
                  </h2>
                  <p className="mt-4 max-w-lg text-lg leading-relaxed text-text-2">{c.summary}</p>
                </div>
                <ul className="lg:col-span-4 lg:col-start-9">
                  {c.items.map((item) => (
                    <li key={item} className="border-t border-line py-3 text-sm text-text-1 first:border-t-0 lg:first:border-t">
                      {item}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <section className="mt-24 grid gap-10 lg:grid-cols-12" aria-labelledby="process-title">
            <h2 id="process-title" className="z-label lg:col-span-3">How we work</h2>
            <ol className="grid gap-8 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
              {process.map((p, i) => (
                <li key={p.step}>
                  <span className="z-label">0{i + 1}</span>
                  <h3 className="mt-4 text-2xl font-medium tracking-[-0.03em] text-text-1">
                    {p.step}
                    <span className="text-volt-text">/</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-2">{p.detail}</p>
                </li>
              ))}
            </ol>
          </section>
          <div className="mt-32 flex flex-col items-start gap-8 border-t border-line py-20 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="z-h2 max-w-xl text-text-1">Not sure which one you need?</h2>
            <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
              Book a call <span aria-hidden="true">/</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
