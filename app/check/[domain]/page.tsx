import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import CheckResults from '@/components/zynra/check-results';
import CheckShare from '@/components/zynra/check-share';
import { generateMetadata as pageMetadata } from '@/lib/metadata';
import { getSharedResult, shareDomain, verdict } from '@/lib/check/share';
import { siteConfig } from '@/lib/seo-config';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

interface PageProps {
  params: Promise<{ domain: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const domain = shareDomain(decodeURIComponent((await params).domain));
  if (!domain) return pageMetadata({ title: 'Check not found', description: 'This check does not exist.', path: '/check', noIndex: true });
  const result = await getSharedResult(domain);
  const meta = pageMetadata({
    title: result ? `${domain} scores ${result.score}/100 for launch readiness` : `Launch-readiness check for ${domain}`,
    description: result
      ? `${domain} passed ${result.checks.filter((c) => c.passed).length} of ${result.checks.length} launch-readiness checks: speed, schema, llms.txt, AI-crawler access and more. Check your own site free.`
      : `Free launch-readiness check for ${domain} by Zynra Studio.`,
    path: `/check/${domain}`,
    image: `${siteConfig.url}/check/${domain}/opengraph-image`,
  });
  // Results pages are for sharing, not for search: keep them out of the index but let link value flow to /check.
  return { ...meta, robots: { index: false, follow: true } };
}

export default async function SharedCheckPage({ params }: PageProps) {
  const raw = decodeURIComponent((await params).domain);
  const domain = shareDomain(raw);
  if (!domain) notFound();
  if (domain !== raw) permanentRedirect(`/check/${domain}`);
  const result = await getSharedResult(domain);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-ink-0 pt-32">
        <section className="z-wrap pb-16">
          <p className="z-label">Launch-readiness check</p>
          <h1 className="z-display mt-6 break-words text-[clamp(40px,5.4vw,80px)] text-text-1">{domain}</h1>
          {result && <p className="z-label mt-6">Checked {formatDate(result.checkedAt)}</p>}
        </section>

        <section className="z-wrap pb-24 lg:pb-32">
          <div className="z-cut space-y-10 bg-ink-1 p-6 lg:p-10">
            {result ? (
              <>
                <CheckResults domain={domain} score={result.score} verdict={verdict(result.score)} checks={result.checks} />
                <div className="z-cut bg-ink-0 p-6 lg:p-8">
                  <CheckShare domain={domain} score={result.score} />
                </div>
              </>
            ) : (
              <p className="text-xl text-text-2">We couldn’t load {domain} just now. Try again in a few minutes, or run a fresh check below.</p>
            )}
            <div className="flex flex-wrap items-center gap-4 border-t border-line pt-8">
              <Link href="/check" className="z-btn z-btn-primary z-cut-sm">
                Check your own site <span aria-hidden="true">/</span>
              </Link>
              <p className="text-sm text-text-2">Free, about 15 seconds. Get a written report with fixes by email.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
