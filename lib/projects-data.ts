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
  /** Results table; the first column labels each row. `title` defaults to "Before and after". */
  scorecard?: { title?: string; caption: string; columns: string[]; rows: string[][] };
  faqs: { question: string; answer: string }[];
}

export interface Project {
  /** 'service' marks work done for a service (e.g. GEO) rather than a product we built; it isn't counted as a live product. */
  kind?: 'product' | 'service';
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
    kind: 'service',
    title: 'GEO for Krabs and LOOMCINE',
    slug: 'geo-krabs-ai-loomcine',
    year: '2026',
    status: 'Live',
    published: '2026-12-16',
    stack: 'schema.org · llms.txt · Open Graph · Cloudflare',
    palette: { base: '#0b0f0a', a: '#d4ff3a', b: '#7dd3fc' },
    category: 'AI SEO & GEO',
    description: 'We ran our own launch-readiness check on two of our products. Krabs AI scored 55/100 and LOOMCINE 70/100. Forty-one minutes later both scored 100/100.',
    fullDescription: 'Krabs AI and LOOMCINE are products Zynra Studio builds. On 15 Dec 2026 we checked both with zynra.studio/check, the free tool we offer founders, fixed every failing check, and re-ran it. This is the same foundation work we do in the AI SEO and GEO service, shown on our own products with timestamps from the check’s event log.',
    image: '/image/portfolio/geo-check-krabs.webp',
    cover: '/image/portfolio/geo-check-krabs.webp',
    tags: ['GEO', 'AI SEO', 'Structured data', 'llms.txt', 'Open Graph', 'Sitemaps', 'robots.txt', 'Cloudflare', 'Next.js'],
    impact: 'Krabs 55 → 100, LOOMCINE 70 → 100',
    demoUrl: '#',
    codeUrl: '#',
    client: 'Zynra Studio (own products)',
    date: '15 Dec 2026',
    role: 'AI SEO and GEO foundation',
    challenges: [
      'Krabs had no structured data, social preview, llms.txt or sitemap.',
      'LOOMCINE’s robots.txt blocked AI search bots, even though the app’s own robots file allowed them.',
      'LOOMCINE had no llms.txt for AI assistants to read.',
    ],
    solutions: [
      'Krabs: schema.org JSON-LD, a 1200×630 social preview, a sitemap and an llms.txt.',
      'LOOMCINE: AI search bots allowed in Cloudflare, training crawlers still blocked.',
      'LOOMCINE: an llms.txt written only from existing product copy.',
    ],
    results: [
      'Krabs: 55/100 to 100/100 on /check, 15 Dec 2026.',
      'LOOMCINE: 70/100 to 100/100 on /check, 15 Dec 2026.',
      'AI answers, day 0 (16 Dec 2026, Google AI Mode, 10 fixed prompts each): Krabs named in 4, LOOMCINE in 0. Rerun weekly.',
    ],
    caseStudy: {
      summary: 'On 15 Dec 2026 Zynra Studio ran its free launch-readiness check on two of its own products. Krabs AI scored 55/100 at 07:14 UTC and LOOMCINE 70/100 at 07:14 UTC. We shipped the fixes and re-ran the check: both scored 100/100 by 07:55 UTC. The score covers the technical basics AI search needs to read and cite a site. It doesn’t measure citations, so on 16 Dec we also started tracking 20 fixed buyer prompts in Google AI Mode. On day 0 Krabs was named in 4 of 10 answers and LOOMCINE in none.',
      updated: '2026-12-16',
      context: [
        'When someone asks ChatGPT, Perplexity, Claude or Google AI for a tool, the answer can only draw on sites those systems are allowed to read and can understand. A product that blocks AI search bots, or gives them nothing structured to read, is left out before content quality even matters.',
        'We built zynra.studio/check to catch these gaps in about 15 seconds. It scores eight checks, weighted to 100: AI search access 20, speed 15, structured data 15, and meta description, social preview, llms.txt, sitemap and product depth 10 each. Before offering it to founders, we ran it on our own products. Neither passed.',
        'Both products are ours, so this isn’t a client result. The scores and times below come from the check’s own event log.',
      ],
      approach: [
        { title: 'Check before touching anything', body: 'We ran /check on both homepages and kept the result: which checks failed, and why. Krabs failed four checks worth 45 points. LOOMCINE failed two worth 30.' },
        { title: 'Fix the cause, not the symptom', body: 'LOOMCINE’s app already allowed every bot in its robots file. The block came from Cloudflare’s managed robots.txt, added in front of the app. Editing the app wouldn’t have changed anything; the fix was in Cloudflare.' },
        { title: 'Use only facts that already exist', body: 'The llms.txt files and structured data repeat what each product already says on its site: what it is, who builds it, its main pages. Nothing new is claimed, so AI answers built from them stay accurate.' },
        { title: 'Re-run and keep the record', body: 'After each fix shipped we re-ran the same check. The public result pages for both domains are live, and the before and after scores are in the event log with timestamps.' },
      ],
      features: [
        { title: 'Krabs: structured data', body: 'A JSON-LD graph with an Organization (Zynra Studio) and a SoftwareApplication (Krabs), so search and AI systems know what Krabs is and who publishes it.' },
        { title: 'Krabs: social preview', body: 'A 1200×630 Open Graph image with the Krabs mascot and headline, plus twitter:image, so shared links show a card instead of bare text.' },
        { title: 'Krabs: sitemap', body: 'A sitemap.xml listing the public pages, linked from robots.txt. Invite-only app pages stay out of it.' },
        { title: 'Krabs and LOOMCINE: llms.txt', body: 'A plain-text summary for AI assistants: what the product does, key facts and the main pages. For LOOMCINE that means its modes, models and credit pricing.' },
        { title: 'LOOMCINE: AI search access', body: 'Search and answer bots such as OAI-SearchBot and Claude-SearchBot can read the site again, while robots.txt keeps training crawlers such as GPTBot and ClaudeBot blocked.' },
        { title: 'Public proof', body: 'Anyone can re-run the check on either domain at zynra.studio/check and see the current result.' },
      ],
      scorecard: {
        caption: 'zynra.studio/check results, 15 Dec 2026 (UTC). Points per check in brackets.',
        columns: ['Check', 'Krabs before', 'Krabs after', 'LOOMCINE before', 'LOOMCINE after'],
        rows: [
          ['AI search access (20)', 'Pass', 'Pass', 'Fail', 'Pass'],
          ['Speed (15)', 'Pass', 'Pass', 'Pass', 'Pass'],
          ['Structured data (15)', 'Fail', 'Pass', 'Pass', 'Pass'],
          ['Meta description (10)', 'Pass', 'Pass', 'Pass', 'Pass'],
          ['Social preview (10)', 'Fail', 'Pass', 'Pass', 'Pass'],
          ['llms.txt (10)', 'Fail', 'Pass', 'Fail', 'Pass'],
          ['Sitemap (10)', 'Fail', 'Pass', 'Pass', 'Pass'],
          ['Product depth (10)', 'Pass', 'Pass', 'Pass', 'Pass'],
          ['Score', '55 at 07:14', '100 at 07:55', '70 at 07:14', '100 at 07:55'],
        ],
      },
      architecture: [
        { label: 'Krabs', value: 'Next.js App Router: JSON-LD in the home page, opengraph-image.tsx rendered with next/og, sitemap.ts and robots.ts, a static llms.txt' },
        { label: 'LOOMCINE', value: 'A static llms.txt in the Next.js web app; AI crawler rules set in Cloudflare, which serves the managed robots.txt' },
        { label: 'Check', value: 'zynra.studio/check: eight weighted checks against the live homepage, with each run logged with its score' },
        { label: 'Time', value: '41 minutes from the first check to both at 100/100' },
      ],
      decisions: [
        { title: 'Search yes, training no', body: 'LOOMCINE now lets AI search and answer bots read the site, while training crawlers such as GPTBot, ClaudeBot and Google-Extended stay blocked. Being cited doesn’t require giving content away for model training.' },
        { title: 'A score is not a citation', body: '100/100 means nothing technical stops AI search from reading these sites. Whether AI answers actually name the products is a separate measurement. On day 0 Google AI Mode named Krabs in 4 of 10 prompts, mostly from its Clutch profile, and LOOMCINE in none. That gap is the next piece of work.' },
        { title: 'Show our own work first', body: 'We fixed our own products before selling the service. Every number on this page can be checked on the live sites.' },
      ],
      gallery: [
        { src: '/image/portfolio/geo-check-loomcine.webp', alt: 'zynra.studio/check result for app.loomcine.com: 100/100 with all eight checks passing', caption: 'LOOMCINE re-checked on 15 Dec 2026: 100/100, up from 70.' },
        { src: '/image/portfolio/geo-krabs-social-preview.webp', alt: 'Krabs social preview image: the crab mascot with the headline “Let Krabs look for the work.”', caption: 'The Krabs social preview that now appears when the site is shared on X, LinkedIn or Slack.' },
        { src: '/image/portfolio/geo-loomcine-llms-txt.webp', alt: 'LOOMCINE llms.txt: a plain-text summary of its modes, models and credit pricing', caption: 'LOOMCINE’s llms.txt, written only from copy already on its site.' },
      ],
      faqs: [
        { question: 'What did Zynra Studio change on Krabs and LOOMCINE?', answer: 'On Krabs we added schema.org structured data, a social preview image, a sitemap and an llms.txt. On LOOMCINE we added an llms.txt and allowed AI search bots in Cloudflare, which had been blocking them in robots.txt.' },
        { question: 'How long did it take?', answer: '41 minutes, from the first check at 07:14 UTC to both sites scoring 100/100 at 07:55 UTC on 15 Dec 2026. A client foundation takes about a week because it also covers content, profiles and prompt tracking.' },
        { question: 'Do Krabs and LOOMCINE now show up in ChatGPT answers?', answer: 'Not yet for ChatGPT: it and Perplexity block automated checks, so we don’t claim results there. In Google AI Mode on 16 Dec 2026, Krabs was named in 4 of 10 fixed prompts, both brand questions and 2 of 8 category questions, citing its Clutch profile and zynra.studio. LOOMCINE was named in none. We rerun the same prompts every week and will update this page.' },
        { question: 'Are these client results?', answer: 'No. Krabs and LOOMCINE are products Zynra Studio builds. The work is the same foundation we deliver in the AI SEO and GEO service.' },
        { question: 'Can I check my own site?', answer: 'Yes. zynra.studio/check runs the same eight checks on any homepage in about 15 seconds, free.' },
      ],
    },
  },
  {
    kind: 'service',
    title: 'Client zero: the Zynra prospect engine',
    slug: 'client-zero-prospect-engine',
    year: '2026',
    status: 'Live · Ongoing',
    published: '2026-12-16',
    stack: 'Next.js · Vercel Cron · DeepSeek · Notion API · Telegram',
    palette: { base: '#0b0b0c', a: '#d4ff3f', b: '#a3a3a8' },
    category: 'AI Agent Development',
    image: '/image/portfolio/client-zero-pipeline.webp',
    cover: '/image/portfolio/client-zero-pipeline.webp',
    description: 'An AI agent we built for our own sales, and treat as our first agent client. In its first four days it saved 57 researched leads with drafted first emails. None has been sent: every email waits for a person to approve it.',
    fullDescription: 'Before building agents for clients, we built one for Zynra Studio. Every weekday it reads 14 public sources, checks each company’s own website, scores the fit with plain rules and drafts a first email. It sends nothing on its own. Every number on this page comes from the agent’s Notion records, a dry run on 16 Dec 2026 and the /check event log.',
    tags: ['AI agents', 'Human approval', 'Lead research', 'Notion API', 'Vercel Cron', 'DeepSeek', 'Next.js'],
    impact: '57 leads in 4 days, 0 sent without approval',
    demoUrl: '#',
    codeUrl: '#',
    client: 'Zynra Studio (client zero)',
    date: '13–16 Dec 2026',
    role: 'AI agent development',
    challenges: [
      'Finding companies at the moment they need help, such as a funding round, a new registration or open ops roles, rather than buying a list.',
      'Writing a first email that is specific to each company without inventing facts.',
      'Keeping a person in charge of every email, and of who gets contacted at all.',
    ],
    solutions: [
      'Two tracks a weekday: AI SEO and GEO leads from 6 sources, and agent leads from 8, including Medicare, NPI and Companies House registries.',
      'The model only reads the company’s own site and writes the draft. Plain rules decide the score, the region and the skips.',
      'Leads land in Notion as New. Only leads a person marks Approved can be sent, and sending stays off until our sending domains are warmed up.',
    ],
    results: [
      '57 leads saved 13–16 Dec 2026: 35 AI SEO and GEO, 22 agents.',
      '39 of 57 have a work email published on their own website.',
      '0 approved and 0 sent so far. Reply rates will be added once sending starts.',
    ],
    caseStudy: {
      summary: 'Zynra Studio’s prospect engine is an AI agent we built for our own sales and run as client zero. Every weekday it reads 14 public sources, checks each company’s website, scores the fit with plain rules and drafts a first email for a person to review. From 13 to 16 Dec 2026 it saved 57 leads, 39 of them with a published work email. None has been sent yet, because every email waits for approval and sending stays off until our sending domains are warmed up.',
      updated: '2026-12-16',
      context: [
        'Most of our agent work is front-office work: reading what comes in, deciding what it is, drafting the next message and letting a person approve it. Sales research is the same shape of problem, so we built that agent for ourselves first.',
        'The rules were the ones we give clients. The agent never sends anything by itself, never acts on LinkedIn, and only says what it can show. The model reads and writes; code makes the decisions that need to be predictable.',
        'This is our own system, not a client result. Every number below comes from its Notion records, a dry run on 16 Dec 2026 and the /check event log. The dry run used the live code without saving or sending anything.',
      ],
      approach: [
        { title: 'Start from a signal, not a list', body: 'Each lead starts from a public event: a funding announcement, a launch on Show HN or BetaList, a YC batch, open automation or operations roles, an SEC Form D filing, or a new entry in the Medicare, NPI, CQC or Companies House registers.' },
        { title: 'Read the company’s own site', body: 'The agent loads the company’s homepage and checks it. For AI SEO and GEO leads it looks for gaps such as no llms.txt or blocked AI crawlers. For agent leads it looks for support tools, manual forms and open ops roles.' },
        { title: 'Let rules decide, let the model write', body: 'The model confirms the site matches the company, judges the fit and drafts the email. Points for the source, the gaps, team size and signal age come from plain rules, and anything under the minimum score is dropped.' },
        { title: 'Wait for a person', body: 'Every lead is saved to Notion as New, with the evidence, the score and the draft. A short digest goes to Telegram. Only leads marked Approved move to the send step, which is switched off for now.' },
      ],
      features: [
        { title: '14 public sources', body: 'Funding news, Show HN, Product Hunt, BetaList, YC, hiring boards, SEC Form D, CMS, NPPES, CQC and Companies House. Sources whose terms forbid lead generation are not used.' },
        { title: 'Two tracks', body: 'AI SEO and GEO leads run at 06:00 UTC and agent leads at 06:20 UTC, Monday to Friday, each capped at 10 new leads a day. Healthcare registries are capped at 4 a day so other sources get room.' },
        { title: 'Evidence on every lead', body: 'Each Notion row keeps the signal and its link, the gaps or ops evidence found on the site, the score, the region and up to three agent ideas tied to that evidence.' },
        { title: 'Contact only where it’s allowed', body: 'Work emails are taken only from the company’s own site. UK sole traders and partnerships are skipped, and markets that need LinkedIn get no email lookup at all.' },
        { title: 'Honest drafts', body: 'Drafts are under 110 words, name the signal they came from, make no claims about time or money saved, and end with how we found the company and a one-word opt-out.' },
        { title: 'Approval gate', body: 'The send step only reads leads marked Approved, and only runs when sending is switched on. Today it is off.' },
      ],
      scorecard: {
        title: 'One run, step by step',
        caption: 'Dry run of both tracks on 16 Dec 2026: live sources and live code, nothing saved or sent. Each run stops at 10 leads.',
        columns: ['Step', 'AI SEO and GEO track', 'Agents track'],
        rows: [
          ['Candidates from sources', '217', '110'],
          ['Reviewed before the cap', '68', '100'],
          ['Outside the US, UK or EU', '29', '6'],
          ['No website, unreachable or a different company', '22', '6'],
          ['Already AI-native', '–', '20'],
          ['Not a fit, judged from the site', '3', '41'],
          ['Below the minimum score', '2', '13'],
          ['Over a daily cap', '2', '4'],
          ['Leads kept', '10', '10'],
          ['Leads kept with a published work email', '6', '6'],
        ],
      },
      architecture: [
        { label: 'Schedule', value: 'Vercel Cron on weekdays: AI SEO and GEO at 06:00 UTC, agents at 06:20 UTC, the send step Tuesday to Thursday at 08:00 UTC' },
        { label: 'Model', value: 'DeepSeek, asked for JSON only, for site checks, fit and drafts; scoring and skips are plain TypeScript' },
        { label: 'Records', value: 'A Notion database with one row per lead: signal, evidence, score, draft, status' },
        { label: 'Digest', value: 'A Telegram message after each run, listing new leads by score' },
        { label: 'Sending', value: 'Approved leads only, through a sending service, switched off until the sending domains are warmed up' },
      ],
      decisions: [
        { title: 'Nothing sends itself', body: 'From 13 to 16 Dec the agent saved 57 leads and none was approved, so none was sent. That is the design working: the agent does the research, a person decides. We’ll add approval and reply rates once sending starts.' },
        { title: 'Skipping is most of the work', body: 'In the agents dry run, 90 of 100 reviewed companies were dropped. 41 weren’t a fit on their own site and 20 already sell AI. Cutting weak leads before a person sees them is what makes reviewing 10 a day realistic.' },
        { title: 'Facts only from public sources', body: 'Drafts can only mention the signal and what the company’s own site says. Registry dates are written as a month and year, and nothing is called new unless it’s under three months old.' },
        { title: 'Our own tools count too', body: 'The free /check tool logs every run to an event table. Since that log started on 15 Dec, all 7 completed checks were on our own sites, so we don’t claim any outside usage yet.' },
      ],
      faqs: [
        { question: 'What is the Zynra prospect engine?', answer: 'An AI agent Zynra Studio built for its own sales. Every weekday it reads 14 public sources, checks each company’s website, scores the fit with plain rules and drafts a first email. Every lead is saved to Notion for a person to approve.' },
        { question: 'Does it send emails on its own?', answer: 'No. Only leads a person marks Approved can be sent, and sending is switched off until our sending domains are warmed up. As of 16 Dec 2026, 0 of 57 leads had been sent.' },
        { question: 'How many leads has it found?', answer: '57 from 13 to 16 Dec 2026: 35 for AI SEO and GEO and 22 for agents. 51 are in the US, 4 in the EU and 2 in the UK. 39 have a work email published on their own website.' },
        { question: 'Is this a client result?', answer: 'No. Zynra Studio is client zero. It is the same kind of agent we build for clients: it reads what comes in, decides with rules, drafts the next step and waits for a person.' },
        { question: 'Can you build something like this for my business?', answer: 'Yes. The same pattern works for lead response, intake and document chasing. We start with a one-workflow pilot at $1,500, about two weeks, with a person approving every message.' },
      ],
    },
  },
  {
    title: 'Ayatuallah Raji',
    slug: 'raji-ayatullah',
    year: '2026',
    status: 'Live',
    stack: 'HTML · CSS · Vanilla JS · Vercel · Spotify API',
    palette: { base: '#211c16', a: '#d97706', b: '#f2ece0' },
    category: 'Interactive Web & Brand Design',
    description: 'A hand-drawn interactive studio portfolio where six stateful doodles replace a conventional grid — complete with a Kappa-inspired portrait, Finder project explorer, and live Spotify playback.',
    fullDescription: 'We designed and engineered a tactile, zero-scroll portfolio for Ayatuallah Raji, Lead Designer at Zynra Studio. Reaching the final hand-drawn direction took ten visual explorations across 3D spatial canvases, warm desktop OS layouts, top-down developer desks, pegboards and studio whiteboards before dropping heavy 3D for a calm two-column sketchbook.',
    image: '/image/portfolio/raji-portfolio.webp',
    cover: '/image/portfolio/raji-portfolio.webp',
    tags: ['Interactive Design', 'Hand-Drawn SVG', 'Vanilla JS', 'Vercel Functions', 'Spotify OAuth', 'Web Audio API'],
    impact: 'From 10 raw concepts to one zero-scroll studio',
    demoUrl: 'https://raji-ayatullah-website.vercel.app',
    codeUrl: 'https://github.com/bremchevy/raji-ayatullah-website',
    client: 'Team portfolio. Ayatuallah Raji, Lead Designer at Zynra Studio.',
    date: 'December 2026',
    published: '2026-12-15',
    role: 'Art Direction, Interaction Design & Engineering',
    challenges: [
      'Communicating creativity and ingenuity without making recruiters hunt for basic credentials.',
      'Moving past literal 3D workspace metaphors that looked busy in practice.',
      'Making six playful desktop objects feel effortless and uncluttered on a small mobile screen.'
    ],
    solutions: [
      'Split desktop into a calm, minimalist left column and a zero-instruction right stage of six stateful hand-drawn doodles.',
      'Modeled every clicked overlay after its physical object: a Finder file window for projects, a live Spotify card for the vinyl, an LLM rubric challenge for AI Eval, and a phone card for contact.',
      'Collapsed all six mobile doodles into a bottom-right sticker stack that fans out vertically on tap, leaving the headline, bio and 4-item index clean.'
    ],
    results: [
      'Live at raji-ayatullah-website.vercel.app with zero-build static speed and serverless Spotify sync.',
      '100vh zero-scroll desktop studio where every object teaches its own interaction without helper labels.',
      'Custom hand-drawn 404 page and sunglasses-on portrait favicon carrying the craft into every edge case.'
    ],
    caseStudy: {
      summary: 'Zynra Studio designed and built an interactive portfolio for our Lead Designer, Ayatuallah Raji. Starting from a raw brief about minimalist tactile objects — a spinning vinyl for his music, a folder for his projects, a phone for contact — we explored ten visual directions across 3D canvases, developer workstations, pegboards and whiteboards before landing on a warm, hand-drawn two-column studio with live Spotify playback.',
      updated: '2026-12-15',
      context: [
        'Most developer portfolios follow the same template: a hero sentence, a stack of uniform cards, and a contact form. Ayatuallah wanted something immediately memorable — tactile objects visitors could play with and be surprised by — while staying completely scannable for recruiters.',
        'The hardest part of the build was not writing the code. It was throwing away impressive-looking 3D concepts until we found the exact visual language where playfulness and editorial calm reinforced each other.',
      ],
      approach: [
        { title: 'Start wide in 3D, then test literal workspaces', body: 'We began with a raw 3D spatial canvas on warm dotted paper, then tested a warm minimalist Desktop OS with an illustrated portrait and phone icon. Next we pushed physical metaphors further: a top-down developer desk, a SKÅDIS pegboard, a colored-marker whiteboard, and an AI judge workbench.' },
        { title: 'Diagnose what actually resonated', body: 'The literal desks and boards looked impressive in static shots but got noisy fast — every extra prop competed for attention. The warm OS draft resonated because it had open breathing room, clear silhouettes and restrained color accents.' },
        { title: 'Split the canvas and drop heavy 3D', body: 'We split desktop into two worlds: a light, scannable left column and living 2D objects on the right. After testing four art styles and palettes, we went all-in on hand-drawn ink doodles and unified handwritten type (Caveat paired with Shantell Sans) with zero instructional copy.' },
        { title: 'Make every click match the object', body: 'Instead of generic modal cards, clicking the folder opens a macOS Finder explorer fitting in one viewport, clicking the spinning vinyl opens a compact live Spotify card, clicking the rubric launches a mini LLM hallucination judge, and clicking the phone opens a compact contact card.' },
      ],
      features: [
        { title: 'Kappa-inspired Ayatuallah portrait', body: 'Cel-shaded hand-drawn SVG modeled on Ayatuallah\'s likeness with cursor-tracking eyes, natural blinking, sunglasses on by default, and a double-click Easter egg.' },
        { title: 'Six stateful hand-drawn doodles', body: 'Draggable on desktop with distinct passive, hover, drag and open states — zero "click or drag anything" helper text.' },
        { title: 'Finder file-explorer Projects', body: 'A single-viewport ~/Raji/Projects file picker paired with a live preview inspector for all five builds.' },
        { title: 'Live Spotify Now Playing', body: 'Serverless /api/spotify endpoint with refresh-token OAuth, 30-second polling, iTunes preview fallback and Web Audio synthesis.' },
        { title: 'Bottom-right mobile doodle stack', body: 'All six doodles stack like physical stickers in the bottom-right corner on mobile and fan out vertically on tap with no labels or card clutter.' },
        { title: 'Custom 404 and portrait favicon', body: 'A matching hand-drawn lost-folder 404 page and Ayatuallah\'s shades-on illustration as the browser tab favicon.' },
      ],
      architecture: [
        { label: 'Frontend', value: 'Zero-build static HTML, CSS and vanilla JavaScript with inline hand-drawn SVGs and Web Audio synthesis' },
        { label: 'Typography', value: 'Caveat display handwriting paired with Shantell Sans for unambiguous handwritten body copy' },
        { label: 'Spotify API', value: 'Vercel serverless /api/spotify and /api/spotify-callback using OAuth state cookies and constant-time state verification' },
        { label: 'Hosting', value: 'Deployed on Vercel with custom 404 routing and 30-second live playback polling' },
      ],
      decisions: [
        { title: 'Zero instructions on the right stage', body: 'Removing helper captions forced every doodle\'s hover wobble, peeking sheet, sound wave and spin to communicate affordance on its own.' },
        { title: 'Fit-content compact drawers', body: 'Removed Recently Played from Spotify and sized both the Spotify and Contact drawers to hug their cards tightly with no dead vertical space.' },
        { title: 'Stacked deck over a mobile grid', body: 'A 2×3 doodle grid crowded small screens. Stacking the six doodles in the bottom-right corner kept the headline, bio and 4-item index effortless to read.' },
      ],
      gallery: [
        { src: '/image/portfolio/raji-01-spatial-canvas.webp', alt: 'Stage 1 raw draft: 3D spatial canvas on warm dot-grid paper', caption: 'Stage 1 — First raw draft: big 3D objects floating on warm dotted paper.' },
        { src: '/image/portfolio/raji-02-warm-desktop-os.webp', alt: 'Stage 2 exploration: Warm Minimalist Desktop OS with illustrated avatar and phone icon', caption: 'Stage 2 — Warm Minimalist Desktop OS: adding an illustrated likeness and phone icon gave the first real spark.' },
        { src: '/image/portfolio/raji-03-dev-workstation.webp', alt: 'Stage 3a detour: Top-down developer workstation with laptop and stack keycaps', caption: 'Stage 3a — Detour: top-down developer workstation. Fun props, but too crowded.' },
        { src: '/image/portfolio/raji-04-whiteboard.webp', alt: 'Stage 3b detour: Studio whiteboard with colored marker doodles and magnet cards', caption: 'Stage 3b — Detour: porcelain whiteboard with marker doodles. Confirmed that open whitespace mattered more than literal props.' },
        { src: '/image/portfolio/raji-05-two-column-2d.webp', alt: 'Stage 4 breakthrough: Two-column flat 2D editorial layout on warm ivory', caption: 'Stage 4 — The breakthrough: splitting the screen into a calm editorial left column and living 2D objects on the right.' },
        { src: '/image/portfolio/raji-06-handdrawn-draft.webp', alt: 'Stage 5 refinement: Hand-drawn doodle sketchbook with handwritten headings', caption: 'Stage 5 — Bringing it home: hand-inked doodles, lighter left column, and handwritten typography.' },
        { src: '/image/portfolio/raji-07-projects-finder.webp', alt: 'Final Projects overlay styled as a macOS Finder file window', caption: 'Final Projects — Object-native Finder file explorer fitting preview and selector in a single viewport.' },
        { src: '/image/portfolio/raji-08-spotify-live.webp', alt: 'Final Now Spinning overlay showing a compact dark Spotify Now Playing card', caption: 'Final Now Spinning — Live Spotify Now Playing card in a compact drawer that hugs the card height.' },
        { src: '/image/portfolio/raji-09-mobile-stack.webp', alt: 'Final mobile home view with bottom-right stacked doodles and expanded vertical fan', caption: 'Final Mobile — Calm typography and 4-item index on the left; tapping the bottom-right sticker stack fans all 6 doodles vertically.' },
        { src: '/image/portfolio/raji-11-404.webp', alt: 'Custom hand-drawn 404 page with a lost folder doodle', caption: 'Final 404 — Even broken routes stay in character with a hand-drawn lost-folder doodle.' },
      ],
      faqs: [
        { question: 'Why did the design move away from 3D to hand-drawn 2D doodles?', answer: 'We tested several 3D canvases and literal developer workstations first. Heavy 3D started feeling like decoration and crowded the viewport, whereas hand-drawn 2D doodles on warm dotted paper felt immediately human, distinct and fast.' },
        { question: 'How does the live Spotify vinyl work?', answer: 'A Vercel serverless endpoint (/api/spotify) exchanges a server-side OAuth refresh token for Ayatuallah\'s currently playing track, polls every 30 seconds, and falls back to iTunes 30-second audio previews or a Web Audio lo-fi synth when Spotify has no preview URL.' },
        { question: 'How was the mobile experience simplified?', answer: 'Instead of shrinking six desktop doodles into a cramped grid, mobile stacks all six doodles in the bottom-right corner. Visitors can either use the 4-item index directly or tap the stack to fan all six pure doodles vertically.' },
        { question: 'What is the portfolio built with?', answer: 'Zero-build static HTML, CSS and vanilla JavaScript with inline hand-drawn SVGs, Caveat + Shantell Sans typography, and two lightweight Vercel serverless functions for Spotify OAuth and playback.' },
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
