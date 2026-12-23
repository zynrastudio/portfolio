import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { generateMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import { articlesEnabled, getArticle } from '@/lib/notion-articles';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import SectionHead from '@/components/zynra/section-head';
import TeamGrid from '@/components/zynra/team-grid';
import CtaBand from '@/components/zynra/cta-band';
import ZapierBadge from '@/components/zynra/zapier-badge';

export const revalidate = 900;

const ABOUT_NOTE_SLUG = 'about-zynra-studio';

export const metadata: Metadata = generateMetadata({
  title: 'About Us',
  description: 'Zynra Studio is a product design and engineering studio for early-stage AI founders: web and mobile products, AI agents and GEO visibility.',
  path: '/about',
  keywords: [
    'about zynra studio',
    'AI product studio',
    'product design and engineering',
    'AI founders',
    'Bright Akolade',
    'GEO agency',
  ],
});

const practice = [
  { title: 'AI products & agents', detail: 'From first prototype to production, with the integrations and guardrails real users need.', href: '/services' },
  { title: 'Web & mobile apps', detail: 'Fast, accessible products built on modern stacks and shipped in weeks.', href: '/projects' },
  { title: 'Product design', detail: 'Onboarding, landing pages and demos that make a complex product feel obvious.', href: '/services' },
  { title: 'GEO & SEO', detail: 'Structure and content that get you cited by ChatGPT, Perplexity and Google.', href: '/for-founders' },
];

const principles = [
  { title: 'Senior only', detail: 'The people on the call are the people doing the work.' },
  { title: 'One team', detail: 'Design and engineering sit together, so nothing gets lost in a hand-off.' },
  { title: 'In the open', detail: 'Weekly demos and a shared board. You always know where things stand.' },
];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default async function AboutPage() {
  const note = articlesEnabled ? await getArticle(ABOUT_NOTE_SLUG).catch(() => null) : null;
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'About', url: `${siteConfig.url}/about` },
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="About"
          title="A small senior team for AI founders"
          intro="Zynra Studio is a product design and engineering studio. We help early-stage AI founders design, build, launch and get found."
        />
        <section className="z-wrap py-24 lg:py-32" aria-labelledby="story-title">
          <SectionHead id="story-title" index="01" label="Story" title={<>Built by a founder who ships.</>} />
          <div className="grid gap-12 lg:grid-cols-12">
            <figure className="z-in lg:col-span-5">
              <div className="z-cut relative aspect-[4/5] overflow-hidden bg-ink-1">
                <Image
                  src="/image/team/bright.webp"
                  alt="Portrait of Bright Akolade, founder of Zynra Studio"
                  fill
                  priority
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover object-top"
                />
                <div className="z-grain pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay" aria-hidden="true" />
                <span className="absolute bottom-0 left-0 bg-volt px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-volt-ink">
                  Founder / Lead engineer
                </span>
              </div>
              <figcaption className="z-label mt-4">Bright Akolade · Lagos, GMT+1</figcaption>
            </figure>
            <div className="lg:col-span-6 lg:col-start-7">
              <div className="z-in space-y-6 text-lg leading-relaxed text-text-2">
                <p>
                  Zynra started after years of building products for other people and watching good ideas stall between a
                  demo and something people actually use.
                </p>
                <p>
                  Most early AI products don&apos;t fail on the model. They fail on clarity, on a missing feature, or because
                  nobody can find them. We fix all three, with one small team that owns design and engineering.
                </p>
                <p>
                  Today we partner with founders like LOOMCINE and build our own products, like Krabs, so we feel the same
                  trade-offs our clients do.
                </p>
              </div>
              <div className="z-in mt-12">
                <p className="z-label">Partner</p>
                <ZapierBadge className="mt-4" />
                <p className="mt-4 max-w-lg leading-relaxed text-text-2">
                  Zynra Studio is a Zapier Silver Solution Partner. We build AI assistants and automations for busy
                  front offices, with a person approving anything that matters.
                </p>
              </div>
              {note && (
                <Link
                  href={`/insights/${note.slug}`}
                  className="z-in z-cut group mt-12 block bg-ink-1 p-6 transition-colors duration-300 hover:bg-ink-2 lg:p-8"
                >
                  <p className="z-label">Featured insight · {formatDate(note.date)}</p>
                  <h3 className="mt-6 text-2xl font-medium tracking-[-0.02em] text-text-1 group-hover:text-volt">{note.title}</h3>
                  <p className="mt-3 max-w-lg leading-relaxed text-text-2">{note.summary}</p>
                  <p className="z-label mt-8 !text-text-1">
                    Read the story <span className="text-volt" aria-hidden="true">/</span>
                  </p>
                </Link>
              )}
            </div>
          </div>
        </section>
        <section className="z-wrap py-24 lg:py-32" aria-labelledby="practice-title">
          <SectionHead id="practice-title" index="02" label="Practice" title={<>What we do, end to end.</>} />
          <ol>
            {practice.map((p, i) => (
              <li key={p.title} className="z-in border-t border-line last:border-b">
                <Link href={p.href} className="group grid gap-4 py-8 lg:grid-cols-12 lg:items-baseline">
                  <span className="z-label lg:col-span-1">0{i + 1}</span>
                  <h3 className="text-[clamp(24px,2.4vw,36px)] font-medium tracking-[-0.03em] text-text-1 group-hover:text-volt lg:col-span-5">
                    {p.title}
                  </h3>
                  <p className="text-base leading-relaxed text-text-2 lg:col-span-5">{p.detail}</p>
                  <span className="hidden text-right text-volt transition-transform duration-300 group-hover:translate-x-1 lg:col-span-1 lg:block" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <section className="bg-paper-0 py-24 text-paper-text-1 lg:py-32" aria-labelledby="principles-title">
          <div className="z-wrap">
            <div className="grid gap-6 lg:grid-cols-12">
              <p className="z-label !text-paper-text-2 lg:col-span-3">03 · Principles</p>
              <h2 id="principles-title" className="z-h2 lg:col-span-6">
                How we like to work.
              </h2>
            </div>
            <ol className="mt-16 grid gap-px bg-black/10 md:grid-cols-3">
              {principles.map((p, i) => (
                <li key={p.title} style={{ '--i': i } as CSSProperties} className="z-in bg-paper-0 p-6 lg:p-8">
                  <span className="font-mono text-xs text-paper-text-2">0{i + 1}</span>
                  <h3 className="mt-10 text-3xl font-medium tracking-[-0.03em]">
                    {p.title}
                    <span className="text-[#8aa800]">/</span>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-paper-text-2">{p.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="z-wrap py-24 lg:py-32" aria-labelledby="team-title">
          <SectionHead id="team-title" index="04" label="Team" title={<>The people you&apos;ll work with.</>} />
          <TeamGrid />
        </section>
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
