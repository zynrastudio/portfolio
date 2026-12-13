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

  return (
    <>
      <Header />
      <main className="min-h-screen bg-ink-0">
        <section className="relative flex h-[72vh] min-h-[520px] items-end overflow-hidden">
          <ProjectArt palette={project.palette} seed={index} live />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-0 via-ink-0/20 to-transparent" />
          <div className="z-wrap relative pb-14">
            <Link href="/projects" className="z-label !text-white/70 hover:!text-white">
              ← All work
            </Link>
            <p className="z-label mt-10 !text-white/70">
              {project.category} · {project.year}
            </p>
            <h1 className="z-display mt-4 text-[clamp(52px,8.4vw,128px)] text-white">{project.title}</h1>
          </div>
        </section>

        <div className="z-wrap">
          <dl className="grid grid-cols-2 gap-6 border-b border-line py-8 lg:grid-cols-5">
            {[
              ['Client', project.client],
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

          <section className="grid gap-12 py-24 md:grid-cols-3">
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
