'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import ZLogo from '@/components/zynra/z-logo';

const navItems = [
  { label: 'Work', href: '/projects' },
  { label: 'Services', href: '/services' },
  { label: 'Industries', href: '/industries' },
  { label: 'Demos', href: '/demos' },
  { label: 'Insights', href: '/insights' },
  { label: 'About', href: '/about' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink-0/80 backdrop-blur-xl">
      <nav className="z-wrap flex h-16 items-center justify-between" aria-label="Main">
        <Link href="/" className="flex items-center gap-2.5 text-[15px] font-medium tracking-[-0.02em] text-text-1">
          <ZLogo className="h-4 w-5" />
          Zynra
        </Link>

        <div className="hidden items-center gap-5 md:flex lg:gap-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? 'page' : isActive(item.href) ? 'true' : undefined}
              className={`z-label transition-colors hover:!text-text-1 ${isActive(item.href) ? '!text-text-1' : ''}`}
            >
              {item.label}
            </Link>
          ))}
          <span className="z-label hidden items-center gap-2 xl:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
            Taking new projects
          </span>
          <Link href="/contact" className="z-btn z-btn-primary z-cut-sm !h-9 !px-4">
            Book a call <span aria-hidden="true">/</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="z-label !text-text-1 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="h-[calc(100svh-57px)] overflow-y-auto border-t border-line bg-ink-0 md:hidden">
          <div className="z-wrap flex flex-col py-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === item.href ? 'page' : isActive(item.href) ? 'true' : undefined}
                className={`border-b border-line py-4 text-2xl font-medium tracking-[-0.02em] ${isActive(item.href) ? 'text-volt-text' : 'text-text-1'}`}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/contact" onClick={() => setOpen(false)} className="z-btn z-btn-primary z-cut-sm mt-6 justify-center">
              Book a call <span aria-hidden="true">/</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
