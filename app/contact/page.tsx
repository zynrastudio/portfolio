import type { Metadata } from 'next';
import { generateMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema, generateContactPageSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import ContactSection from '@/components/ui/contact-section';

export const metadata: Metadata = generateMetadata({
  title: 'Book a Founder Strategy Call',
  description: "Book a Founder Strategy Call with Zynra Studio. We'll align on your situation and whether we're a fit. For early-stage AI founders.",
  path: '/contact',
  keywords: ['founder strategy call', 'AI founders', 'contact zynra studio', 'book a call', 'early-stage startup'],
});

export default function ContactPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Contact', url: `${siteConfig.url}/contact` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(generateContactPageSchema()) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Book a call"
          title="Let’s talk about your product"
          intro="A short video call to understand where you are and whether we’re a fit. No pitch."
        />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
