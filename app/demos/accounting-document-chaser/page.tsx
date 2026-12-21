import type { Metadata } from 'next';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema, generateFAQPageSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import { DEMO_DATE, DEMO_FIRM } from '@/lib/demos/document-chaser';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import { DemoPilotCta, DemoSwitcher, MoreDemos } from '@/components/zynra/demos/demo-chrome';
import { DemoVideo } from '@/components/zynra/demos/demo-video';
import { demos } from '@/lib/demos';
import SectionHead from '@/components/zynra/section-head';
import DocumentChaser from '@/components/zynra/demos/document-chaser';

const path = '/demos/accounting-document-chaser';

export const metadata: Metadata = generatePageMetadata({
  title: 'AI Document Chaser for Accounting Firms: Live Demo',
  description:
    'Watch an AI assistant check fictional tax clients’ uploads against their checklist, flag missing, wrong-year and unreadable documents, and draft reminders that staff approve. Fictional data; nothing is sent.',
  path,
  keywords: ['accounting firm AI', 'tax document chaser', 'AI for accountants', 'tax season automation', 'client document reminders', 'TaxDome automation'],
});

const steps = [
  { title: 'The model reads', body: 'It names each upload, its tax year and issuer, and copies the key amounts. It never decides whether the client is done.' },
  { title: 'Code checks the model', body: 'Every amount must appear in the scanned text, or it is flagged. Answers that don’t fit the checklist are dropped.' },
  { title: 'Rules decide', body: 'Plain rules mark each checklist item received, needs attention or missing: wrong year, unreadable or wrong document means a person looks.' },
  { title: 'A person approves', body: 'The reminder is only a draft. Staff edit, approve or reject it, and every step is written to the audit log.' },
];

const faqs = [
  {
    question: 'Is any of this real client data?',
    answer: `No. ${DEMO_FIRM}, its three clients and every document and number are made up for this demo. Identifiers such as social security numbers are shown masked, as they would be before any model sees them.`,
  },
  {
    question: 'Does the demo send emails?',
    answer: 'No. Approving a draft only records your decision on this page. In a client build, approved drafts go to the firm’s own send queue or practice software, and nothing goes out without a person approving it.',
  },
  {
    question: 'Which model does it use?',
    answer:
      'This public demo runs DeepSeek on fictional text. A client build uses a model provider the firm approves, under a contract that covers client data, in line with the FTC Safeguards Rule. If the live model is busy or you hit the daily limit, the page shows a saved reading and says so.',
  },
  {
    question: 'Does it work with TaxDome, Karbon or Canopy?',
    answer:
      'TaxDome has an API for clients, jobs, documents and approval requests, so a build can read uploads and post drafts back for approval. For other tools we check what their API allows on the discovery call. Some only expose document details, not the files, and that changes the design.',
  },
  {
    question: 'How accurate is it on real scans?',
    answer:
      'Clean digital PDFs read reliably. Phone photos, handwriting and poor scans don’t, which is why the demo flags low OCR confidence and unreadable values instead of guessing. On a pilot we measure accuracy on your own past documents before go-live.',
  },
];

export default function AccountingDocumentChaserPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Demos', url: `${siteConfig.url}/demos` },
    { name: 'Accounting document chaser', url: `${siteConfig.url}${path}` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(generateFAQPageSchema(faqs)) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Demo · fictional data"
          title="The tax-season document chaser."
          intro={`It’s ${DEMO_DATE} at ${DEMO_FIRM}, a fictional firm. Three clients have uploaded some of their documents. Pick one and run the assistant: it checks what arrived, flags what’s missing or wrong, and drafts a reminder for you to approve.`}
        />

        <DemoSwitcher current="accounting-document-chaser" />

        <section className="z-wrap pt-8" aria-labelledby="demo-video-title">
          <h2 id="demo-video-title" className="z-label mb-4 !text-text-1">Watch the demo · fictional data</h2>
          <DemoVideo demo={demos.find((d) => d.slug === 'accounting-document-chaser')!} />
        </section>

        <section className="z-wrap pb-16 pt-8 lg:pb-24" aria-labelledby="demo-title">
          <h2 id="demo-title" className="sr-only">Run the demo</h2>
          <p className="z-cut-sm mb-8 border border-line bg-ink-1 px-4 py-3 text-sm leading-relaxed text-text-2">
            <span className="font-mono text-xs text-volt-text">FICTIONAL DATA</span> The firm, clients, documents and numbers are made up. Nothing on this page is sent to anyone.
          </p>
          <div className="z-cut bg-ink-1 p-6 lg:p-10">
            <DocumentChaser />
          </div>
        </section>

        <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="how-title">
          <SectionHead id="how-title" index="01" label="How it works" title={<>The model reads. Rules decide. A person approves.</>} />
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

        <DemoPilotCta demo={demos.find((d) => d.slug === 'accounting-document-chaser')} />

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
        <MoreDemos current="accounting-document-chaser" />
      </main>
      <Footer />
    </>
  );
}
