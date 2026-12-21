import Link from 'next/link';
import ZRule from '@/components/zynra/z-rule';
import ZLogo from '@/components/zynra/z-logo';
import { siteConfig } from '@/lib/seo-config';
import ThemeSwitcher from '@/components/zynra/theme-switcher';

const columns = [
  {
    title: 'Studio',
    links: [
      { label: 'Work', href: '/projects' },
      { label: 'Services', href: '/services' },
      { label: 'Industries', href: '/industries' },
      { label: 'Demos', href: '/demos' },
      { label: 'Insights', href: '/insights' },
      { label: 'About', href: '/about' },
      { label: 'Free check', href: '/check' },
    ],
  },
  {
    title: 'Social',
    links: [
      { label: 'LinkedIn', href: siteConfig.links.linkedin },
      { label: 'X', href: siteConfig.links.twitter },
      { label: 'GitHub', href: siteConfig.links.github },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: siteConfig.links.email, href: `mailto:${siteConfig.links.email}` },
      { label: 'Book a call', href: '/contact' },
      { label: 'Partners', href: '/partners' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink-0 pt-16">
      <div className="z-wrap">
        <ZRule className="mb-12" />
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="z-label">{col.title}</p>
              <ul className="mt-4 space-y-2 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith('/') ? (
                      <Link href={link.href} className="text-text-2 hover:text-text-1">
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} className="text-text-2 hover:text-text-1" {...(link.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="z-label">© {new Date().getFullYear()}</p>
            <p className="mt-4 text-sm text-text-2">Zynra Studio</p>
            <div className="mt-8">
              <ThemeSwitcher />
            </div>
          </div>
        </div>
        <div className="mt-16 flex items-end justify-between gap-6 pb-6" aria-hidden="true">
          <span className="z-in-wipe select-none text-[clamp(88px,19vw,300px)] font-medium leading-[0.8] tracking-[-0.06em] text-ink-2">ZYNRA</span>
          <ZLogo className="mb-[2%] w-[14vw] max-w-[180px] text-volt-text" />
        </div>
      </div>
    </footer>
  );
}
