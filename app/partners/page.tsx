import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import ZRule from '@/components/zynra/z-rule';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema, generateFAQPageSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { industries } from '@/lib/industries-data';

export const metadata: Metadata = generatePageMetadata({
  title: 'Referral partners',
  description:
    'Accountants, IT support firms, web agencies and consultants: introduce clients who need AI automation or an AI product built, and earn 10% of the first project.',
  path: '/partners',
});

const email = siteConfig.links.email;
const introHref = `mailto:${email}?subject=${encodeURIComponent('Partner introduction')}&body=${encodeURIComponent(
  'Client name and company:\r\nTheir email:\r\nWhat they need help with:\r\nYour name and firm:\r\n',
)}`;
const joinHref = `mailto:${email}?subject=${encodeURIComponent('Becoming a Zynra partner')}`;

const partnerTypes = [
  ['Accountants and bookkeepers', 'You see where clients lose hours to admin, chasing and re-keying data.'],
  ['IT support firms and MSPs', 'Clients ask you about AI tools you don’t build yourself.'],
  ['Web and marketing agencies', 'Clients want an AI feature, an app or automation beyond the website.'],
  ['Consultants and fractional COOs', 'You map the workflows; we build the assistant that runs them.'],
];

const steps = [
  ['Introduce', 'Email us the client’s name and what they need, or copy us into an email with them. One line is enough.'],
  ['We talk to them', 'We reply within one working day and book a short call. No pressure on your client, and we keep you posted.'],
  ['We do the work', 'Pilots, AI agents, MVPs or AI search work, agreed and priced in writing with the client. You stay their adviser.'],
  ['You get paid', 'You earn 10% of the first project, paid within 14 days of the client paying us.'],
];

const faqs = [
  {
    question: 'How much do partners earn?',
    answer:
      '10% of the client’s first project with us, paid within 14 days of the client paying. For example, a $3,000 AI agent project earns $300. There is no fee on later projects.',
  },
  {
    question: 'Do I need to sign anything?',
    answer: 'No contract to start. We confirm the fee by email when you make your first introduction, so both sides have it in writing.',
  },
  {
    question: 'What if the client doesn’t go ahead?',
    answer: 'Nothing is owed either way. The fee is only paid on projects the client pays for.',
  },
  {
    question: 'Will you contact my client without me?',
    answer: 'Only after you introduce us or the client asks to be contacted. We never add your clients to marketing lists.',
  },
  {
    question: 'Which clients are a good fit?',
    answer:
      'Businesses with repetitive front-office work, such as clinics, home care agencies, law and accounting firms, and founders who need an AI product finished and launched.',
  },
];

export default function PartnersPage() {
  const schemas = [
    generateFAQPageSchema(faqs),
    generateBreadcrumbSchema([
      { name: 'Home', url: siteConfig.url },
      { name: 'Partners', url: `${siteConfig.url}/partners` },
    ]),
  ];
  return (
    <>
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      ))}
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Partners"
          title="Refer a client, earn 10%"
          intro="If your clients ask about AI, automation or getting a product built, introduce them to us. We do the work, keep you in the loop and pay you 10% of the first project."
        >
          <a href={introHref} className="z-btn z-btn-primary z-cut-sm">
            Introduce a client <span aria-hidden="true">/</span>
          </a>
          <a href={joinHref} className="z-btn z-btn-ghost z-cut-sm">
            Become a partner
          </a>
        </PageHero>

        <div className="z-wrap pb-24">
          <section className="py-20">
            <ZRule className="mb-6" />
            <h2 className="z-label !text-text-1">Who partners with us</h2>
            <ul className="mt-8 grid gap-10 md:grid-cols-2">
              {partnerTypes.map(([title, body]) => (
                <li key={title}>
                  <h3 className="text-2xl font-medium tracking-[-0.03em] text-text-1">{title}</h3>
                  <p className="mt-3 leading-relaxed text-text-2">{body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-line py-20">
            <h2 className="z-label">How it works</h2>
            <ol className="mt-8 grid gap-10 md:grid-cols-4">
              {steps.map(([title, body], i) => (
                <li key={title} className="border-t border-line pt-4">
                  <span className="z-label">0{i + 1}</span>
                  <h3 className="mt-3 text-xl font-medium tracking-[-0.02em] text-text-1">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-text-2">{body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="grid gap-10 border-t border-line py-20 lg:grid-cols-12">
            <h2 className="z-label lg:col-span-3">What we build</h2>
            <div className="space-y-6 lg:col-span-8">
              <p className="leading-relaxed text-text-2">
                AI assistants for front-office work, with a person approving every action, starting with a fixed-price one-workflow pilot:
              </p>
              <ul className="grid gap-4 sm:grid-cols-2">
                {industries.map((i) => (
                  <li key={i.slug}>
                    <Link href={`/industries/${i.slug}`} className="text-lg font-medium text-text-1 hover:text-volt-text">
                      {i.name} →
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="leading-relaxed text-text-2">
                We also finish and launch AI products for founders. See all{' '}
                <Link href="/services" className="text-text-1 underline underline-offset-4 hover:text-volt-text">
                  services
                </Link>
                .
              </p>
            </div>
          </section>

          <section className="grid gap-10 border-t border-line py-14 lg:grid-cols-12" aria-labelledby="faq-title">
            <h2 id="faq-title" className="z-label lg:col-span-3">
              Questions
            </h2>
            <dl className="space-y-10 lg:col-span-8">
              {faqs.map((f) => (
                <div key={f.question}>
                  <dt className="text-xl font-medium tracking-[-0.02em] text-text-1">{f.question}</dt>
                  <dd className="mt-3 leading-relaxed text-text-2">{f.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
