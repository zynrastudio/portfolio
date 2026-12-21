import Link from 'next/link';
import { demos, type Demo } from '@/lib/demos';
import { pilotOffer } from '@/lib/industries-data';
import { formatPrice } from '@/lib/services-data';
import { DemoVideo } from '@/components/zynra/demos/demo-video';

export function DemoSwitcher({ current }: { current: string }) {
  const index = demos.findIndex((d) => d.slug === current);
  return (
    <nav className="z-wrap pt-10" aria-label="Demos">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line pb-4">
        <Link href="/demos" className="z-label hover:!text-text-1">
          ← All demos
        </Link>
        <span className="z-label" aria-hidden="true">
          Demo {index + 1} of {demos.length}
        </span>
        <ul className="flex flex-wrap gap-2">
          {demos.map((d) => (
            <li key={d.slug}>
              <Link
                href={`/demos/${d.slug}`}
                aria-current={d.slug === current ? 'page' : undefined}
                className={`z-cut-sm block border px-3 py-1.5 font-mono text-xs transition-colors ${
                  d.slug === current ? 'border-volt text-volt-text' : 'border-line text-text-2 hover:text-text-1'
                }`}
              >
                {d.industry}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

export function DemoPilotCta({ demo }: { demo?: Demo }) {
  return (
    <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="pilot-title">
      <div className="z-cut grid gap-10 border border-line bg-ink-1 p-6 lg:grid-cols-12 lg:p-10">
        <div className="lg:col-span-7">
          <p className="z-label">{demo ? `Your version · ${demo.industry}` : 'Your version'}</p>
          <h2 id="pilot-title" className="mt-4 text-[clamp(28px,3vw,44px)] font-medium leading-[1.05] tracking-[-0.03em] text-text-1">
            {demo?.ctaTitle ?? 'Want one of these on your own work?'}
          </h2>
          <p className="mt-5 max-w-xl leading-relaxed text-text-2">{pilotOffer.summary}</p>
        </div>
        <div className="flex flex-col justify-between gap-8 lg:col-span-5">
          <dl className="divide-y divide-line border-y border-line text-sm">
            {[
              ['Price', `${formatPrice({ min: pilotOffer.price })}, fixed`],
              ['Time', pilotOffer.timeline],
              ['Approval', 'A person approves every message, booking or record change'],
              ['Measured', 'Against your current numbers, before and after'],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-4 py-3">
                <dt className="z-label">{k}</dt>
                <dd className="col-span-2 text-text-1">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
              Book a 30-minute call
            </Link>
            <Link href={demo ? `/industries/${demo.industrySlug}` : '/industries'} className="z-btn z-btn-ghost z-cut-sm">
              {demo ? 'See the pilot' : 'Pilots by industry'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DemoCards({ items, headingLevel = 'h2' }: { items: Demo[]; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel;
  return (
    <ul className={`grid gap-px border border-line bg-line md:grid-cols-2 ${items.length % 3 === 0 ? 'lg:grid-cols-3' : ''}`}>
      {items.map((d) => (
        <li key={d.slug} className="flex flex-col bg-ink-1">
          <Link href={`/demos/${d.slug}`} className="group flex flex-1 flex-col p-6 lg:p-8">
            <p className="z-label">{d.industry}</p>
            <Heading className="mt-4 text-2xl font-medium tracking-[-0.02em] text-text-1 group-hover:text-volt-text">{d.title}</Heading>
            <ul className="mt-5 space-y-2 text-sm leading-relaxed text-text-2">
              {d.youllSee.map((s) => (
                <li key={s} className="flex gap-3">
                  <span className="text-volt-text" aria-hidden="true">
                    /
                  </span>
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-6 font-mono text-xs text-text-2">
              {d.approver} · about 2 minutes · fictional data
            </p>
            <span className="mt-auto pt-6 font-mono text-xs text-text-1">
              Try the demo <span aria-hidden="true">→</span>
            </span>
          </Link>
          <div className="px-6 pb-6 lg:px-8 lg:pb-8">
            <DemoVideo demo={d} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MoreDemos({ current }: { current: string }) {
  return (
    <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="more-demos-title">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 id="more-demos-title" className="z-label !text-text-1">
          More demos
        </h2>
        <Link href="/demos" className="font-mono text-xs text-text-2 hover:text-text-1">
          All demos <span aria-hidden="true">→</span>
        </Link>
      </div>
      <DemoCards items={demos.filter((d) => d.slug !== current)} headingLevel="h3" />
    </section>
  );
}
