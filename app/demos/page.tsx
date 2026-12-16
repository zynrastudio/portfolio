import type { Metadata } from 'next';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import { demos } from '@/lib/demos';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import { DemoCards, DemoPilotCta } from '@/components/zynra/demos/demo-chrome';

export const metadata: Metadata = generatePageMetadata({
  title: 'AI Agent Demos with Fictional Data',
  description:
    'Try working AI agent demos for service businesses. Each one runs on fictional data, shows every step in an audit log and waits for a person to approve before anything would be sent.',
  path: '/demos',
  keywords: ['AI agent demo', 'AI automation demo', 'accounting AI demo', 'human-in-the-loop AI'],
});

export default function DemosPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Demos', url: `${siteConfig.url}/demos` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Demos · fictional data"
          title="Try the agents before you talk to us."
          intro="Each demo runs a real model on fictional businesses and documents. You see what the AI read, what rules decided and what a person approves. Nothing is ever sent."
        />
        <section className="z-wrap py-16 lg:py-24" aria-labelledby="demos-title">
          <h2 id="demos-title" className="sr-only">Pick a demo</h2>
          <p className="z-label mb-8">{demos.length} demos · pick your industry</p>
          <DemoCards items={demos} headingLevel="h3" />
        </section>

        <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="same-title">
          <h2 id="same-title" className="z-label mb-8 !text-text-1">
            Every demo works the same way
          </h2>
          <ol className="grid gap-px border border-line bg-line md:grid-cols-3">
            {[
              ['The model reads', 'A real model reads the messy input, such as uploads, enquiries or voicemails, and pulls out what matters.'],
              ['Rules decide', 'Plain code checks the model’s work and makes the calls that must be right: conflicts, emergencies, missing documents.'],
              ['A person approves', 'Nothing goes out until someone at the business approves, edits or rejects the draft. Every step is in the log.'],
            ].map(([title, body], i) => (
              <li key={title} className="bg-ink-1 p-6">
                <span className="z-label">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-text-1">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-2">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <DemoPilotCta />
      </main>
      <Footer />
    </>
  );
}
