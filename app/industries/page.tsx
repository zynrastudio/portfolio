import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { industries, pilotOffer } from '@/lib/industries-data';
import { formatPrice } from '@/lib/services-data';

export const metadata: Metadata = generatePageMetadata({
  title: 'AI assistants for healthcare, legal and accounting teams',
  description:
    'Zynra builds AI assistants for the front-office work in home care, clinics, law firms and accounting firms: intake, scheduling, document chasing and reminders, with a person approving every action.',
  path: '/industries',
});

export default function IndustriesPage() {
  const breadcrumb = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Industries', url: `${siteConfig.url}/industries` },
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Industries"
          title="AI assistants for the front office"
          intro="We build assistants for the repetitive work behind every client or patient: intake, scheduling, chasing documents and reminders. Your team approves every action, and we start with one workflow."
        >
          <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
            Book a call <span aria-hidden="true">/</span>
          </Link>
        </PageHero>
        <section className="z-wrap py-16 lg:py-24">
          <ol>
            {industries.map((industry, i) => (
              <li key={industry.slug} className="border-t border-line last:border-b">
                <Link href={`/industries/${industry.slug}`} className="group grid gap-4 py-10 lg:grid-cols-12">
                  <span className="z-label lg:col-span-1">0{i + 1}</span>
                  <h2 className="text-2xl font-medium tracking-[-0.03em] text-text-1 group-hover:text-volt-text lg:col-span-4">{industry.name} →</h2>
                  <p className="leading-relaxed text-text-2 lg:col-span-7">{industry.summary}</p>
                </Link>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-2xl text-text-2">
            Every engagement starts with a {pilotOffer.title.toLowerCase()}: {formatPrice({ min: pilotOffer.price })}, {pilotOffer.timeline.toLowerCase()}.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
