import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { generateArticleSchema, generateBreadcrumbSchema, generateFAQPageSchema } from '@/lib/schema-generators';
import { projects } from '@/lib/projects-data';
import { siteConfig } from '@/lib/seo-config';
import CaseStudyClient from './case-study-client';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find(p => p.slug === slug);

  if (!project) {
    return generatePageMetadata({
      title: 'Project Not Found',
      description: 'The requested project case study could not be found.',
      path: `/projects/${slug}`,
      noIndex: true,
    });
  }

  const title = `${project.title}: ${project.category} case study`;
  const description = project.description;

  return generatePageMetadata({
    title,
    description,
    path: `/projects/${slug}`,
    image: project.image ? `${siteConfig.url}${project.image}` : undefined,
    keywords: [
      ...project.tags,
      project.category,
      'case study',
      'portfolio',
      'web development',
      'mobile app development',
    ],
  });
}

export async function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const project = projects.find(p => p.slug === slug);

  if (!project) {
    notFound();
  }

  // Generate schemas for this page
  const articleSchema = generateArticleSchema(
    project.title,
    project.description,
    `${siteConfig.url}/projects/${slug}`,
    project.image ? `${siteConfig.url}${project.image}` : undefined,
    project.published
      ? new Date(project.published).toISOString()
      : project.status === 'Live'
        ? new Date(project.date).toISOString()
        : undefined,
    project.caseStudy ? new Date(project.caseStudy.updated).toISOString() : undefined
  );
  const faqSchema = project.caseStudy ? generateFAQPageSchema(project.caseStudy.faqs) : null;

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Projects', url: `${siteConfig.url}/projects` },
    { name: project.title, url: `${siteConfig.url}/projects/${slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema),
          }}
        />
      )}
      <CaseStudyClient project={project} />
    </>
  );
}
