export interface Capability {
  title: string;
  summary: string;
  items: string[];
  isNew?: boolean;
}

export const capabilities: Capability[] = [
  {
    title: 'Product design & build',
    summary: 'From idea to a shipped MVP across web and mobile, designed and engineered by one team.',
    items: ['Product strategy', 'UI/UX design', 'Next.js & React Native', 'Design systems'],
  },
  {
    title: 'AI agents & automation',
    summary: 'Agents that do real work inside your product: voice, documents, workflows and integrations.',
    items: ['LLM workflows', 'Voice agents', 'RAG & knowledge bases', 'OpenAI, Anthropic, Supabase'],
    isNew: true,
  },
  {
    title: 'Product completion',
    summary: 'We pick up stalled builds and finish the hard features so you can launch.',
    items: ['Advanced features', 'Payments & auth', 'Performance', 'Launch readiness'],
  },
  {
    title: 'AI UX & conversion',
    summary: 'Make the AI part feel obvious. Onboarding, demos and landing pages that convert.',
    items: ['Onboarding', 'Interactive demos', 'Landing pages', 'Activation analytics'],
  },
  {
    title: 'GEO & AI search visibility',
    summary: 'Get cited when people ask ChatGPT, Perplexity and Google AI about your category.',
    items: ['Entity & schema setup', 'Answer-first content', 'llms.txt', 'AI citation tracking'],
    isNew: true,
  },
];

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
}

export const videoReview = {
  name: 'Rafael Richardson',
  role: 'CEO, VoiceVenture AI',
  projectSlug: 'voiceventure-ai',
  vimeoId: '1156069133',
  quote: 'It’s been a wonderful experience working with Zynra Studio.',
  uploadDate: '2026-01-15',
};

export const testimonials: Testimonial[] = [
  {
    name: 'Paul Lo',
    role: 'Founder, Spacel',
    quote:
      'Zynra Studio delivered an exceptional workspace marketplace platform. The booking system is seamless and the mobile app performs flawlessly.',
  },
  {
    name: 'Oliver Palme',
    role: 'Founder, Esplit',
    quote:
      'Zynra Studio built our Web3 splitting platform from the ground up. A secure, transparent platform that our community trusts.',
  },
  {
    name: 'James Milton',
    role: 'CEO, Project Sync',
    quote:
      'Their UI/UX design and development skills created a product our users love. The attention to detail is unmatched.',
  },
];

export const process = [
  { step: 'Call', detail: 'A 30-minute call to find where the product is stuck.' },
  { step: 'Scope', detail: 'A fixed scope, timeline and price within 48 hours.' },
  { step: 'Build', detail: 'Weekly demos on a live preview. You see progress every week.' },
  { step: 'Launch', detail: 'Ship, measure activation, and make it visible in AI search.' },
];
