import Link from 'next/link';
import type { Metadata } from 'next';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema, generateFAQPageSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import { DEMO_DATE, DEMO_FIRM } from '@/lib/demos/law-intake';
import { pilotOffer } from '@/lib/industries-data';
import { formatPrice } from '@/lib/services-data';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import SectionHead from '@/components/zynra/section-head';
import LawIntake from '@/components/zynra/demos/law-intake';

const path = '/demos/law-firm-intake';

export const metadata: Metadata = generatePageMetadata({
  title: 'AI Client Intake and Conflict Pre-Check for Law Firms: Live Demo',
  description:
    'Watch an AI assistant turn fictional law-firm enquiries into intake summaries, pre-check names against the client index, flag deadlines and advice requests, and draft a first reply a lawyer approves. Fictional data; nothing is sent.',
  path,
  keywords: ['law firm AI intake', 'legal client intake automation', 'conflict check', 'AI for law firms', 'legal intake assistant', 'Clio intake automation'],
});

const steps = [
  { title: 'The model summarises', body: 'It writes a neutral summary, names every party and their side, and pulls out dates. It never assesses the case.' },
  { title: 'Code checks the model', body: 'Every name must appear in the enquiry, or it is flagged. Names are then matched against the firm’s client and matter index.' },
  { title: 'Rules flag', body: 'Possible conflicts, close deadlines, old incidents and requests for advice are raised by plain rules, not by the model.' },
  { title: 'A lawyer decides', body: 'If a name matches, the reply stays locked until a lawyer clears it. Then they edit, approve or reject the draft. Every step is logged.' },
];

const faqs = [
  {
    question: 'Is any of this real?',
    answer: `No. ${DEMO_FIRM}, the enquirers, the companies, the client index and every date are made up for this demo.`,
  },
  {
    question: 'Does it give legal advice?',
    answer:
      'No. When an enquirer asks for advice, the assistant flags it and the draft reply says a lawyer will talk it through on the call. It never assesses merits or predicts outcomes. That line follows ABA Formal Opinion 512 on generative AI.',
  },
  {
    question: 'Does it replace the firm’s conflict check?',
    answer:
      'No. It is a pre-check: plain name matching that lists possible matches so a lawyer sees them before anyone replies. The lawyer still runs the firm’s full check in its practice software and makes the decision.',
  },
  {
    question: 'Does the demo send emails?',
    answer: 'No. Approving a reply only records your decision on this page. In a client build, approved replies go to the firm’s own send queue, and nothing goes out without a lawyer approving it.',
  },
  {
    question: 'Does it work with Clio, LEAP, MyCase or Actionstep?',
    answer:
      'Clio Grow and Lawmatics already have AI intake, so for firms on those we build only what they don’t cover. For other practice software we check what its API allows on the discovery call, such as reading contacts for the conflict pre-check and creating a lead for review.',
  },
  {
    question: 'Which model does it use?',
    answer:
      'This public demo runs DeepSeek on fictional text. A client build uses a model provider the firm approves, under a written agreement that it doesn’t train on client data. If the live model is busy or you hit the daily limit, the page shows a saved summary and says so.',
  },
];

export default function LawFirmIntakePage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Demos', url: `${siteConfig.url}/demos` },
    { name: 'Law firm intake', url: `${siteConfig.url}${path}` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(generateFAQPageSchema(faqs)) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Demo · fictional data"
          title="Law firm intake, with a conflict pre-check."
          intro={`It’s ${DEMO_DATE} at ${DEMO_FIRM}, a fictional firm. Three enquiries came in overnight. Pick one and run the assistant: it writes the intake summary, checks the names against the firm’s clients, flags what a lawyer must see, and drafts a first reply.`}
        />

        <section className="z-wrap py-16 lg:py-24" aria-labelledby="demo-title">
          <h2 id="demo-title" className="sr-only">Run the demo</h2>
          <p className="z-cut-sm mb-8 border border-line bg-ink-1 px-4 py-3 text-sm leading-relaxed text-text-2">
            <span className="font-mono text-xs text-volt">FICTIONAL DATA</span> The firm, people, companies and matters are made up. Nothing on this page is sent to anyone, and nothing here is legal advice.
          </p>
          <div className="z-cut bg-ink-1 p-6 lg:p-10">
            <LawIntake />
          </div>
        </section>

        <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="how-title">
          <SectionHead id="how-title" index="01" label="How it works" title={<>The model gathers. Rules flag. A lawyer decides.</>} />
          <ol className="grid gap-px bg-line md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="bg-ink-1 p-6">
                <span className="z-label">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-text-1">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-2">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-2xl leading-relaxed text-text-2">
            Want this on your own enquiries and practice software? It’s a{' '}
            <Link href="/industries/law-firms" className="text-text-1 underline hover:text-volt">one-workflow pilot</Link>: {formatPrice({ min: pilotOffer.price })}, {pilotOffer.timeline.toLowerCase()}, measured against your current numbers.{' '}
            <Link href="/contact" className="text-text-1 underline hover:text-volt">Book a call</Link>.
          </p>
        </section>

        <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="faq-title">
          <SectionHead id="faq-title" index="02" label="FAQ" title={<>About this demo.</>} />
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
      </main>
      <Footer />
    </>
  );
}
