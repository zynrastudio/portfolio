import { formatMonthly, formatPrice, serviceOffers } from './services-data';
import { pilotOffer } from './industries-data';

export interface FAQItem {
  question: string;
  answer: string;
}

const offer = (slug: string) => {
  const o = serviceOffers.find((s) => s.slug === slug);
  if (!o) throw new Error(`Unknown service offer: ${slug}`);
  return o;
};
const audit = offer('launch-readiness-audit');
const sprint = offer('ai-mvp-sprint');
const agent = offer('ai-agent-development');
const geo = offer('ai-seo-geo');
const pilotPrice = formatPrice({ min: pilotOffer.price });

export const faqs: FAQItem[] = [
  {
    question: 'What does it cost?',
    answer: `Every engagement has a fixed price, agreed before work starts. A launch-readiness audit is ${formatPrice(audit.price)}. An AI MVP sprint is ${formatPrice(sprint.price)}, an AI agent is ${formatPrice(agent.price)} and an AI SEO and GEO foundation is ${formatPrice(geo.price)}. For businesses, a one-workflow pilot is ${pilotPrice}. Optional monthly plans: an agent care plan at ${formatMonthly(agent.monthly!)} and GEO at ${formatMonthly(geo.monthly!)}. Sprints start with a 50% deposit.`,
  },
  {
    question: 'How long does it take?',
    answer: `The audit takes ${audit.timeline}. An AI MVP sprint takes ${sprint.timeline.toLowerCase()}, an AI agent ${agent.timeline} and a GEO foundation ${geo.timeline.toLowerCase()}. A pilot takes ${pilotOffer.timeline.toLowerCase()}. After the first call you get a fixed scope, timeline and price within 48 hours.`,
  },
  {
    question: 'Do I own the code?',
    answer: 'Yes. Code, accounts and infrastructure are set up in your name. When the project is paid in full, all rights in the work we made for you are assigned to you. Any of our own reusable tools included in it come with a perpetual licence.',
  },
  {
    question: "I'm not technical. Can you still help?",
    answer: 'Yes. Whether you have an idea or a first version built with Lovable, Bolt or Cursor, we handle the design and engineering, explain decisions in plain language, and show progress in a weekly demo on a live preview you can click through.',
  },
  {
    question: 'Do you work with businesses, not just founders?',
    answer: 'Yes. For clinics, home care and hospice agencies, law firms and accounting firms we build AI assistants for front-office work: intake, scheduling, reminders and chasing documents. We start with one workflow, and a person approves every action.',
  },
  {
    question: 'What is GEO and why does it matter?',
    answer: 'GEO (generative engine optimization) is about being named where AI answers are generated: ChatGPT, Perplexity and Google AI. We set up entity structure, structured data, llms.txt and answer-first content so your product shows up when people ask about your category.',
  },
  {
    question: 'Where are you based, and how do time zones work?',
    answer: 'We are based in Osogbo, Nigeria (GMT+1) and work remotely with founders in the US, UK and Europe. Calls are booked in your time zone, and weekly demos run on a live preview you can review whenever suits you.',
  },
  {
    question: 'How do I get started?',
    answer: 'Book a 30-minute call. We will talk through where you are and whether we are a fit, and you get a straight answer either way. Not ready to talk? Run the free launch-readiness check at zynra.studio/check first.',
  },
];
