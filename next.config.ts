import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
  },
  // Site configuration
  env: {
    SITE_URL: process.env.SITE_URL || 'https://zynra.studio',
  },
  // Enable strict mode for better error handling
  reactStrictMode: true,
  // Optimize production builds
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/projects/project-sync', destination: '/projects', permanent: true },
      { source: '/audit', destination: '/services/launch-readiness-audit', permanent: true },
      { source: '/checklist', destination: '/insights/ai-product-launch-readiness-checklist', permanent: true },
      { source: '/notes', destination: '/insights', permanent: true },
      { source: '/notes/:path*', destination: '/insights/:path*', permanent: true },
    ];
  },
  // Bundle optimization
  compiler: {
    // Remove console logs in production (except errors and warnings)
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },
  // Optimize bundle size - SWC minification is enabled by default in Next.js 13+
  // Experimental features for better performance
  experimental: {
    optimizePackageImports: [
      '@gsap/react',
      'gsap',
      'framer-motion',
      'lucide-react',
    ],
  },
};

export default nextConfig;
