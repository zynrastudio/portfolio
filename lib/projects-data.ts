export interface ProjectPalette {
  base: string;
  a: string;
  b: string;
}

export interface CaseStudy {
  /** Two or three sentences that answer "what did Zynra build and why it matters". */
  summary: string;
  /** ISO date of the last substantive update to the case study. */
  updated: string;
  context: string[];
  approach: { title: string; body: string }[];
  features: { title: string; body: string }[];
  architecture: { label: string; value: string }[];
  decisions: { title: string; body: string }[];
  gallery?: { src: string; alt: string; caption: string }[];
  faqs: { question: string; answer: string }[];
}

export interface Project {
  title: string;
  slug: string;
  category: string;
  description: string;
  fullDescription: string;
  image?: string;
  /** Homepage card image. Prefer an in-app screen; falls back to `image`. */
  cover?: string;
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
  caseStudy?: CaseStudy;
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
    ],
    caseStudy: {
      summary: 'Zynra Studio designs and engineers LOOMCINE, a cinematic AI video studio whose core promise is visual continuity: the same character, location and grade from shot one to final export. We built the marketing site, a web studio with Quick Mode, Asset Lab and Studio Mode, a NestJS API with queue-based generation workers, a workspace credits ledger and an admin platform. It is live in beta at app.loomcine.com.',
      updated: '2026-12-14',
      context: [
        'Text-to-video models can make one impressive clip. They struggle with the second and third shot: faces, wardrobe, props and lighting drift every time you prompt again, and references end up scattered across chats and folders.',
        'LOOMCINE wanted a studio for directors, brands and creators who need repeatable worlds, not one-off clips. Generation is also expensive, so the product had to show the cost before every run and never charge for a job that fails.',
      ],
      approach: [
        { title: 'Continuity as the product', body: 'We made reusable assets the centre of the system. Characters, locations, props and mood frames are generated once in Asset Lab, then tagged with @names in any prompt or storyboard panel.' },
        { title: 'Four ways in, one workspace', body: 'Not every user wants a full pipeline. Quick Mode handles fast clips, Asset Lab builds the library and Studio Mode runs a whole production, all sharing the same assets and credit pool. A winning quick clip can be promoted into Studio.' },
        { title: 'Approve before you spend', body: 'Studio runs Script → Assets → Storyboard → Production Canvas → Export. Storyboard frames are generated as images first, so composition and continuity are approved before video credits are spent.' },
        { title: 'Ship safely in beta', body: 'Beta features are switched on with shared feature flags. Disabled modes are blocked at the page, API route and worker, not just hidden, so nothing unfinished or expensive is reachable by accident.' },
      ],
      features: [
        { title: 'Quick Mode', body: 'Prompt-to-clip with Seedance 2.5, first and last frame control and @asset references.' },
        { title: 'Asset Lab', body: 'Multi-view character turnarounds, environment blueprints, hero props and mood frames with GPT Image 2, reusable across every mode.' },
        { title: 'Studio Mode', body: 'Script and beat breakdown, shot-first storyboard sheets, a continuity-aware Production Canvas and sequence export.' },
        { title: 'Upfront credit quotes', body: 'Every image and video run shows its exact credit cost first, drawn from one workspace credit pool.' },
        { title: 'Credits ledger and payments', body: 'Credits are reserved when a job starts, captured on success and released on failure. Top-ups run through Paystack.' },
        { title: 'Help Center and admin', body: 'Guides, support requests and feedback for users. An operator admin for accounts, billing, support and announcements.' },
      ],
      architecture: [
        { label: 'Web', value: 'Next.js and React with TypeScript, Tailwind CSS and a shadcn-based design system' },
        { label: 'API', value: 'NestJS service with Supabase Postgres and row-level security' },
        { label: 'Generation', value: 'Redis and BullMQ workers calling Seedance, GPT Image and Seedream' },
        { label: 'Media', value: 'Cloudflare R2 storage and an FFmpeg render pipeline for sequences and export' },
        { label: 'Monorepo', value: 'Separate web, API, worker and admin apps sharing config, db, AI, storage and render packages' },
      ],
      decisions: [
        { title: 'Versioned job payloads', body: 'Queue payloads are versioned, so workers can be deployed independently and retried safely without double-charging.' },
        { title: 'One flag source', body: 'Feature flags live in one shared package that the web app, API and workers all import, so a mode is either on everywhere or off everywhere.' },
        { title: 'Ledger, not balances', body: 'Credits move through reserve, capture and release entries instead of editing a balance, which keeps every charge auditable.' },
      ],
      gallery: [
        { src: '/image/portfolio/loomcine-studio.webp', alt: 'LOOMCINE Studio Mode page: Direct a whole story, not isolated clips', caption: 'Studio Mode: script to export in five connected stages.' },
        { src: '/image/portfolio/loomcine-asset-lab.webp', alt: 'LOOMCINE Asset Lab page showing a multi-view robot character sheet', caption: 'Asset Lab: build a character or world once and reuse it everywhere.' },
        { src: '/image/portfolio/loomcine-quick-mode.webp', alt: 'LOOMCINE Quick Mode page: Prompt to cinema in seconds', caption: 'Quick Mode: fast, reference-driven clips that can be promoted into Studio.' },
      ],
      faqs: [
        { question: 'What did Zynra Studio build for LOOMCINE?', answer: 'Product design and full-stack engineering across the whole product: the marketing site, the web studio (Quick Mode, Asset Lab and Studio Mode), the API and generation workers, the credits ledger with Paystack payments, the Help Center and the admin platform.' },
        { question: 'How does LOOMCINE keep characters consistent across shots?', answer: 'Characters, locations, props and grades are created once as reusable assets in Asset Lab and referenced by @name in prompts and storyboard panels. Studio Mode approves storyboard frames before generating video, so every shot is built from the same locked references.' },
        { question: 'What is LOOMCINE built with?', answer: 'Next.js and TypeScript on the front end, a NestJS API, Supabase Postgres, Redis and BullMQ workers, Cloudflare R2 storage and FFmpeg rendering. Video uses Seedance 2.5 and images use GPT Image 2.' },
        { question: 'Is LOOMCINE live?', answer: 'Yes. LOOMCINE is in public beta at app.loomcine.com, and Zynra Studio continues to build it.' },
      ],
    },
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
    cover: '/image/portfolio/krabs-app-profile.webp',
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
    ],
    caseStudy: {
      summary: 'Krabs is an AI scout for freelancers, built in-house by Zynra Studio since September 2026. Freelancers teach Krabs what they do and what is worth their time; Krabs pulls jobs from public boards, structures them, ranks matches and explains why each one was picked. An operator approves every batch before it is delivered. It is live in invite-only beta at krabs.zynra.studio.',
      updated: '2026-12-14',
      context: [
        'Freelancers lose hours scrolling job boards for the few posts that fit their skills, rates and the work they actually want. Generic alerts match on keywords and ignore what someone has said they never want to do.',
        'We built Krabs as our own product to prove the kind of system we build for clients: an AI workflow with clear data contracts, a human in the loop, usage limits and billing, shipped in small, tested phases.',
      ],
      approach: [
        { title: 'Start with a profile worth hunting for', body: 'The first release was a calm, invite-only intake. Freelancers describe their identity, expertise, the work they want, hard exclusions, economics, portfolio and scouting volume, in their own words, with draft save and CV upload.' },
        { title: 'Structure the opportunities', body: 'Job posts are parsed deterministically first, then mapped to a shared skills taxonomy, with the LLM used only inside a narrow boundary. Duplicates and relisted posts are tracked through a lifecycle.' },
        { title: 'Match, rank and explain', body: 'Matching checks eligibility, scores each dimension and applies a decision policy. Every pick carries a plain-language reason. Golden test sets keep the matching stable as rules change.' },
        { title: 'Keep a human in the loop', body: 'An operator desk reviews each ranking run before anything reaches a freelancer. Every support action is logged, and plan limits are enforced in the database.' },
      ],
      features: [
        { title: 'Invite-only intake', body: 'A nine-step conversational onboarding guided by Krabs, a live 3D crab mascot, with draft save and CV upload.' },
        { title: 'Source engine', body: 'Adapters for RemoteOK, Himalayas, Jobicy, Hacker News hiring threads and company job boards, plus operator paste-in.' },
        { title: 'Explained matches', body: 'The freelancer app shows each delivered opportunity with its match label, budget and why Krabs picked it.' },
        { title: 'Krabs AI assist', body: 'On any opportunity, Krabs can explain what the client wants, why you match, what you are missing, which portfolio project to use, and draft a short message.' },
        { title: 'Plans and usage', body: 'A one-time trial, then plans with monthly opportunity targets and limits, metered through an append-only usage ledger and subscription billing.' },
        { title: 'Operator desk', body: 'Invite freelancers, review profiles and ranking runs, manage sources, and see plans, revenue, AI cost per request and support history.' },
      ],
      architecture: [
        { label: 'App', value: 'Next.js and React with TypeScript, Tailwind CSS, Motion and Three.js for the mascot' },
        { label: 'Data', value: 'Supabase Postgres with row-level security; database functions for approvals, usage and support actions' },
        { label: 'AI', value: 'LLM calls for normalization and the assistant, each logged with model, tokens, time and cost' },
        { label: 'Matching', value: 'Profile normalization, opportunity intelligence, matching and ranking engines with golden test sets' },
      ],
      decisions: [
        { title: 'Deterministic first, AI second', body: 'Rules handle everything they can, and the LLM fills only the gaps. That keeps results explainable and AI costs predictable.' },
        { title: 'Limits live in the database', body: 'Each delivered opportunity consumes one unit through an idempotent ledger entry, so re-deliveries are free and plan maximums can never be exceeded.' },
        { title: 'Scores stay private', body: 'Freelancers see reasons, not raw scores or operator notes. Only operator-approved recommendations ever reach the feed.' },
      ],
      gallery: [
        { src: '/image/portfolio/krabs-landing.webp', alt: 'Krabs landing page: Let Krabs look for the work, with the 3D crab mascot', caption: 'The invite-only landing page, with Krabs the mascot.' },
        { src: '/image/portfolio/krabs-sign-in.webp', alt: 'Krabs sign-in page for invited freelancers', caption: 'Sign-in for invited freelancers.' },
        { src: '/image/portfolio/krabs-app-profile.webp', alt: 'Krabs freelancer Profile page for a fictional demo designer, with 8 of 8 sections ready', caption: 'The freelancer profile Krabs matches against, shown with a fictional demo account.' },
        { src: '/image/portfolio/krabs-app-portfolio.webp', alt: 'Krabs Portfolio page showing a sample clinic analytics dashboard project', caption: 'Portfolio proof Krabs cites when it explains a match.' },
        { src: '/image/portfolio/krabs-admin-ranking.webp', alt: 'Krabs operator match-and-rank review: 8 scored candidates, none above the quality bar', caption: 'Operator review: every candidate is scored, and nothing below the quality bar is sent.' },
      ],
      faqs: [
        { question: 'What is Krabs AI?', answer: 'Krabs is an AI scout for freelancers. It learns what a freelancer does, wants and refuses, scouts public job boards, ranks the opportunities that fit and explains each pick. It is built and run by Zynra Studio.' },
        { question: 'How does Krabs decide which opportunities to send?', answer: 'Each opportunity is structured against a shared skills taxonomy, checked for eligibility against the freelancer\'s exclusions and economics, scored on several dimensions and passed through a decision policy. An operator approves each batch before delivery.' },
        { question: 'What is Krabs built with?', answer: 'Next.js, TypeScript and Supabase Postgres, with Three.js for the 3D mascot and LLM calls for normalization and the in-app assistant.' },
        { question: 'Can I use Krabs?', answer: 'Krabs is in invite-only beta at krabs.zynra.studio. Freelancers join through an invitation email.' },
      ],
    },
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
