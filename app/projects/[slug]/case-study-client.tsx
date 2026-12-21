import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import ProjectArt from '@/components/zynra/project-art';
import VideoReview from '@/components/zynra/video-review';
import ZRule from '@/components/zynra/z-rule';
import { projects, type Project } from '@/lib/projects-data';
import { testimonials, videoReview } from '@/lib/site-content';

export default function CaseStudyClient({ project }: { project: Project }) {
  const index = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(index + 1) % projects.length];
  const hasReview = project.videoId && videoReview.projectSlug === project.slug;
  const quote = testimonials.find((t) => t.projectSlug === project.slug);
  const cs = project.caseStudy;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-ink-0">
        <section className="relative flex h-[72vh] min-h-[520px] items-end overflow-hidden">
          <ProjectArt palette={project.palette} seed={index} live />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-0 via-ink-0/20 to-transparent light:via-ink-0/70" />
          <div className="z-wrap relative pb-14">
            <Link href="/projects" className="z-label !text-text-2 hover:!text-text-1">
              ← All work
            </Link>
            <p className="z-label mt-10 !text-text-2">
              {project.category} · {project.year}
            </p>
            <h1 className="z-display mt-4 text-[clamp(52px,8.4vw,128px)] text-text-1">{project.title}</h1>
          </div>
        </section>

        <div className="z-wrap">
          <dl className="grid grid-cols-2 gap-6 border-b border-line py-8 lg:grid-cols-5">
            {[
              [project.client.startsWith('Team portfolio') ? 'Team' : 'Client', project.client],
              ['Role', project.role],
              ['Stack', project.stack],
              ['Year', project.date],
              ['Impact', project.impact],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="z-label">{k}</dt>
                <dd className="mt-2 text-sm text-text-1">{v}</dd>
              </div>
            ))}
          </dl>

          <section className="grid gap-10 py-20 lg:grid-cols-12">
            <h2 className="z-label lg:col-span-3">Overview</h2>
            <div className="lg:col-span-8">
              <p className="text-[clamp(22px,2.2vw,30px)] leading-snug tracking-[-0.02em] text-text-1">{project.description}</p>
              <p className="mt-8 max-w-2xl text-lg leading-relaxed text-text-2">{project.fullDescription}</p>
              {project.demoUrl && project.demoUrl !== '#' && (
                <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="z-btn z-btn-ghost mt-10">
                  Visit site ↗
                </a>
              )}
            </div>
          </section>

          {project.image && (
            <div className="z-cut overflow-hidden border border-line bg-ink-1">
              <Image src={project.image} alt={`${project.title} product screenshot`} width={2400} height={1500} className="h-auto w-full" sizes="(min-width: 1360px) 1280px, 100vw" priority />
            </div>
          )}

          {cs && (
            <>
              <section className="grid gap-10 border-b border-line py-20 lg:grid-cols-12">
                <h2 className="z-label lg:col-span-3">In short</h2>
                <p className="text-lg leading-relaxed text-text-1 lg:col-span-8">{cs.summary}</p>
              </section>

              {cs.scorecard && (
                <section className="grid gap-10 border-b border-line py-20 lg:grid-cols-12">
                  <h2 className="z-label lg:col-span-3">{cs.scorecard.title ?? 'Before and after'}</h2>
                  <div className="overflow-x-auto lg:col-span-9" tabIndex={0} role="region" aria-label={cs.scorecard.title ?? 'Before and after scores'}>
                    <table className="w-full min-w-[560px] text-left text-sm">
                      <caption className="mb-4 text-left text-text-2">{cs.scorecard.caption}</caption>
                      <thead>
                        <tr className="border-b border-line">
                          {cs.scorecard.columns.map((c) => (
                            <th key={c} scope="col" className="z-label py-3 pr-4 font-normal">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {cs.scorecard.rows.map(([label, ...cells]) => (
                          <tr key={label} className="border-b border-line">
                            <th scope="row" className="py-3 pr-4 font-normal text-text-1">
                              {label}
                            </th>
                            {cells.map((v, i) => (
                              <td key={i} className={`py-3 pr-4 font-mono text-xs ${v === 'Fail' ? 'text-red-400' : v === 'Pass' ? 'text-volt-text' : 'text-text-1'}`}>
                                {v}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              <section className="grid gap-10 py-20 lg:grid-cols-12">
                <h2 className="z-label lg:col-span-3">Context</h2>
                <div className="max-w-2xl space-y-6 text-lg leading-relaxed text-text-2 lg:col-span-8">
                  {cs.context.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
              </section>

              <section className="grid gap-10 border-t border-line py-20 lg:grid-cols-12">
                <h2 className="z-label lg:col-span-3">Approach</h2>
                <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-9">
                  {cs.approach.map((step, i) => (
                    <li key={step.title}>
                      <span className="z-label">{String(i + 1).padStart(2, '0')}</span>
                      <h3 className="mt-3 text-xl font-medium tracking-[-0.02em] text-text-1">{step.title}</h3>
                      <p className="mt-3 leading-relaxed text-text-2">{step.body}</p>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="border-t border-line py-20">
                <h2 className="z-label">What we built</h2>
                <ul className="mt-10 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
                  {cs.features.map((f) => (
                    <li key={f.title} className="bg-ink-0 p-6">
                      <h3 className="font-medium text-text-1">{f.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-text-2">{f.body}</p>
                    </li>
                  ))}
                </ul>
              </section>

              {cs.gallery && cs.gallery.length > 0 && (
                <section className="space-y-10 pb-20">
                  {cs.gallery.map((g) => (
                    <figure key={g.src}>
                      <div className="z-cut overflow-hidden border border-line bg-ink-1">
                        <Image src={g.src} alt={g.alt} width={1440} height={900} className="h-auto w-full" sizes="(min-width: 1360px) 1280px, 100vw" />
                      </div>
                      <figcaption className="mt-3 text-sm text-text-2">{g.caption}</figcaption>
                    </figure>
                  ))}
                </section>
              )}

              <section className="grid gap-10 border-t border-line py-20 lg:grid-cols-12">
                <h2 className="z-label lg:col-span-3">Under the hood</h2>
                <div className="space-y-14 lg:col-span-9">
                  <dl className="divide-y divide-line border-y border-line">
                    {cs.architecture.map((a) => (
                      <div key={a.label} className="grid gap-2 py-4 sm:grid-cols-4">
                        <dt className="z-label">{a.label}</dt>
                        <dd className="text-text-1 sm:col-span-3">{a.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="grid gap-10 md:grid-cols-3">
                    {cs.decisions.map((d) => (
                      <div key={d.title}>
                        <h3 className="font-medium text-text-1">{d.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-text-2">{d.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}

          <section className={`grid gap-12 py-24 md:grid-cols-3${cs ? ' border-t border-line' : ''}`}>
            {[
              ['Challenge', project.challenges],
              ['Build', project.solutions],
              ['Result', project.results],
            ].map(([k, list]) => (
              <div key={k as string}>
                <ZRule className="mb-6" />
                <h2 className="z-label !text-text-1">{k as string}</h2>
                <ul className="mt-5 space-y-4 leading-relaxed text-text-2">
                  {(list as string[]).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          {hasReview && (
            <section className="pb-24">
              <h2 className="z-label mb-8">Client review</h2>
              <VideoReview {...videoReview} palette={project.palette} />
            </section>
          )}

          {!hasReview && quote && (
            <section className="pb-24">
              <h2 className="z-label mb-8">Client review</h2>
              <figure className="max-w-3xl">
                <blockquote className="text-[clamp(22px,2.2vw,30px)] leading-snug tracking-[-0.02em] text-text-1">“{quote.quote}”</blockquote>
                <figcaption className="mt-6 text-sm text-text-2">
                  {quote.name}, {quote.role}
                </figcaption>
              </figure>
            </section>
          )}

          {cs && (
            <section className="grid gap-10 border-t border-line py-20 lg:grid-cols-12">
              <h2 className="z-label lg:col-span-3">Questions</h2>
              <div className="divide-y divide-line border-y border-line lg:col-span-9">
                {cs.faqs.map((f) => (
                  <details key={f.question} className="group py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg text-text-1">
                      {f.question}
                      <span aria-hidden className="text-text-2 transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-4 max-w-2xl leading-relaxed text-text-2">{f.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          <section className="border-t border-line py-10">
            <h2 className="z-label">Built with</h2>
            <p className="mt-4 text-text-2">{project.tags.join(' · ')}</p>
          </section>

          <Link href={`/projects/${next.slug}`} className="group relative mb-24 mt-10 block overflow-hidden">
            <div className="z-cut relative h-[260px]">
              <ProjectArt palette={next.palette} seed={(index + 1) % projects.length} className="transition-transform duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 flex flex-col justify-end p-8">
                <span className="z-label !text-white/70">Next project</span>
                <span className="mt-3 text-[clamp(36px,5vw,72px)] font-medium leading-none tracking-[-0.04em] text-white">{next.title} →</span>
              </div>
            </div>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
