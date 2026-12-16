export interface ServiceOffer {
  slug: string;
  title: string;
  /** Short line for cards, meta descriptions and llms.txt. */
  summary: string;
  intro: string;
  forWho: string[];
  includes: string[];
  timeline: string;
  price: { min: number; max?: number; note: string };
  /** Optional monthly plan after the fixed-price work. */
  monthly?: { name: string; amount: number; note: string };
  projectSlug?: string;
  /** Show the live agent demos as related work. */
  showDemos?: boolean;
  faqs: { question: string; answer: string }[];
}

export const serviceOffers: ServiceOffer[] = [
  {
    slug: 'launch-readiness-audit',
    title: 'Launch-readiness audit',
    summary: 'A 48-hour review of your AI product before you push for users: security, reliability, UX, speed and AI search visibility, with a prioritised fix list.',
    intro:
      'You built it, maybe with Lovable, Bolt, Cursor or a freelancer, and it works in preview. Before you spend on launch, we review it the way users, investors and AI search engines will see it, and tell you exactly what to fix first.',
    forWho: [
      'Founders about to launch or start paid acquisition',
      'Products built with AI coding tools that need a senior second look',
      'Teams that want an outside view before fundraising',
    ],
    includes: [
      'Security and data-handling review of public surfaces, auth and API keys',
      'Reliability review of AI calls: errors, timeouts, costs and fallbacks',
      'Onboarding and activation walkthrough with friction points',
      'Speed, SEO and AI search visibility checks',
      'A prioritised fix list with effort estimates, and a 30-minute walkthrough call',
    ],
    timeline: '48 hours',
    price: { min: 490, note: 'Fixed price. Credited in full if you book a sprint within 30 days.' },
    faqs: [
      {
        question: 'How is this different from the free check?',
        answer:
          'The free check scores eight public signals on your homepage automatically. The audit is a person reviewing your actual product: sign-up, core flows, AI behaviour, security of what is exposed, and how it is described in search and AI answers.',
      },
      {
        question: 'Do you need access to our code?',
        answer:
          'No. The audit works from your live product and public surfaces. If you share read-only repository access, we also review architecture and code risks.',
      },
      {
        question: 'Will you test with real user data?',
        answer: 'No. We only make public-facing observations and use test accounts. We never access private data or use exposed keys.',
      },
    ],
  },
  {
    slug: 'ai-mvp-sprint',
    title: 'AI MVP sprint',
    summary: 'A fixed-price sprint to finish, fix and launch your AI product: the features, integrations and polish between a working demo and a product people pay for.',
    intro:
      'Most early AI products stall in the same place: the demo works, but auth, payments, edge cases, AI reliability and the launch details are unfinished. A sprint closes that gap with a fixed scope, a fixed price and weekly demos on a live preview.',
    forWho: [
      'Founders with a prototype or stalled build that needs to ship',
      'Teams that need design, engineering and AI built together',
      'Founders preparing for a launch date, demo day or first paying customers',
    ],
    includes: [
      'Scope agreed in writing before work starts',
      'Product design and engineering on Next.js, React Native and Supabase',
      'AI features with error handling, cost controls and fallbacks',
      'Payments, auth, analytics and launch checklist',
      'Weekly demos on a live preview; code and accounts in your name',
      '14-day bug warranty after launch',
    ],
    timeline: 'About 7 days',
    price: { min: 1500, max: 2500, note: 'Fixed price per sprint, agreed after a scoping call. 50% deposit to start.' },
    projectSlug: 'loomcine',
    faqs: [
      {
        question: 'What if the scope changes during the sprint?',
        answer: 'Small changes are absorbed. Bigger ones are written up with a price before any work starts, or moved to the next sprint.',
      },
      {
        question: 'Can you take over a codebase another team or an AI tool started?',
        answer: 'Yes. Most sprints start from an existing build. We review it first and tell you honestly what is worth keeping.',
      },
      {
        question: 'Who owns the code?',
        answer: 'You do, from day one. The repository, hosting, database and AI provider accounts are in your name.',
      },
    ],
  },
  {
    slug: 'ai-agent-development',
    title: 'AI agent development',
    summary: 'AI agents that do real work inside your product: voice, documents, workflows and integrations, built with evaluation, guardrails and cost control.',
    intro:
      'An agent that impresses in a demo and an agent your users rely on every day are different products. We design and build agents around one clear job, with the evaluation, guardrails and monitoring that keep them useful in production.',
    forWho: [
      'Products adding an AI co-worker, assistant or automation',
      'Teams turning manual, repetitive workflows into agent-driven ones',
      'Founders who need voice, document or multi-step agents in production',
    ],
    includes: [
      'Job definition, success criteria and an evaluation set',
      'LLM workflows, tool calling and retrieval over your data',
      'Voice and document agents with OpenAI, Anthropic and open models',
      'Guardrails, human review steps, cost limits and monitoring',
      'Integration with your product, database and existing tools',
    ],
    timeline: '2–3 weeks',
    price: { min: 3000, max: 5000, note: 'Fixed price per agent, agreed after a scoping call.' },
    monthly: { name: 'Care plan', amount: 300, note: 'Optional, after launch: monitoring, fixes and a monthly report. Model, voice and phone usage billed at cost.' },
    showDemos: true,
    faqs: [
      {
        question: 'Which models do you use?',
        answer: 'Whichever fits the job and budget: OpenAI, Anthropic, Google or open models. We design so the model can be swapped later.',
      },
      {
        question: 'How do you know the agent works?',
        answer: 'We agree an evaluation set of real examples up front and test every change against it, so quality is measured rather than guessed.',
      },
      {
        question: 'What happens to our users’ data?',
        answer: 'We follow your data requirements, use provider settings that exclude your data from training where available, and keep sensitive data out of prompts where possible.',
      },
    ],
  },
  {
    slug: 'ai-seo-geo',
    title: 'AI SEO and GEO',
    summary: 'Get your product understood and cited by ChatGPT, Perplexity, Claude and Google AI: crawler access, structured data, answer-first pages and citation tracking.',
    intro:
      'When founders and buyers ask AI assistants for a product in your category, the answers come from sites that are readable, consistent and specific. We set up the technical foundation and the pages that give AI search something to cite, then track whether it works.',
    forWho: [
      'AI startups that are invisible in ChatGPT and Perplexity answers',
      'Products with a waitlist-only or thin marketing site',
      'Teams launching soon who want search and AI visibility from day one',
    ],
    includes: [
      'AI crawler access, sitemap, Bing and Google indexing setup',
      'Structured data, llms.txt and consistent entity details across profiles',
      'Answer-first product, use-case and comparison pages',
      'A fixed prompt set to track where you are named and cited',
      'A 30-day follow-up report',
    ],
    timeline: 'About 1 week',
    price: { min: 750, max: 1500, note: 'Fixed price for the foundation.' },
    projectSlug: 'geo-krabs-ai-loomcine',
    monthly: { name: 'Monthly plan', amount: 750, note: 'Optional, after the foundation: prompt tracking on 4 AI engines, 2 fixes and 2 PR pitches a month. 3-month minimum.' },
    faqs: [
      {
        question: 'Can you guarantee we will appear in ChatGPT answers?',
        answer: 'No one can honestly guarantee that. We fix what stops AI search from reading and trusting your site, publish what it needs to cite you, and measure the result with a fixed prompt set.',
      },
      {
        question: 'Is this different from traditional SEO?',
        answer: 'It builds on it. AI search uses search indexes, so the fundamentals still matter. GEO adds crawler access for AI bots, answer-first content and consistent facts across the sources AI tools read.',
      },
      {
        question: 'Where should we start?',
        answer: 'Run the free launch-readiness check. It shows the technical gaps in about 15 seconds.',
      },
    ],
  },
];

export function formatMonthly({ amount }: Pick<NonNullable<ServiceOffer['monthly']>, 'amount'>) {
  return `${formatPrice({ min: amount })}/month`;
}

export function formatPrice({ min, max }: Pick<ServiceOffer['price'], 'min' | 'max'>) {
  const usd = (n: number) => `$${n.toLocaleString('en-US')}`;
  return max ? `${usd(min)}–${usd(max)}` : usd(min);
}
