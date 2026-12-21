import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import Link from 'next/link';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import SectionHead from '@/components/zynra/section-head';
import CtaBand from '@/components/zynra/cta-band';

export const metadata: Metadata = generatePageMetadata({
  title: 'For AI Founders',
  description: "Zynra Studio works with early-stage AI founders: pre-launch to early traction. Product completion, AI UX, and GEO visibility. We don't do enterprise.",
  path: '/for-founders',
  keywords: ['AI founders', 'early-stage AI startup', 'product completion', 'AI UX', 'GEO', 'founder strategy call', 'AI product launch'],
});

const caseScenarios = [
  'You’re technical but stuck on UX.',
  'You’re non-technical and need help finishing features.',
  'You launched, but nobody understands your product.',
  'You built something powerful that’s invisible in AI search.',
];

const pillars = [
  {
    title: 'Product completion',
    message: 'We help you finish what you started.',
    includes: ['Advanced features', 'AI agent architecture', 'OpenAI · Supabase · Stripe', 'Performance'],
  },
  {
    title: 'UX & activation',
    message: 'Make your product intuitive and easy to adopt.',
    includes: ['UI/UX design', 'Landing pages', 'Onboarding', 'Demo experience'],
  },
  {
    title: 'GEO & SEO visibility',
    message: 'Be visible where AI search happens.',
    includes: ['Generative engine optimisation', 'Entity structure', 'Answer-led content', 'AI discoverability'],
  },
];

const engagementModels = [
  { tag: '2–4 weeks', title: 'Product completion sprint', description: 'A focused sprint to finish advanced features, integrations or architecture so you can ship.' },
  { tag: 'Launch', title: 'Launch activation package', description: 'Launch-ready UI/UX, onboarding and conversion-focused pages.' },
  { tag: 'Foundation', title: 'GEO foundation setup', description: 'Entity structure and answer-led content for visibility in ChatGPT, Perplexity and AI search.' },
  { tag: 'Ongoing', title: 'AI partner retainer', description: 'Continuous product, UX or GEO support from the same senior team.' },
];

export default function ForFoundersPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'For Founders', url: `${siteConfig.url}/for-founders` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="For founders"
          title="For early-stage AI founders"
          intro="We help founders launch, complete and activate their AI products. Pre-launch to early traction. Not enterprise."
        >
          <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
            Book a call <span aria-hidden="true">/</span>
          </Link>
          <Link href="/check" className="z-btn z-btn-ghost">
            Free launch-readiness check
          </Link>
        </PageHero>

        <section className="z-wrap py-24 lg:py-32" aria-labelledby="scenarios-title">
          <SectionHead id="scenarios-title" index="01" label="Sound like you?" title={<>Where founders usually get stuck.</>} />
          <ul className="grid gap-px bg-line sm:grid-cols-2">
            {caseScenarios.map((s, i) => (
              <li
                key={s}
                style={{ '--i': i } as CSSProperties}
                className="z-in flex gap-4 bg-ink-0 p-6 text-[clamp(20px,1.8vw,26px)] font-medium leading-snug tracking-[-0.02em] text-text-1 lg:p-10"
              >
                <span className="text-volt-text" aria-hidden="true">/</span>
                {s}
              </li>
            ))}
          </ul>
        </section>

        <section className="z-wrap py-24 lg:py-32" aria-labelledby="pillars-title">
          <SectionHead id="pillars-title" index="02" label="How we help" title={<>Three ways we move you forward.</>} />
          <ol>
            {pillars.map((p, i) => (
              <li key={p.title} className="z-in grid gap-4 border-t border-line py-8 last:border-b lg:grid-cols-12 lg:items-baseline">
                <span className="z-label lg:col-span-1">0{i + 1}</span>
                <h3 className="text-[clamp(24px,2.4vw,36px)] font-medium tracking-[-0.03em] text-text-1 lg:col-span-5">{p.title}</h3>
                <p className="text-base leading-relaxed text-text-2 lg:col-span-3">{p.message}</p>
                <p className="z-label leading-relaxed lg:col-span-3">{p.includes.join(' · ')}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-paper-0 py-24 text-paper-text-1 lg:py-32" aria-labelledby="engagements-title">
          <div className="z-wrap">
            <div className="grid gap-6 lg:grid-cols-12">
              <p className="z-label !text-paper-text-2 lg:col-span-3">03 · Engagements</p>
              <h2 id="engagements-title" className="z-h2 lg:col-span-6">
                Focused engagements. No long lock-in.
              </h2>
            </div>
            <ol className="mt-16 grid gap-px bg-paper-text-1/10 sm:grid-cols-2 lg:grid-cols-4">
              {engagementModels.map((m, i) => (
                <li key={m.title} style={{ '--i': i } as CSSProperties} className="z-in bg-paper-0 p-6 lg:p-8">
                  <span className="font-mono text-xs uppercase tracking-[0.08em] text-paper-text-2">{m.tag}</span>
                  <h3 className="mt-10 text-2xl font-medium tracking-[-0.03em]">
                    {m.title}
                    <span className="text-[#8aa800]">/</span>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-paper-text-2">{m.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="z-wrap py-24 lg:py-32" aria-labelledby="fit-title">
          <SectionHead id="fit-title" index="04" label="Fit" title={<>Who we work with.</>} />
          <div className="grid gap-px bg-line md:grid-cols-2">
            <div className="z-in bg-ink-0 p-6 lg:p-10">
              <p className="z-label !text-volt-text">We do</p>
              <p className="mt-6 text-lg leading-relaxed text-text-2">
                Solo founders and small teams building AI products, from pre-launch to early traction, who need clarity,
                completion or activation.
              </p>
            </div>
            <div className="z-in bg-ink-0 p-6 lg:p-10" style={{ '--i': 1 } as CSSProperties}>
              <p className="z-label">We don&apos;t</p>
              <p className="mt-6 text-lg leading-relaxed text-text-2">
                Enterprise, long-term staff augmentation or RFP-style projects. We work with founders who have a product in
                progress and need it finished, clear and found.
              </p>
            </div>
          </div>
        </section>

        <CtaBand title="Ready to get unstuck" />
      </main>
      <Footer />
    </>
  );
}
