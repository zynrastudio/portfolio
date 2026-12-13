import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import SectionHead from '@/components/zynra/section-head';
import AuditForm from '@/components/ui/audit-form';

export const metadata: Metadata = generatePageMetadata({
  title: 'Get a Free AI Product Activation Audit',
  description:
    'Apply for a free AI product activation audit. We review your product and send a personalized 5–8 minute breakdown on clarity, AI workflow UX, and GEO opportunities.',
  path: '/audit',
  keywords: ['free AI audit', 'AI product audit', 'product activation', 'GEO audit', 'AI founder'],
});

const covers = [
  { title: 'Product clarity & positioning', detail: 'Is your value clear in five seconds? Who it’s for and why it matters.' },
  { title: 'AI workflow UX friction', detail: 'Where users get stuck between prompt and result, and how to simplify the flow.' },
  { title: 'Activation & GEO opportunities', detail: 'Conversion quick wins, and how visible you are in ChatGPT, Perplexity and Google.' },
];

const steps = [
  { step: 'Apply', detail: 'Fill in the short form below. It takes about two minutes.' },
  { step: 'Review', detail: 'We read every request and check we can genuinely help.' },
  { step: 'Receive', detail: 'If it’s a fit, your personalised video audit lands within 48 hours.' },
];

export default function AuditPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Free Audit', url: `${siteConfig.url}/audit` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Free audit"
          title="A free AI product activation audit"
          intro="Building an AI product is hard. Making it clear, usable and visible is harder. We review your product and send a personalised 5–8 minute video breakdown."
        >
          <a href="#audit-form" className="z-btn z-btn-primary z-cut-sm">
            Apply for the audit <span aria-hidden="true">/</span>
          </a>
          <Link href="/check" className="z-btn z-btn-ghost z-cut-sm">
            Or get an instant score <span aria-hidden="true">/</span>
          </Link>
        </PageHero>

        <section className="z-wrap py-24 lg:py-32" aria-labelledby="covers-title">
          <SectionHead id="covers-title" index="01" label="What you get" title={<>Three things, tailored to your product.</>} />
          <ol>
            {covers.map((c, i) => (
              <li key={c.title} className="z-in grid gap-4 border-t border-line py-8 last:border-b lg:grid-cols-12 lg:items-baseline">
                <span className="z-label lg:col-span-1">0{i + 1}</span>
                <h3 className="text-[clamp(24px,2.4vw,36px)] font-medium tracking-[-0.03em] text-text-1 lg:col-span-5">{c.title}</h3>
                <p className="text-base leading-relaxed text-text-2 lg:col-span-6">{c.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-paper-0 py-24 text-paper-text-1 lg:py-32" aria-labelledby="steps-title">
          <div className="z-wrap">
            <div className="grid gap-6 lg:grid-cols-12">
              <p className="z-label !text-paper-text-2 lg:col-span-3">02 · What happens next</p>
              <div className="lg:col-span-6">
                <h2 id="steps-title" className="z-h2">
                  Apply today. Your audit in 48 hours.
                </h2>
                <p className="mt-6 max-w-xl leading-relaxed text-paper-text-2">
                  For early-stage AI founders, pre-launch to early traction, who want to improve clarity, completion or
                  activation. Solo founders and small teams welcome.
                </p>
              </div>
            </div>
            <ol className="mt-16 grid gap-px bg-black/10 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.step} style={{ '--i': i } as CSSProperties} className="z-in bg-paper-0 p-6 lg:p-8">
                  <span className="font-mono text-xs text-paper-text-2">0{i + 1}</span>
                  <h3 className="mt-10 text-3xl font-medium tracking-[-0.03em]">
                    {s.step}
                    <span className="text-[#8aa800]">/</span>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-paper-text-2">{s.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="audit-form" className="z-wrap scroll-mt-16 py-24 lg:py-32" aria-labelledby="apply-title">
          <SectionHead id="apply-title" index="03" label="Apply" title={<>Request your audit.</>} />
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="z-in space-y-4 text-text-2 lg:col-span-4">
              <p className="leading-relaxed">We use your answers to check fit and tailor the audit to your product.</p>
              <p className="z-label">Takes ~2 minutes · Reply within 48 hours</p>
            </div>
            <div className="z-in z-cut bg-ink-1 p-6 lg:col-span-8 lg:p-10">
              <AuditForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
