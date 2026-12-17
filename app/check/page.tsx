import Link from 'next/link';
import type { Metadata } from 'next';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema, generateFAQPageSchema } from '@/lib/schema-generators';
import { getArticle } from '@/lib/notion-articles';
import { siteConfig } from '@/lib/seo-config';
import { jsonLd } from '@/lib/utils';
import { CHECKS } from '@/lib/check/checks';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';
import SectionHead from '@/components/zynra/section-head';
import CheckTool from '@/components/zynra/check-tool';

export const metadata: Metadata = generatePageMetadata({
  title: 'Free Launch-Readiness Check for AI Products',
  description:
    'Paste your URL and get a free launch-readiness score in seconds: speed, metadata, structured data, llms.txt, AI-crawler access and sitemap. Built by Zynra Studio for AI founders.',
  path: '/check',
  image: `${siteConfig.url}/check/opengraph-image`,
  keywords: ['launch readiness check', 'AI SEO checker', 'llms.txt checker', 'GEO audit', 'AI crawler check', 'free website audit'],
});

export const revalidate = 900;

const GUIDE_SLUG = 'ai-product-launch-readiness-checklist';

const faqs = [
  {
    question: 'What does the launch-readiness check test?',
    answer:
      'Eight things that decide whether people, Google and AI assistants can find and understand your product: AI-crawler access in robots.txt, homepage speed, schema.org structured data, meta description, social preview image, llms.txt, sitemap, and whether the site explains the product beyond a waitlist.',
  },
  {
    question: 'How is the score calculated?',
    answer:
      'Each check is weighted by impact and the weights add up to 100. AI-crawler access is worth 20 points, speed and structured data 15 each, and the other five checks 10 each. A passed check earns its full weight.',
  },
  {
    question: 'How do I know if ChatGPT and Perplexity can read my site?',
    answer:
      'Their search and answer bots (OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot and Claude-User) follow your robots.txt. If it disallows them, or disallows everything, those assistants cannot read or cite your pages. The check reads your robots.txt and flags any block. Blocking training bots such as GPTBot is a separate choice and does not count against you.',
  },
  {
    question: 'What is llms.txt and do I need one?',
    answer:
      'llms.txt is a plain-text file at the root of your site that summarises what your product is and links to your key pages, so AI tools can describe you accurately. It takes about ten minutes to write and is a cheap signal of an AI-ready site.',
  },
  {
    question: 'How long does it take?',
    answer: 'About 15 seconds. The check fetches your homepage, robots.txt, sitemap.xml and llms.txt, then scores the results.',
  },
  {
    question: 'Is the check free? What happens to my data?',
    answer:
      'The score and all eight results are free, with no sign-up. We only fetch public pages of the site you enter. The full written report with step-by-step fixes is sent by email, so it asks for your address: one email with your report and fixes, one follow-up at most, then nothing unless you reply. No newsletter, no sales call.',
  },
  {
    question: 'Does it work with Lovable, Bolt, Webflow or Framer sites?',
    answer:
      'Yes. The check reads your public site the way a crawler does, so it works with any stack. The full report tailors fixes to the builder when the page makes it obvious.',
  },
];

export default async function CheckPage() {
  const guide = await getArticle(GUIDE_SLUG);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Free check', url: `${siteConfig.url}/check` },
  ]);
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Zynra Launch-Readiness Check',
    url: `${siteConfig.url}/check`,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    creator: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
    description: 'Free check of an AI product website for launch readiness and AI search visibility.',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(generateFAQPageSchema(faqs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(appSchema) }} />
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Free tool"
          title="Is your AI product launch-ready?"
          intro="Paste your URL. In about 15 seconds you’ll see how your site scores on the basics that decide whether people, Google and AI assistants can find and understand it."
        />

        <section className="z-wrap py-16 lg:py-24" aria-labelledby="check-title">
          <h2 id="check-title" className="sr-only">Run the check</h2>
          <div className="z-cut bg-ink-1 p-6 lg:p-10">
            <CheckTool />
          </div>
        </section>

        <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="what-title">
          <SectionHead id="what-title" index="01" label="What we check" title={<>Eight checks, weighted by impact.</>} />
          <ol>
            {CHECKS.map((c, i) => (
              <li key={c.gap} className="z-in grid gap-4 border-t border-line py-6 last:border-b lg:grid-cols-12 lg:items-baseline">
                <span className="z-label lg:col-span-1">0{i + 1}</span>
                <h3 className="text-[clamp(20px,2vw,28px)] font-medium tracking-[-0.03em] text-text-1 lg:col-span-4">{c.label}</h3>
                <p className="text-base leading-relaxed text-text-2 lg:col-span-6">{c.fail}</p>
                <span className="font-mono text-xs text-text-3 lg:col-span-1 lg:text-right">{c.weight} pts</span>
              </li>
            ))}
          </ol>
          {guide && (
            <p className="mt-10 max-w-2xl leading-relaxed text-text-2">
              How to fix each one:{' '}
              <a href={`/insights/${guide.slug}`} className="text-text-1 underline hover:text-volt-text">{guide.title}</a>.
            </p>
          )}
          <p className="mt-6 max-w-2xl leading-relaxed text-text-2">
            Want a human look at onboarding, product clarity and AI-search visibility too?{' '}
            <Link href="/services/launch-readiness-audit" className="text-text-1 underline hover:text-volt-text">Get the $490 launch-readiness audit</Link> or{' '}
            <a href="/contact" className="text-text-1 underline hover:text-volt-text">book a call</a>.
          </p>
        </section>

        <section className="z-wrap pb-24 lg:pb-32" aria-labelledby="faq-title">
          <SectionHead id="faq-title" index="02" label="FAQ" title={<>About the check.</>} />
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
      </main>
      <Footer />
    </>
  );
}
