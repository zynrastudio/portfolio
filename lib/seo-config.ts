import { Metadata } from 'next';

export const siteConfig = {
  name: 'Zynra Studio',
  description: 'We help early AI founders launch, complete, and activate their products. Product completion, AI UX, and GEO visibility for generative search.',
  url: 'https://zynra.studio',
  ogImage: 'https://zynra.studio/opengraph-image',
  keywords: [
    'AI founders',
    'AI product launch',
    'product completion',
    'AI UX',
    'GEO',
    'generative engine optimization',
    'early-stage founders',
    'AI startup',
    'AI agents',
    'AI product studio',
    'AEO',
    'answer engine optimization',
  ],
  links: {
    twitter: 'https://x.com/zynrastudio',
    github: 'https://github.com/zynrastudio',
    linkedin: 'https://www.linkedin.com/company/zynra-studio/',
    tiktok: 'https://www.tiktok.com/@zynrastudio',
    youtube: 'https://www.youtube.com/@zynra_studio',
    instagram: 'https://www.instagram.com/bright_akolade/',
    threads: 'https://www.threads.com/@bright_akolade',
    email: 'contact@zynra.studio',
  },
  creator: 'Zynra Studio',
  authors: [
    {
      name: 'Zynra Studio',
      url: 'https://zynra.studio',
    },
  ],
};

/** Live third-party profiles (directories, registries). Add a URL only once the profile is public. */
export const directoryProfiles: string[] = [
  'https://clutch.co/profile/zynra-studio',
  'https://www.sortlist.com/agency/zynra-studio',
  'https://www.goodfirms.co/company/zynra-studio',
  'https://www.designrush.com/agency/profile/zynra-studio',
];

export const defaultMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: siteConfig.authors,
  creator: siteConfig.creator,
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.name,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    creator: '@zynrastudio',
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    ...(process.env.BING_SITE_VERIFICATION && { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } }),
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

// Structured Data for Organization
export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': `${siteConfig.url}/#organization`,
  name: siteConfig.name,
  url: siteConfig.url,
  logo: `${siteConfig.url}/logo-square.svg`,
  image: `${siteConfig.url}/opengraph-image`,
  description: siteConfig.description,
  email: siteConfig.links.email,
  sameAs: [siteConfig.links.linkedin, siteConfig.links.twitter, siteConfig.links.tiktok, siteConfig.links.youtube, siteConfig.links.instagram, siteConfig.links.threads, siteConfig.links.github, ...directoryProfiles],
  contactPoint: {
    '@type': 'ContactPoint',
    email: siteConfig.links.email,
    contactType: 'sales',
    availableLanguage: ['English'],
  },
  founder: {
    '@type': 'Person',
    name: 'Bright Akolade',
    jobTitle: 'Founder & Lead Engineer',
    sameAs: ['https://www.linkedin.com/in/brightakolade', 'https://x.com/bright_akolade', siteConfig.links.instagram, siteConfig.links.threads],
  },
  areaServed: ['US', 'GB', 'Europe'],
  foundingDate: '2025-03',
  knowsAbout: [
    'AI product development',
    'AI agents',
    'Product design',
    'Next.js',
    'React Native',
    'Product completion',
    'AI UX',
    'Generative Engine Optimization (GEO)',
    'Answer Engine Optimization (AEO)',
  ],
};
