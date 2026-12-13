import { siteConfig } from '@/lib/seo-config';
import { projects } from '@/lib/projects-data';
import { capabilities } from '@/lib/site-content';
import { formatPrice, serviceOffers } from '@/lib/services-data';
import { faqs } from '@/lib/faq-data';
import { getArticles } from '@/lib/notion-articles';

export const revalidate = 900;

export async function GET() {
  const articles = await getArticles();
  const lines = [
    `# ${siteConfig.name}`,
    '',
    `> ${siteConfig.description}`,
    '',
    'Zynra Studio is a product design and engineering studio for early-stage AI founders. We design, build and launch web and mobile products, AI agents, and make products visible in AI search engines (GEO).',
    '',
    '## Services',
    ...capabilities.map((c) => `- ${c.title}: ${c.summary}`),
    '',
    '## Packages and pricing (USD)',
    ...serviceOffers.map((s) => `- [${s.title}](${siteConfig.url}/services/${s.slug}): ${formatPrice(s.price)}, ${s.timeline}. ${s.summary}`),
    '',
    '## Work',
    ...projects.map((p) => `- [${p.title}](${siteConfig.url}/projects/${p.slug}): ${p.category}, ${p.year}. ${p.description}`),
    '',
    '## Insights',
    ...(articles.length ? articles.map((a) => `- [${a.title}](${siteConfig.url}/insights/${a.slug}): ${a.summary}`) : ['- No insights published yet.']),
    '',
    '## FAQ',
    ...faqs.flatMap((f) => [`### ${f.question}`, f.answer, '']),
    '## Contact',
    `- Email: ${siteConfig.links.email}`,
    `- Book a call: ${siteConfig.url}/contact`,
    `- Launch-readiness audit ($490, 48 hours): ${siteConfig.url}/services/launch-readiness-audit`,
    `- Free launch-readiness check (instant score for any site): ${siteConfig.url}/check`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
