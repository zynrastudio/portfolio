'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    console.error('Error:', error);

    if (!containerRef.current) return;

    gsap.from(containerRef.current.children, {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
    });
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-0 px-6">
      <div ref={containerRef} className="max-w-2xl mx-auto text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-6xl md:text-7xl font-extralight text-text-3">
            Oops!
          </h1>
          <h2 className="text-3xl md:text-4xl font-light tracking-tight text-text-1">
            Something Went Wrong
          </h2>
          <p className="text-lg font-light text-text-2 leading-relaxed">
            We encountered an unexpected error. Please try again.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={reset}
            className="px-8 py-4 rounded-full bg-text-1 text-ink-0 font-light tracking-tight hover:bg-volt hover:text-volt-ink transition-colors duration-300"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-8 py-4 rounded-full border border-line-strong text-text-1 font-light tracking-tight hover:bg-ink-2 transition-colors duration-300"
          >
            Back to Home
          </Link>
        </div>

        {error.digest && (
          <div className="pt-8">
            <p className="text-xs font-light text-text-3">
              Error ID: {error.digest}
            </p>
          </div>
        )}

        <div className="pt-12">
          <p className="text-xs font-light uppercase tracking-[0.3em] text-text-3">
            Zynra Studio
          </p>
        </div>
      </div>
    </div>
  );
}
