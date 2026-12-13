'use client';

import { useRef, ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SectionContainerProps {
  children: ReactNode;
  id?: string;
  className?: string;
  variant?: 'default' | 'dark' | 'darker' | 'gradient';
  animate?: boolean;
}

export default function SectionContainer({
  children,
  id,
  className = '',
  variant = 'default',
  animate = true,
}: SectionContainerProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (!animate || !sectionRef.current) return;

      gsap.from(sectionRef.current.children, {
        y: 30,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      });
    },
    { scope: sectionRef }
  );

  const variantClasses = {
    default: 'bg-ink-0',
    dark: 'bg-ink-0',
    darker: 'bg-ink-0',
    gradient: 'bg-ink-0',
  };

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`relative w-full py-20 lg:py-28 ${variantClasses[variant]} ${className}`}
    >
      <div className="z-wrap">
        {children}
      </div>
    </section>
  );
}

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  badge?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({
  title,
  subtitle,
  badge,
  align = 'center',
}: SectionHeadingProps) {
  const alignClasses = align === 'center' ? 'text-center items-center' : 'text-left items-start';

  return (
    <div className={`flex flex-col gap-4 mb-12 lg:mb-16 ${alignClasses}`}>
      {badge && <p className="z-label">{badge}</p>}
      <h2 className="z-h2 max-w-3xl text-text-1">
        {title}
      </h2>
      {subtitle && (
        <p className="max-w-2xl text-base leading-relaxed text-text-2 sm:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}
