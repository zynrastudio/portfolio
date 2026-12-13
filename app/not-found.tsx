import Link from 'next/link';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="min-h-[70vh] bg-ink-0">
        <PageHero label="404" title="This page doesn’t exist" intro="The link may be old or mistyped." />
        <div className="z-wrap flex gap-3 py-16">
          <Link href="/" className="z-btn z-btn-primary z-cut-sm">
            Go home <span aria-hidden="true">/</span>
          </Link>
          <Link href="/projects" className="z-btn z-btn-ghost">
            See the work
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
