import type { Metadata } from 'next';
import { generateMetadata as generatePageMetadata } from '@/lib/metadata';
import { siteConfig } from '@/lib/seo-config';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import PageHero from '@/components/zynra/page-hero';

export const metadata: Metadata = generatePageMetadata({
  title: 'Privacy Notice',
  description:
    'How Zynra Studio collects and uses personal data from website visitors, audit requests, calls and business outreach, and how to opt out.',
  path: '/privacy',
});

const email = siteConfig.links.email;

const sections = [
  {
    title: 'Who we are',
    body: [
      `Zynra Studio is a product studio for early-stage AI founders. We are the controller for the personal data described here. Contact us at ${email} about anything in this notice.`,
    ],
  },
  {
    title: 'Data you give us',
    body: [
      'When you request an audit, book a call or email us, we keep what you send: your name, work email, company, product details and messages. We use it to reply, deliver the audit or call, and follow up about that request.',
      'Calls are booked through Cal.com, which processes your booking details under its own privacy policy.',
      'When you run the free check, we fetch public pages of the site you enter. If you ask for the full report, we keep your email, optional first name, the site and its results so we can send the report and one follow-up at most. After that we email you only if you reply. Reply "stop" and we will not email you again.',
      'To see how people find and use the check, we log anonymous events (check run, score band, report requested, share or badge copied) with the checked site and the campaign tags or referring site in the link you arrived from. We do not use cookies or an identifier for this.',
    ],
  },
  {
    title: 'Business outreach',
    body: [
      'We contact founders and leaders of early-stage technology companies and growing businesses who may benefit from our work. To do this, we collect business information that companies and founders have made public: company name and website, funding, accelerator and launch announcements, public company directories such as Y Combinator, launch sites such as Product Hunt and BetaList, Hacker News posts and job posts, job listings companies publish on their own careers pages or through job-board services such as Greenhouse, Lever, Ashby, Workable, BambooHR, Breezy HR and Personio, public SEC Form D filings, public business registers (Medicare provider data and the NPI registry in the US, the Care Quality Commission register and Companies House in the UK), and news coverage. We only use registry entries for businesses, never patient data. Where we have a contact, it is a work email address the company publishes on its own website, on its own domain, or a public professional profile.',
      'We also run automated checks on public company websites, such as page speed, metadata, robots.txt, which support or chat tools a site uses and its public contact and careers pages, to prepare a short, relevant audit or suggestions.',
      'Our lawful basis is legitimate interest: offering relevant services to businesses. We only contact company addresses, never personal or consumer ones, and we do not email sole traders or partnerships in the UK without consent. In Germany we do not send cold email.',
      'Every outreach email says where we found you and how to opt out. Reply "no" or email us and we will stop and add you to a suppression list so you are not contacted again. If you do not reply, we delete your outreach record within 6 months.',
    ],
  },
  {
    title: 'Who processes it',
    body: [
      'We store records in Notion, use Telegram for internal notifications, use Vercel to host this site, may use an email sending service such as Instantly to send outreach, and use AI models such as DeepSeek to summarise public company information and draft emails. We do not sell personal data.',
    ],
  },
  {
    title: 'Your rights',
    body: [
      `You can ask for a copy of your data, correct it, delete it, or object to our use of it at any time by emailing ${email}. If you are in the UK or EU, you can also complain to your data protection authority, such as the ICO in the UK.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-ink-0">
        <PageHero
          label="Privacy"
          title="Privacy notice"
          intro="What we collect, why, and how to make us stop. Written in plain words."
        />
        <section className="z-wrap py-16 lg:py-24">
          <ol>
            {sections.map((s, i) => (
              <li key={s.title} className="z-in grid gap-4 border-t border-line py-10 last:border-b lg:grid-cols-12">
                <span className="z-label lg:col-span-1">0{i + 1}</span>
                <h2 className="text-2xl font-medium tracking-[-0.03em] text-text-1 lg:col-span-4">{s.title}</h2>
                <div className="space-y-4 text-base leading-relaxed text-text-2 lg:col-span-7">
                  {s.body.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <p className="z-label mt-10">Last updated · 13 December 2026</p>
        </section>
      </main>
      <Footer />
    </>
  );
}
