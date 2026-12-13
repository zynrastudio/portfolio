export interface ProjectPalette {
  base: string;
  a: string;
  b: string;
}

export interface Project {
  title: string;
  slug: string;
  category: string;
  description: string;
  fullDescription: string;
  image?: string;
  year: string;
  status: 'Live' | 'Live · Ongoing' | 'In build';
  /** ISO date the case study was published, for projects without a completion date. */
  published?: string;
  stack: string;
  palette: ProjectPalette;
  videoUrl?: string;
  videoId?: string;
  tags: string[];
  impact: string;
  demoUrl: string;
  codeUrl: string;
  client: string;
  date: string;
  role: string;
  challenges: string[];
  solutions: string[];
  results: string[];
}

export const projects: Project[] = [
  {
    title: 'VoiceVenture AI',
    slug: 'voiceventure-ai',
    year: '2026',
    status: 'Live',
    stack: 'Next.js · React Native · OpenAI',
    palette: { base: '#0a1a3f', a: '#3b82f6', b: '#9fd2ff' },
    category: 'AI Agents & Automation',
    description: 'Reclaim 5–7 hours per staff member, every week. AI Co-Workers handle K-12 SPED documentation, HR workflows, and compliance—through simple conversation.',
    fullDescription: 'We built a comprehensive ecosystem for VoiceVenture AI, including a high-converting marketing website, a robust web application for administrative tasks, and a mobile app for on-the-go documentation. The platform utilizes advanced AI agents to automate tedious K-12 administrative workflows, ensuring compliance and efficiency.',
    image: '/image/portfolio/voiceventure.PNG',
    videoId: '1156069133',
    tags: ['Next.js', 'React Native', 'OpenAI', 'Tailwind CSS', 'Node.js', 'PostgreSQL'],
    impact: 'Reclaimed 5-7 hrs/week per staff',
    demoUrl: 'https://www.voiceventure.ai/',
    codeUrl: '#',
    client: 'VoiceVenture AI',
    date: 'January 2026',
    role: 'Full-Stack Agency Partner',
    challenges: [
      'Creating a seamless voice-to-text documentation engine for educators.',
      'Ensuring strict FERPA and HIPAA compliance for student data.',
      'Building a unified experience across web, mobile, and marketing platforms.'
    ],
    solutions: [
      'Developed specialized AI agents for different administrative roles.',
      'Implemented enterprise-grade encryption and role-based access control.',
      'Utilized a shared design system to maintain brand consistency across all platforms.'
    ],
    results: [
      'Successfully deployed across multiple school districts.',
      'Significant reduction in administrative burnout among staff.',
      'Built to meet FERPA and HIPAA requirements for student and staff data.'
    ]
  },
  {
    title: 'LOOMCINE',
    slug: 'loomcine',
    year: '2026',
    status: 'Live · Ongoing',
    stack: 'Next.js · Supabase · BullMQ',
    palette: { base: '#0e0b24', a: '#4f46e5', b: '#f5b971' },
    category: 'AI Video Production',
    description: 'The cinematic AI studio built for visual continuity. Characters, locations and visual direction stay consistent from the first frame to final export.',
    fullDescription: 'LOOMCINE is an AI video production workspace for cinematic clips, reusable assets, edited shots and full story-driven productions. We designed and engineered the product end to end: the marketing site, a web studio with Quick Mode, Asset Lab and Studio Mode, an API and queue-based generation workers, a credits ledger and an admin platform.',
    image: '/image/portfolio/loomcine.png',
    tags: ['Next.js', 'React', 'TypeScript', 'Supabase', 'BullMQ', 'Redis', 'Cloudflare R2', 'OpenAI', 'Tailwind CSS'],
    impact: 'Consistent characters across every shot',
    demoUrl: 'https://app.loomcine.com',
    codeUrl: '#',
    client: 'LOOMCINE',
    date: 'Ongoing',
    published: '2026-12-13',
    role: 'Product Design & Full-Stack Engineering',
    challenges: [
      'Keeping characters, locations and style consistent across shots, not just within one clip.',
      'Running long, expensive video and image generations reliably.',
      'Making a deep production tool feel simple on day one.'
    ],
    solutions: [
      'A continuity system of locked references and reusable assets that carries across shots and projects.',
      'An API plus queue-based workers with credit reservation, safe retries and feature flags.',
      'Four starting points (Quick Mode, Asset Lab, Studio Mode and Edit) in one workspace.'
    ],
    results: [
      'Live in beta at app.loomcine.com.',
      'Quick clip today, full Studio production tomorrow, in one workspace.',
      'Credits ledger with reserve, capture and release, so failed jobs are never charged.'
    ]
  },
  {
    title: 'Krabs AI',
    slug: 'krabs-ai',
    year: '2026',
    status: 'Live · Ongoing',
    stack: 'Next.js · Supabase · Three.js',
    palette: { base: '#071a2b', a: '#ff6b4a', b: '#7dd3fc' },
    category: 'AI Scouting & Freelance',
    description: 'Let Krabs look for the work. Freelancers tell Krabs what they do, what they want and what isn’t worth their time, and Krabs scouts opportunities made for them.',
    fullDescription: 'Krabs is an AI scout for freelancers, built in-house at Zynra Studio. We designed and engineered the invite-only intake, the freelancer app, an operator desk for running scouting, a profile normalization engine and opportunity ranking, plus Krabs, the 3D crab mascot who guides onboarding.',
    image: '/image/portfolio/krabs.png',
    tags: ['Next.js', 'React', 'TypeScript', 'Supabase', 'Three.js', 'Motion', 'Tailwind CSS'],
    impact: 'Invite-only beta live',
    demoUrl: 'https://krabs.zynra.studio',
    codeUrl: '#',
    client: 'Zynra Studio (in-house)',
    date: 'Ongoing',
    published: '2026-12-13',
    role: 'Product, Design & Engineering',
    challenges: [
      'Collecting a rich freelancer profile without it feeling like a form.',
      'Turning messy job posts into structured, comparable opportunities.',
      'Running early scouting by hand without losing control of quality.'
    ],
    solutions: [
      'A conversational, invite-only intake guided by the Krabs mascot, with CV upload and AI assist.',
      'A normalization engine and shared skills taxonomy that map profiles and opportunities, then rank matches.',
      'An operator desk to invite freelancers, review profiles and run scouting.'
    ],
    results: [
      'Live in invite-only beta at krabs.zynra.studio.',
      'Profiles, opportunities and rankings share one data contract.',
      'Subscription billing built in from day one.'
    ]
  },
  {
    title: 'Esplit',
    slug: 'esplit',
    year: '2025',
    status: 'Live',
    stack: 'Solidity · Polygon · Next.js',
    palette: { base: '#1a0b2e', a: '#8b5cf6', b: '#f472b6' },
    category: 'Web3 & Fintech',
    description: 'The Future of Decentralized Splits. Create transparent, secure splits for betting, crowdfunding, and community decisions. Powered by smart contracts.',
    fullDescription: 'Esplit is a revolutionary Web3 staking and splitting platform. We engineered the smart contracts and the frontend interface to allow users to create decentralized splits for various purposes. The platform ensures automatic execution and instant settlements, bringing transparency to community-driven financial decisions.',
    image: '/image/portfolio/esplit.PNG',
    tags: ['Solidity', 'Polygon', 'Ethers.js', 'Next.js', 'Web3.js', 'Tailwind CSS'],
    impact: 'Instant On-Chain Settlements',
    demoUrl: 'https://www.esplitting.io/',
    codeUrl: '#',
    client: 'eSplitting.io',
    date: 'November 2025',
    role: 'Web3 Development Lead',
    challenges: [
      'Designing gas-efficient smart contracts for complex splitting logic.',
      'Providing a user-friendly interface for non-crypto native users.',
      'Ensuring the security of staked assets through rigorous auditing.'
    ],
    solutions: [
      'Optimized Solidity contracts using latest EIP standards.',
      'Integrated social login and gasless transactions for easier onboarding.',
      'Conducted multiple rounds of internal and external security audits.'
    ],
    results: [
      'Attracted early stakers and liquidity within months of launch.',
      'Zero smart contract vulnerabilities reported.',
      'High user retention rate due to platform transparency.'
    ]
  },
  {
    title: 'Spacel',
    slug: 'spacel',
    year: '2025',
    status: 'Live',
    stack: 'React Native · Next.js · Stripe',
    palette: { base: '#2a1206', a: '#f97316', b: '#ffd1a8' },
    category: 'Marketplace & PropTech',
    description: 'The only workspace marketplace that guarantees success for both space seekers and Space Partners. Flexible hourly bookings without long-term commitments.',
    fullDescription: 'Based in Sydney, Australia, Spacel is a workspace marketplace that we helped bring to life by building their mobile app and website. The platform connects space seekers with flexible hourly bookings, removing the friction of long-term commitments and empowering space partners to monetize their unused square footage.',
    image: '/image/portfolio/spacel.PNG',
    tags: ['React Native', 'Next.js', 'Google Maps API', 'Stripe', 'PostgreSQL', 'Redis'],
    impact: 'Disrupted Sydney Workspace Market',
    demoUrl: 'https://www.spacel.app/',
    codeUrl: '#',
    client: 'Spacel App',
    date: 'September 2025',
    role: 'Lead Product Agency',
    challenges: [
      'Developing a complex booking and availability engine.',
      'Implementing real-time location-based search and filtering.',
      'Integrating a secure and flexible payment system for multi-party payouts.'
    ],
    solutions: [
      'Built a robust calendar-based booking system with sub-hour precision.',
      'Optimized Google Maps integration for performance on mobile devices.',
      'Leveraged Stripe Connect for seamless automated payouts to space partners.'
    ],
    results: [
      'Successfully launched in the Sydney market with rapid partner onboarding.',
      'High user satisfaction ratings for both seekers and partners.',
      'Scalable architecture ready for nationwide expansion.'
    ]
  },
];
