import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import ZField from '@/components/zynra/z-field';
import Slash from '@/components/zynra/slash';
import SectionHead from '@/components/zynra/section-head';
import WorkGrid from '@/components/zynra/work-grid';
import VideoReview from '@/components/zynra/video-review';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateFAQPageSchema, generateServiceCatalogSchema, generateVimeoVideoSchema } from '@/lib/schema-generators';
import { faqs } from '@/lib/faq-data';
import { projects } from '@/lib/projects-data';
import { buyerPaths, capabilities, process, testimonials, videoReview } from '@/lib/site-content';
import { directoryProfiles } from '@/lib/seo-config';
import { getArticles } from '@/lib/notion-articles';
import { demos } from '@/lib/demos';
import { DemoCards } from '@/components/zynra/demos/demo-chrome';
import { formatDate } from '@/lib/utils';

export const revalidate = 900;

export const metadata: Metadata = generatePageMetadata({
  title: 'Zynra Studio: Product studio for early AI founders',
  description:
    'Zynra Studio designs, builds and launches AI products for early-stage founders: web and mobile apps, AI agents, product completion and GEO visibility in AI search.',
  path: '/',
});

export default async function Home() {
  const articles = (await getArticles()).slice(0, 3);
  const reviewProject = projects.find((p) => p.slug === videoReview.projectSlug) ?? projects[0];
  const liveCount = projects.filter((p) => p.kind !== 'service' && p.status.startsWith('Live')).length;
  const resultFor = (slug?: string) => projects.find((p) => p.slug === slug)?.results[0];
  const directories = directoryProfiles.map((href) => ({
    href,
    name: new URL(href).hostname.replace(/^www\./, '').split('.')[0],
  }));
  const directoryName: Record<string, string> = { clutch: 'Clutch', designrush: 'DesignRush', goodfirms: 'GoodFirms', sortlist: 'Sortlist' };
  let n = 0;
  const idx = () => `0${++n}`;

  const schema = [
    generateFAQPageSchema(faqs),
    generateServiceCatalogSchema(capabilities),
    generateVimeoVideoSchema({
      name: `${videoReview.name} on working with Zynra Studio`,
      description: `${videoReview.name}, ${videoReview.role}, reviews working with Zynra Studio.`,
      vimeoId: videoReview.vimeoId,
      uploadDate: videoReview.uploadDate,
    }),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Header />
      <main className="bg-ink-0">
        {/* Hero */}
        <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pt-24">
          <ZField />
          <div className="z-wrap relative pb-10">
            <h1 className="z-display text-[clamp(52px,8.4vw,128px)] text-text-1">
              <span className="z-wipe-in block">We ship AI products</span>
              <span className="z-wipe-in block" style={{ '--i': 1 } as CSSProperties}>
                founders are proud of
                <Slash />
              </span>
            </h1>
            <div className="z-rise-in mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between" style={{ '--i': 2 } as CSSProperties}>
              <p className="max-w-md text-lg leading-relaxed text-text-2">
                A founder-led studio for AI founders and growing businesses: AI agents that do real work, visibility in AI
                search, and MVPs. Fixed prices, weekly demos on a live preview, and the code is yours.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
                  Book a call <span aria-hidden="true">/</span>
                </Link>
                <Link href="/check" className="z-btn z-btn-ghost">
                  Free 15-second check
                </Link>
              </div>
            </div>
            <div
              className="z-rise-in mt-14 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t border-line pt-5"
              style={{ '--i': 4 } as CSSProperties}
            >
              <span className="z-label">{liveCount} products live · AI agents · Web · Mobile · GEO</span>
              <span className="z-label flex flex-wrap gap-x-4 gap-y-2">
                <span>Find us on</span>
                {directories.map((d) => (
                  <a key={d.href} href={d.href} target="_blank" rel="noopener noreferrer" className="!text-text-1 hover:!text-volt-text">
                    {directoryName[d.name] ?? d.name} ↗
                  </a>
                ))}
              </span>
            </div>
          </div>
        </section>

        {/* Paths */}
        <section className="z-wrap py-24 lg:py-32" aria-labelledby="paths-title">
          <SectionHead id="paths-title" index={idx()} label="Start here" title={<>What do you need?</>} />
          <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {buyerPaths.map((path, i) => (
              <li key={path.need} style={{ '--i': i } as CSSProperties} className="z-in flex flex-col bg-ink-0 p-6 lg:p-8">
                <h3 className="text-2xl font-medium tracking-[-0.03em] text-text-1">{path.need}</h3>
                <p className="mt-3 text-sm leading-relaxed text-text-2">{path.forWho}</p>
                <p className="z-label mt-8 !text-volt-text">{path.price}</p>
                <div className="mt-auto space-y-3 pt-8 text-sm">
                  <Link href={path.offer.href} className="flex justify-between gap-4 border-t border-line pt-3 text-text-1 hover:text-volt-text">
                    {path.offer.label} <span aria-hidden="true">→</span>
                  </Link>
                  <Link href={path.proof.href} className="flex justify-between gap-4 border-t border-line pt-3 text-text-2 hover:text-volt-text">
                    {path.proof.label} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Demos */}
        <section className="z-wrap py-24 lg:py-32" aria-labelledby="demos-title">
          <SectionHead
            id="demos-title"
            index={idx()}
            label="Agent demos"
            title={
              <>
                Try an agent. <span className="text-text-3">Two minutes, no sign-up.</span>
              </>
            }
            aside={
              <Link href="/demos" className="z-label hover:!text-text-1">
                All demos →
              </Link>
            }
          />
          <DemoCards items={demos} headingLevel="h3" />
          <p className="z-label mt-6">Fictional businesses and data. A person approves every draft, and nothing is sent.</p>
        </section>

        {/* Work */}
        <section id="work" className="z-wrap scroll-mt-16 py-24 lg:py-32" aria-labelledby="work-title">
          <SectionHead
            id="work-title"
            index={idx()}
            label="Selected work"
            title={
              <>
                Products in real hands. <span className="text-text-3">Open one.</span>
              </>
            }
            aside={
              <Link href="/projects" className="z-label hover:!text-text-1">
                All work →
              </Link>
            }
          />
          <WorkGrid projects={projects} />
        </section>

        {/* Client review */}
        <section className="z-wrap py-24 lg:py-32" aria-labelledby="review-title">
          <SectionHead id="review-title" index={idx()} label="Client review" title={<>Hear it from the founders.</>} />
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <VideoReview {...videoReview} palette={reviewProject.palette} />
              {resultFor(videoReview.projectSlug) && (
                <p className="mt-4 text-sm text-text-2">
                  <span className="z-label mr-3 !text-volt-text">Result</span>
                  {resultFor(videoReview.projectSlug)}{' '}
                  <Link href={`/projects/${videoReview.projectSlug}`} className="text-text-1 underline hover:text-volt-text">
                    Case study
                  </Link>
                </p>
              )}
            </div>
            <ul className="flex flex-col lg:col-span-4">
              {testimonials.map((t, i) => (
                <li key={t.name} style={{ '--i': i } as CSSProperties} className="z-in border-t border-line py-6 first:pt-0 first:border-t-0 lg:first:pt-6 lg:first:border-t">
                  <blockquote className="text-base leading-relaxed text-text-1">“{t.quote}”</blockquote>
                  <p className="z-label mt-4">
                    {t.name} · {t.role}
                  </p>
                  {resultFor(t.projectSlug) && (
                    <p className="mt-3 text-sm text-text-2">
                      <span className="z-label mr-3 !text-volt-text">Result</span>
                      {resultFor(t.projectSlug)}{' '}
                      <Link href={`/projects/${t.projectSlug}`} className="text-text-1 underline hover:text-volt-text">
                        Case study
                      </Link>
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Capabilities */}
        <section className="z-wrap py-24 lg:py-32" aria-labelledby="services-title">
          <SectionHead
            id="services-title"
            index={idx()}
            label="Services"
            title={
              <>
                One team from idea to launch. <span className="text-text-3">And after.</span>
              </>
            }
            aside={
              <Link href="/services" className="z-label hover:!text-text-1">
                All services →
              </Link>
            }
          />
          <ol>
            {capabilities.map((c, i) => (
              <li key={c.title} className="z-in grid gap-4 border-t border-line py-8 last:border-b lg:grid-cols-12 lg:items-baseline">
                <span className="z-label lg:col-span-1">0{i + 1}</span>
                <h3 className="flex items-center gap-3 text-[clamp(24px,2.4vw,36px)] font-medium tracking-[-0.03em] text-text-1 lg:col-span-5">
                  {c.title}
                  {c.isNew && <span className="z-cut-sm bg-volt px-2 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-volt-ink">New</span>}
                </h3>
                <div className="lg:col-span-4">
                  <p className="text-base leading-relaxed text-text-2">{c.summary}</p>
                  <Link href={c.href} className="z-label mt-4 inline-block !text-volt-text hover:!text-text-1">
                    {c.price} →
                  </Link>
                </div>
                <p className="z-label leading-relaxed lg:col-span-2">{c.items.join(' · ')}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Process (light) */}
        <section className="bg-paper-0 py-24 text-paper-text-1 lg:py-32" aria-labelledby="process-title">
          <div className="z-wrap">
            <div className="grid gap-6 lg:grid-cols-12">
              <p className="z-label !text-paper-text-2 lg:col-span-3">{idx()} · How we work</p>
              <h2 id="process-title" className="z-h2 lg:col-span-6">
                Clear scope. Weekly demos. No black box.
              </h2>
            </div>
            <ol className="mt-16 grid gap-px bg-paper-text-1/10 sm:grid-cols-2 lg:grid-cols-4">
              {process.map((p, i) => (
                <li key={p.step} style={{ '--i': i } as CSSProperties} className="z-in bg-paper-0 p-6 lg:p-8">
                  <span className="font-mono text-xs text-paper-text-2">0{i + 1}</span>
                  <h3 className="mt-10 text-3xl font-medium tracking-[-0.03em]">
                    {p.step}
                    <span className="text-[#8aa800]">/</span>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-paper-text-2">{p.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Insights */}
        {articles.length > 0 && (
          <section className="z-wrap py-24 lg:py-32" aria-labelledby="insights-title">
            <SectionHead
              id="insights-title"
              index={idx()}
              label="Insights"
              title={<>What we learn shipping AI products.</>}
              aside={
                <Link href="/insights" className="z-label hover:!text-text-1">
                  All insights →
                </Link>
              }
            />
            <ul className="grid gap-6 md:grid-cols-3">
              {articles.map((a, i) => (
                <li key={a.id} style={{ '--i': i } as CSSProperties} className="z-in">
                  <Link href={`/insights/${a.slug}`} className="group block border-t border-line pt-6">
                    <time dateTime={a.date} className="z-label">
                      {formatDate(a.date)}
                    </time>
                    <h3 className="mt-4 text-xl font-medium tracking-[-0.02em] text-text-1 group-hover:text-volt-text">{a.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-text-2">{a.summary}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* FAQ */}
        <section className="z-wrap py-24 lg:py-32" aria-labelledby="faq-title">
          <SectionHead id="faq-title" index={idx()} label="FAQ" title={<>Questions people ask us.</>} />
          <div className="lg:ml-[25%]">
            {faqs.map((f) => (
              <details key={f.question} className="group border-t border-line py-6 last:border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-medium tracking-[-0.02em] text-text-1 [&::-webkit-details-marker]:hidden">
                  <h3>{f.question}</h3>
                  <span className="text-volt-text transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-2xl leading-relaxed text-text-2">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden border-t border-line py-28 lg:py-40">
          <ZField radius={320} />
          <div className="z-wrap relative grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="z-label">Start</p>
              <h2 className="z-display mt-6 max-w-5xl text-[clamp(44px,6vw,96px)] text-text-1">
                Have a product to ship<Slash />
              </h2>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
                  Book a call <span aria-hidden="true">/</span>
                </Link>
                <Link href="/services/launch-readiness-audit" className="z-btn z-btn-ghost">
                  Launch-readiness audit
                </Link>
              </div>
              <p className="mt-6 text-sm text-text-2">
                Not ready to talk?{' '}
                <Link href="/check" className="text-text-1 underline hover:text-volt-text">Get an instant launch-readiness score</Link>.
              </p>
            </div>
            <figure className="flex items-center gap-5 lg:col-span-4 lg:justify-end">
              <div className="z-cut-sm relative h-24 w-20 shrink-0 overflow-hidden bg-ink-1">
                <Image src="/image/team/bright.webp" alt="Bright Akolade, founder of Zynra Studio" fill sizes="80px" className="object-cover object-top" />
              </div>
              <figcaption className="max-w-[16rem] text-sm leading-relaxed text-text-2">
                You work directly with <span className="text-text-1">Bright Akolade</span>, founder and lead engineer, from first call to handover.
              </figcaption>
            </figure>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
