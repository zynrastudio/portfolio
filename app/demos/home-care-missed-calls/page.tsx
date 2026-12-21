import type { Metadata } from 'next';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema, generateFAQPageSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import { DEMO_AGENCY, DEMO_DATE } from '@/lib/demos/home-care';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import { DemoPilotCta, DemoSwitcher, MoreDemos } from '@/components/zynra/demos/demo-chrome';
import { DemoVideo } from '@/components/zynra/demos/demo-video';
import { demos } from '@/lib/demos';
import SectionHead from '@/components/zynra/section-head';
import HomeCareCalls from '@/components/zynra/demos/home-care';

const path = '/demos/home-care-missed-calls';

export const metadata: Metadata = generatePageMetadata({
  title: 'AI Missed-Call Assistant for Home Care Agencies: Live Demo',
  description:
    'Watch an AI assistant sort a fictional home care agency’s missed calls, route emergencies to the on-call coordinator, check the service area, and draft a text-back with no health details for a coordinator to approve. Fictional data; nothing is sent.',
  path,
  keywords: ['home care AI', 'missed call text back', 'home care answering service', 'AI for home care agencies', 'home care intake automation', 'after-hours calls home care'],
});

const steps = [
  { title: 'The model sorts', body: 'From the voicemail it says who called, what they need, their ZIP code and their questions. It never assesses anyone’s health.' },
  { title: 'Rules route', body: 'Emergency words send the call to the on-call coordinator, whatever the model said. Applicants go to recruiting. ZIP codes are checked against the service area.' },
  { title: 'Code checks the text', body: 'Text messages aren’t private, so the draft is checked for health words and length. If it fails, it can’t be approved until it’s fixed.' },
  { title: 'A coordinator approves', body: 'The text is only a draft. A coordinator edits, approves or rejects it, and every step is written to the audit log.' },
];

const faqs = [
  {
    question: 'Is any of this real?',
    answer: `No. ${DEMO_AGENCY}, the callers, the clients, the phone numbers and the voicemails are made up for this demo.`,
  },
  {
    question: 'Does the demo send texts?',
    answer:
      'No. Approving a text only records your decision on this page. In a client build, approved texts go out from the agency’s registered business number, and nothing is sent without a coordinator approving it.',
  },
  {
    question: 'What happens with an emergency?',
    answer:
      'A plain rule, not the model, spots words like “fall” or “can’t breathe” and routes the call to the on-call coordinator straight away. The draft text tells the caller to ring 911 if anyone is hurt or in danger. The assistant never handles an emergency on its own.',
  },
  {
    question: 'Why no health details in the text?',
    answer:
      'Texts can be read by anyone holding the phone and are stored by carriers. The assistant keeps care details in the agency’s own system and the text only arranges the callback. A client build that touches protected health information runs under a BAA with every vendor in the chain.',
  },
  {
    question: 'Does it work with WellSky, AxisCare or AlayaCare?',
    answer:
      'Care records, visit notes and EVV stay in the agency platform. For a pilot we start with the phone line and a lead list, then check on the discovery call what your platform’s API allows, such as creating a new lead for review.',
  },
  {
    question: 'Which model does it use?',
    answer:
      'This public demo runs DeepSeek on fictional text. A client build uses a model provider the agency approves, under a BAA where health information is involved. If the live model is busy or you hit the daily limit, the page shows a saved reading and says so.',
  },
];

export default function HomeCareMissedCallsPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Demos', url: `${siteConfig.url}/demos` },
    { name: 'Home care missed calls', url: `${siteConfig.url}${path}` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(generateFAQPageSchema(faqs)) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Demo · fictional data"
          title="After-hours missed calls, answered."
          intro={`It’s ${DEMO_DATE} at ${DEMO_AGENCY}, a fictional agency. The office closed at 17:00 and three calls went to voicemail. Pick one and run the assistant: it sorts the call, routes it, and drafts a text-back for the coordinator to approve.`}
        />

        <DemoSwitcher current="home-care-missed-calls" />

        <section className="z-wrap pt-8" aria-labelledby="demo-video-title">
          <h2 id="demo-video-title" className="z-label mb-4 !text-text-1">Watch the demo · fictional data</h2>
          <DemoVideo demo={demos.find((d) => d.slug === 'home-care-missed-calls')!} />
        </section>

        <section className="z-wrap pb-16 pt-8 lg:pb-24" aria-labelledby="demo-title">
          <h2 id="demo-title" className="sr-only">Run the demo</h2>
          <p className="z-cut-sm mb-8 border border-line bg-ink-1 px-4 py-3 text-sm leading-relaxed text-text-2">
            <span className="font-mono text-xs text-volt-text">FICTIONAL DATA</span> The agency, callers, clients and phone numbers are made up. Nothing on this page is sent to anyone.
          </p>
          <div className="z-cut bg-ink-1 p-6 lg:p-10">
            <HomeCareCalls />
          </div>
        </section>

        <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="how-title">
          <SectionHead id="how-title" index="01" label="How it works" title={<>The model sorts. Rules route. A coordinator approves.</>} />
          <ol className="grid gap-px bg-line md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="bg-ink-1 p-6">
                <span className="z-label">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-text-1">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-2">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <DemoPilotCta demo={demos.find((d) => d.slug === 'home-care-missed-calls')} />

        <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="faq-title">
          <SectionHead id="faq-title" index="02" label="FAQ" title={<>About this demo.</>} />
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
        <MoreDemos current="home-care-missed-calls" />
      </main>
      <Footer />
    </>
  );
}
