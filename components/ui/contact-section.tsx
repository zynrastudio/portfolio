import type { CSSProperties } from 'react';
import CalEmbedLazy from './cal-embed-lazy';

const expect = [
  { title: 'A short video call', detail: 'Pick any slot that suits your time zone.' },
  { title: 'Your product and goals', detail: 'Where you are, what’s blocking you, what “launched” looks like.' },
  { title: 'A straight answer', detail: 'Whether we’re a fit, and the next step either way. No pitch.' },
];

const contactMethods = [
  { label: 'Email', value: 'contact@zynra.studio', href: 'mailto:contact@zynra.studio' },
  { label: 'LinkedIn', value: 'Zynra Studio', href: 'https://linkedin.com/company/zynrastudio' },
  { label: 'X / Twitter', value: '@zynrastudio', href: 'https://twitter.com/zynrastudio' },
  { label: 'GitHub', value: '@zynrastudio', href: 'https://github.com/zynrastudio' },
];

export default function ContactSection() {
  return (
    <section id="contact" className="z-wrap py-24 lg:py-32" aria-label="Book a call">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="space-y-12 lg:col-span-4">
          <div>
            <p className="z-label">What to expect</p>
            <ol className="mt-6">
              {expect.map((e, i) => (
                <li key={e.title} style={{ '--i': i } as CSSProperties} className="z-in border-t border-line py-5 last:border-b">
                  <h2 className="flex gap-4 text-lg font-medium tracking-[-0.02em] text-text-1">
                    <span className="z-label pt-1.5">0{i + 1}</span>
                    {e.title}
                  </h2>
                  <p className="mt-1 pl-10 text-sm leading-relaxed text-text-2">{e.detail}</p>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <p className="z-label">Prefer to write?</p>
            <ul className="mt-6">
              {contactMethods.map((m) => (
                <li key={m.label} className="border-t border-line last:border-b">
                  <a
                    href={m.href}
                    target={m.href.startsWith('http') ? '_blank' : undefined}
                    rel={m.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="group flex items-baseline justify-between gap-4 py-4"
                  >
                    <span className="z-label">{m.label}</span>
                    <span className="text-text-1 group-hover:text-volt-text">
                      {m.value} <span aria-hidden="true">↗</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="z-label mt-6 flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
              </span>
              Replies within 24 hours
            </p>
          </div>
        </div>

        <div className="z-in z-cut min-h-[640px] bg-ink-1 p-2 lg:col-span-8 lg:p-4">
          <CalEmbedLazy namespace="30min" calLink="zynra.studio/30min" config={{ layout: 'month_view', theme: 'dark' }} />
        </div>
      </div>
    </section>
  );
}
