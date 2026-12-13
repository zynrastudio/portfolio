import type { Metadata } from 'next';
import { generateMetadata } from '@/lib/metadata';
import { generateBreadcrumbSchema, generateItemListSchema } from '@/lib/schema-generators';
import { siteConfig } from '@/lib/seo-config';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import { projects } from '@/lib/projects-data';
import Link from 'next/link';
import WorkGrid from '@/components/zynra/work-grid';
import Slash from '@/components/zynra/slash';
import ZRule from '@/components/zynra/z-rule';

export const metadata: Metadata = generateMetadata({
  title: 'Our Projects',
  description: 'Explore Zynra Studio\'s portfolio of high-impact digital products. From enterprise AI systems to sleek mobile applications and high-performance web platforms.',
  path: '/projects',
  keywords: [
    'zynra studio projects',
    'portfolio',
    'case studies',
    'web development examples',
    'mobile app portfolio',
    'AI agent examples',
  ],
});

export default function ProjectsPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Projects', url: `${siteConfig.url}/projects` },
  ]);

  const itemListSchema = generateItemListSchema(
    'Zynra Studio Portfolio',
    'A curated selection of our most impactful work, demonstrating our commitment to engineering excellence and thoughtful design.',
    projects.map((project) => ({
      name: project.title,
      description: project.description,
      url: `${siteConfig.url}/projects/${project.slug}`,
      image: project.image,
    }))
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itemListSchema),
        }}
      />
      <Header />
      <main className="min-h-screen bg-ink-0 pt-32">
        <div className="z-wrap">
          <p className="z-label">Work</p>
          <h1 className="z-display mt-6 max-w-4xl text-[clamp(44px,6vw,88px)] text-text-1">
            Products we designed, built and shipped<Slash />
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-text-2">
            AI agents, marketplaces, fintech and SaaS. Open a project to see the build.
          </p>
          <ZRule className="mb-16 mt-16" />
          <WorkGrid projects={projects} />
          <div className="mt-32 flex flex-col items-start gap-8 border-t border-line py-20 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="z-h2 max-w-xl text-text-1">Have a product to ship?</h2>
            <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
              Book a call <span aria-hidden="true">/</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
