import { formatPrice, serviceOffers } from './services-data';
import { pilotOffer } from './industries-data';

const priceOf = (slug: string) => {
  const offer = serviceOffers.find((o) => o.slug === slug);
  if (!offer) throw new Error(`Unknown service offer: ${slug}`);
  return offer.price;
};
const fromPrice = (slug: string) => `From ${formatPrice({ min: priceOf(slug).min })}`;

export interface Capability {
  title: string;
  summary: string;
  items: string[];
  price: string;
  href: string;
  isNew?: boolean;
}

export const capabilities: Capability[] = [
  {
    title: 'Product design & build',
    summary: 'From idea to a shipped MVP across web and mobile, designed and engineered by one team.',
    items: ['Product strategy', 'UI/UX design', 'Next.js & React Native', 'Design systems'],
    price: fromPrice('ai-mvp-sprint'),
    href: '/services/ai-mvp-sprint',
  },
  {
    title: 'AI agents & automation',
    summary: 'Agents that do real work inside your product: voice, documents, workflows and integrations.',
    items: ['LLM workflows', 'Voice agents', 'RAG & knowledge bases', 'OpenAI, Anthropic, Supabase'],
    price: fromPrice('ai-agent-development'),
    href: '/services/ai-agent-development',
    isNew: true,
  },
  {
    title: 'Product completion',
    summary: 'We pick up stalled builds and finish the hard features so you can launch.',
    items: ['Advanced features', 'Payments & auth', 'Performance', 'Launch readiness'],
    price: `${formatPrice(priceOf('launch-readiness-audit'))} audit, then a sprint`,
    href: '/services/launch-readiness-audit',
  },
  {
    title: 'AI UX & conversion',
    summary: 'Make the AI part feel obvious. Onboarding, demos and landing pages that convert.',
    items: ['Onboarding', 'Interactive demos', 'Landing pages', 'Activation analytics'],
    price: 'Part of a sprint',
    href: '/services/ai-mvp-sprint',
  },
  {
    title: 'GEO & AI search visibility',
    summary: 'Get cited when people ask ChatGPT, Perplexity and Google AI about your category.',
    items: ['Entity & schema setup', 'Answer-first content', 'llms.txt', 'AI citation tracking'],
    price: fromPrice('ai-seo-geo'),
    href: '/services/ai-seo-geo',
    isNew: true,
  },
];

export interface BuyerPath {
  need: string;
  forWho: string;
  price: string;
  offer: { label: string; href: string };
  proof: { label: string; href: string };
}

export const buyerPaths: BuyerPath[] = [
  {
    need: 'Build my AI MVP',
    forWho: 'You have an idea or a working demo and need a launched product.',
    price: fromPrice('ai-mvp-sprint'),
    offer: { label: 'AI MVP sprint', href: '/services/ai-mvp-sprint' },
    proof: { label: 'LOOMCINE case study', href: '/projects/loomcine' },
  },
  {
    need: 'Finish or fix a stalled build',
    forWho: 'You built with Lovable, Bolt or Cursor and got stuck before launch.',
    price: `${formatPrice(priceOf('launch-readiness-audit'))} audit`,
    offer: { label: 'Launch-readiness audit', href: '/services/launch-readiness-audit' },
    proof: { label: 'The launch checklist', href: '/checklist' },
  },
  {
    need: 'Get found in ChatGPT and Google AI',
    forWho: 'You have launched, but AI assistants don’t name you yet.',
    price: fromPrice('ai-seo-geo'),
    offer: { label: 'AI SEO and GEO', href: '/services/ai-seo-geo' },
    proof: { label: 'Krabs: 55 to 100 on /check', href: '/check/krabs.zynra.studio' },
  },
  {
    need: 'Automate a workflow in my business',
    forWho: 'Clinics, care agencies, law and accounting firms with repetitive front-office work.',
    price: `${formatPrice({ min: pilotOffer.price })} pilot`,
    offer: { label: 'One-workflow pilot', href: '/industries' },
    proof: { label: 'VoiceVenture AI case study', href: '/projects/voiceventure-ai' },
  },
];

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
  projectSlug?: string;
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
    projectSlug: 'spacel',
    quote:
      'Zynra Studio delivered an exceptional workspace marketplace platform. The booking system is seamless and the mobile app performs flawlessly.',
  },
  {
    name: 'Oliver Palme',
    role: 'Founder, Esplit',
    projectSlug: 'esplit',
    quote:
      'Zynra Studio built our Web3 splitting platform from the ground up. A secure, transparent platform that our community trusts.',
  },
];

export const process = [
  { step: 'Call', detail: 'A 30-minute call to find where the product is stuck.' },
  { step: 'Scope', detail: 'A fixed scope, timeline and price within 48 hours.' },
  { step: 'Build', detail: 'Weekly demos on a live preview. You see progress every week.' },
  { step: 'Launch', detail: 'Ship, measure activation, and make it visible in AI search.' },
];
