import type { Metadata } from 'next';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { siteConfig } from '@/lib/seo-config';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';

export const metadata: Metadata = generatePageMetadata({
  title: 'Terms of Service',
  description:
    'The terms for using zynra.studio, the free launch-readiness check and Zynra Studio\'s paid audits, MVP sprints, AI agent builds and AI search services.',
  path: '/terms',
});

const email = siteConfig.links.email;

const sections = [
  {
    title: 'Who we are',
    body: [
      `Zynra Studio ("Zynra", "we") is a founder-led product studio based in Lagos, Nigeria. These terms cover your use of zynra.studio, the free launch-readiness check and the services we sell. Contact us at ${email} with any questions.`,
    ],
  },
  {
    title: 'Using this site',
    body: [
      'You may browse the site, read our Insights and share links to them. Do not try to break, overload or scrape the site, get around its security, or use it for anything unlawful.',
      'Articles and guides are general information, not legal, financial, security or medical advice for your situation.',
    ],
  },
  {
    title: 'The free check',
    body: [
      'The check at /check is free. Only run it on sites you own or are allowed to test. It reads public pages and gives automated results that can be incomplete or wrong, so use them as a starting point, not a guarantee. Results you choose to share get a public link that anyone with it can open.',
    ],
  },
  {
    title: 'Paid services',
    body: [
      'Audits, MVP sprints, AI agent builds and AI search work are agreed in writing, in a proposal, quote or invoice. That document sets the scope, price, timeline and payment terms, and it takes priority over these terms where they differ.',
      'Prices on the site are guides. The price you pay is the one in your proposal or invoice. Work starts once the first payment set out there is received. Changes to the agreed scope may change the price or timeline, and we will confirm any change with you in writing first.',
      'Where a project handles personal data on your behalf, we act as your processor and will sign a data processing agreement. For US healthcare projects that involve protected health information, we will sign a business associate agreement (BAA) and only use providers that offer one.',
    ],
  },
  {
    title: 'Ownership',
    body: [
      'Once you have paid in full, you own the code, designs and content we make specifically for you. We keep ownership of our own tools, templates and know-how, and you get a permanent licence to use any of them included in your deliverables.',
      'Open-source libraries and third-party services stay under their own licences and terms, including any fees they charge.',
      'We may name you and describe the work in our portfolio unless you ask us not to, in writing, at any time.',
    ],
  },
  {
    title: 'Responsibility',
    body: [
      'We do the work with reasonable care and skill. Apart from that, the site, the check and our deliverables come without warranties, and we cannot promise particular rankings, traffic, AI-answer visibility, funding or revenue.',
      'Our total liability for any claim about a service is limited to the fees you paid for that service. We are not liable for indirect losses such as lost profits or data. Nothing in these terms limits liability that the law does not allow us to limit.',
    ],
  },
  {
    title: 'Privacy',
    body: ['How we handle personal data is explained in our privacy notice at zynra.studio/privacy.'],
  },
  {
    title: 'Changes and law',
    body: [
      'We may update these terms. The date below shows the latest version, and changes do not affect work already agreed in writing.',
      'These terms are governed by the laws of the Federal Republic of Nigeria. Before going to court, we will both try to settle any dispute by talking it through in good faith.',
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Terms"
          title="Terms of service"
          intro="The rules for using this site, the free check and our paid work. Written in plain words."
        />
        <section className="z-wrap py-16 lg:py-24">
          <ol>
            {sections.map((s, i) => (
              <li key={s.title} className="z-in grid gap-4 border-t border-line py-10 last:border-b lg:grid-cols-12">
                <span className="z-label lg:col-span-1">0{i + 1}</span>
                <h2 className="text-2xl font-medium tracking-[-0.03em] text-text-1 lg:col-span-4">{s.title}</h2>
                <div className="space-y-4 text-base leading-relaxed text-text-2 lg:col-span-7">
                  {s.body.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <p className="z-label mt-10">Last updated · 14 December 2026</p>
        </section>
      </main>
      <Footer />
    </>
  );
}
