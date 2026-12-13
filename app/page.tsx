import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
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
import { capabilities, process, testimonials, videoReview } from '@/lib/site-content';
import { getArticles } from '@/lib/notion-articles';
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
                A 0→1 product studio for early AI founders. Design, build and launch, in weeks.
              </p>
              <div className="flex gap-3">
                <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
                  Book a call <span aria-hidden="true">/</span>
                </Link>
                <Link href="#work" className="z-btn z-btn-ghost">
                  See the work
                </Link>
              </div>
            </div>
            <div className="z-rise-in mt-14 flex justify-between border-t border-line pt-5" style={{ '--i': 4 } as CSSProperties}>
              <span className="z-label">0→1 Design + Engineering</span>
              <span className="z-label hidden sm:block">AI agents · Web · Mobile · GEO</span>
            </div>
          </div>
        </section>

        {/* Work */}
        <section id="work" className="z-wrap scroll-mt-16 py-24 lg:py-32" aria-labelledby="work-title">
          <SectionHead
            id="work-title"
            index="01"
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
          <SectionHead id="review-title" index="02" label="Client review" title={<>Hear it from the founders.</>} />
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <VideoReview {...videoReview} palette={reviewProject.palette} />
            </div>
            <ul className="flex flex-col lg:col-span-4">
              {testimonials.map((t, i) => (
                <li key={t.name} style={{ '--i': i } as CSSProperties} className="z-in border-t border-line py-6 first:pt-0 first:border-t-0 lg:first:pt-6 lg:first:border-t">
                  <blockquote className="text-base leading-relaxed text-text-1">“{t.quote}”</blockquote>
                  <p className="z-label mt-4">
                    {t.name} · {t.role}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Capabilities */}
        <section className="z-wrap py-24 lg:py-32" aria-labelledby="services-title">
          <SectionHead
            id="services-title"
            index="03"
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
                <p className="text-base leading-relaxed text-text-2 lg:col-span-4">{c.summary}</p>
                <p className="z-label leading-relaxed lg:col-span-2">{c.items.join(' · ')}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Process (light) */}
        <section className="bg-paper-0 py-24 text-paper-text-1 lg:py-32" aria-labelledby="process-title">
          <div className="z-wrap">
            <div className="grid gap-6 lg:grid-cols-12">
              <p className="z-label !text-paper-text-2 lg:col-span-3">04 · How we work</p>
              <h2 id="process-title" className="z-h2 lg:col-span-6">
                Clear scope. Weekly demos. No black box.
              </h2>
            </div>
            <ol className="mt-16 grid gap-px bg-black/10 sm:grid-cols-2 lg:grid-cols-4">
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
              index="05"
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
                    <h3 className="mt-4 text-xl font-medium tracking-[-0.02em] text-text-1 group-hover:text-volt">{a.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-text-2">{a.summary}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* FAQ */}
        <section className="z-wrap py-24 lg:py-32" aria-labelledby="faq-title">
          <SectionHead id="faq-title" index={articles.length > 0 ? '06' : '05'} label="FAQ" title={<>Questions founders ask us.</>} />
          <div className="lg:ml-[25%]">
            {faqs.map((f) => (
              <details key={f.question} className="group border-t border-line py-6 last:border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-medium tracking-[-0.02em] text-text-1 [&::-webkit-details-marker]:hidden">
                  <h3>{f.question}</h3>
                  <span className="text-volt transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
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
          <div className="z-wrap relative">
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
              <Link href="/check" className="text-text-1 underline hover:text-volt">Get an instant launch-readiness score</Link>.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
