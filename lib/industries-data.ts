export interface Industry {
  slug: string;
  name: string;
  /** Page title and H1. */
  title: string;
  /** Short line for cards, meta descriptions and llms.txt. */
  summary: string;
  intro: string;
  forWho: string[];
  workflows: { title: string; body: string }[];
  /** What stays with people, stated plainly. */
  staysHuman: string;
  privacy: string;
  faqs: { question: string; answer: string }[];
}

export const pilotOffer = {
  title: 'One-workflow pilot',
  price: 1500,
  timeline: 'About 2 weeks',
  summary:
    'We map one workflow with your team, build one assistant for it with a person approving each action, and run it on real work. If it earns its keep, we extend it under AI agent development.',
  steps: [
    'A 30-minute call to pick the workflow that costs your team the most time',
    'A short review of how the work is done today, with the people who do it',
    'One assistant built for that workflow, connected to the tools you already use',
    'A person approves every message, booking or record change before it happens',
    'Two weeks on real work, then a summary of what it handled and what to change',
  ],
};

export const industries: Industry[] = [
  {
    slug: 'home-care',
    name: 'Home care and hospice',
    title: 'AI assistants for home care and hospice agencies',
    summary:
      'Referral intake, insurance checks, visit scheduling and reminders for home health, home care and hospice agencies, with a person approving every action and a BAA in place.',
    intro:
      'Referrals arrive by fax, email and phone, each one needs details checked before admission, and the schedule changes daily. We build assistants that take the paperwork off your intake and scheduling staff, so they spend their time on patients and families.',
    forWho: [
      'Home health, home care and hospice agencies with an intake or scheduling team',
      'New agencies setting up intake and billing after Medicare certification or licensing',
      'Growing agencies where referrals and calls outpace the front office',
    ],
    workflows: [
      {
        title: 'Referral intake',
        body: 'Reads faxed or emailed referral packets, pulls patient, order and payer details into your intake sheet or EMR draft, and flags anything missing for a coordinator to check.',
      },
      {
        title: 'Eligibility and authorisation checks',
        body: 'Prepares the insurance verification for each new referral and drafts a summary for billing staff to confirm before the first visit is booked.',
      },
      {
        title: 'Missed calls and after-hours enquiries',
        body: 'Captures who called and why, drafts a reply or callback note, and queues it for staff each morning, so new families are not lost overnight.',
      },
      {
        title: 'Visit reminders and schedule changes',
        body: 'Drafts reminders and reschedule messages from your schedule, and routes caregiver call-outs to the scheduler with suggested cover.',
      },
    ],
    staysHuman:
      'Clinical decisions, admissions, care plans and anything said to a patient about their care stay with your clinicians. The assistant prepares and drafts; your staff decide and send.',
    privacy:
      'We sign a HIPAA business associate agreement (BAA) before any patient data moves, and use only AI providers that sign one too. Data stays in systems you control, every action is logged, and the assistant can be switched off at any time.',
    faqs: [
      {
        question: 'Will this work with our EMR?',
        answer:
          'Usually, yes. Where the EMR has an integration or API we connect to it; where it does not, the assistant prepares a draft your staff paste in, which still removes most of the typing.',
      },
      {
        question: 'Do you sign a BAA?',
        answer: 'Yes, before any patient data is involved, and we only use AI model providers that offer a BAA for the services we use.',
      },
      {
        question: 'Does the assistant talk to patients on its own?',
        answer: 'Not in the pilot. It drafts messages and callback notes for your staff to approve. Any later automation is agreed with you step by step.',
      },
    ],
  },
  {
    slug: 'clinics',
    name: 'Clinics and practices',
    title: 'AI front-desk assistants for clinics and practices',
    summary:
      'Scheduling, reminders, intake forms, insurance checks and billing follow-up for medical, dental, therapy and specialist practices, with staff approval on every action.',
    intro:
      'Your front desk answers the phone, books and moves appointments, chases forms and checks insurance, often all at once. We build assistants that handle the repetitive part of that work so patients get answers faster and your team can focus on the people in the room.',
    forWho: [
      'Medical, dental, physical therapy, optometry and specialist practices',
      'Practices that just opened or added a location',
      'Practices where calls, forms and billing follow-up keep the front desk behind',
    ],
    workflows: [
      {
        title: 'Booking and rescheduling requests',
        body: 'Reads booking requests from web forms, email and voicemail transcripts, suggests open slots from your calendar and drafts the reply for staff to confirm.',
      },
      {
        title: 'New-patient intake',
        body: 'Sends intake forms ahead of the visit, checks they are complete and prepares the details for your practice system, flagging gaps for the front desk.',
      },
      {
        title: 'Insurance verification',
        body: 'Prepares eligibility checks before appointments and summarises coverage notes for staff to confirm, so surprises surface before the patient arrives.',
      },
      {
        title: 'Reminders and billing follow-up',
        body: 'Drafts appointment reminders, no-show follow-ups and polite balance reminders from your schedule and billing system, queued for staff approval.',
      },
    ],
    staysHuman:
      'Diagnosis, treatment, triage and medical advice stay with your clinicians. The assistant only handles front-office work and never tells a patient anything about their health.',
    privacy:
      'We sign a HIPAA business associate agreement (BAA) for US practices before any patient data moves, and use only AI providers that offer one. For UK practices we work under a data processing agreement under UK GDPR.',
    faqs: [
      {
        question: 'Can it answer the phone?',
        answer:
          'A phone assistant is possible later. We usually start with written requests and voicemail transcripts, where the assistant drafts and staff approve, because that is quicker to prove and safer to run.',
      },
      {
        question: 'Which practice systems do you work with?',
        answer: 'We connect to systems with an API or integration, and use calendar, email and form tools you already pay for. If there is no API, the assistant prepares drafts for staff to enter.',
      },
      {
        question: 'Is it safe for patient data?',
        answer: 'We sign a BAA (US) or data processing agreement (UK) first, use providers that do the same, log every action and keep data in systems you control.',
      },
    ],
  },
  {
    slug: 'law-firms',
    name: 'Law firms',
    title: 'AI assistants for small and mid-size law firms',
    summary:
      'Client intake, document collection, deadline reminders and billing follow-up for small and mid-size law firms, with a fee earner approving every action.',
    intro:
      'Enquiries come in at all hours, each new matter needs the same details and documents, and chasing clients for paperwork eats into billable time. We build assistants that do the gathering and chasing, so your lawyers and paralegals spend their time on the legal work.',
    forWho: [
      'Firms of roughly 5 to 100 people in personal injury, family, immigration, property, employment and similar practice areas',
      'Firms whose paralegals and assistants spend hours on intake and chasing documents',
      'Firms that miss enquiries outside office hours',
    ],
    workflows: [
      {
        title: 'Enquiry intake',
        body: 'Reads web, email and voicemail enquiries, captures the matter type, parties and key dates, and drafts a reply and an intake summary for a fee earner to review.',
      },
      {
        title: 'Document collection',
        body: 'Sends each client a checklist for their matter type, tracks what has arrived and drafts polite reminders for what has not, ready for your team to send.',
      },
      {
        title: 'Deadline and hearing reminders',
        body: 'Drafts reminders to clients and the team from your case management dates, so nothing depends on someone remembering to send them.',
      },
      {
        title: 'Billing follow-up',
        body: 'Prepares invoice reminders and payment-plan follow-ups from your billing system, queued for approval before anything goes out.',
      },
    ],
    staysHuman:
      'Legal advice, conflict checks, engagement decisions and anything filed or sent on a matter stay with your lawyers. The assistant gathers, sorts and drafts; a fee earner approves.',
    privacy:
      'Client data stays in systems you control, under a data processing agreement. We use AI providers that do not train on your data, log every action and keep privileged material out of anything that leaves your systems.',
    faqs: [
      {
        question: 'Does it work with our case management system?',
        answer: 'Where your system has an API or integration we connect to it. Otherwise the assistant works through email, forms and documents and prepares records for your team to enter.',
      },
      {
        question: 'Will it give legal advice to enquirers?',
        answer: 'No. It acknowledges enquiries and collects facts and documents. Anything that could be advice is drafted for a lawyer to review first.',
      },
      {
        question: 'How do you handle confidentiality?',
        answer: 'We sign a data processing agreement and confidentiality terms, use providers that exclude your data from training, and keep an audit log of every action.',
      },
    ],
  },
  {
    slug: 'accounting-firms',
    name: 'Accounting firms',
    title: 'AI assistants for accounting and bookkeeping firms',
    summary:
      'Client document chasing, inbox triage, onboarding and deadline reminders for accounting, tax and bookkeeping firms, with staff approval on every action.',
    intro:
      'Every deadline season starts the same way: chasing clients for statements, receipts and signatures, and sorting an inbox full of questions. We build assistants that do the chasing and sorting, so your team spends its time on the accounts.',
    forWho: [
      'Accounting, tax and bookkeeping firms of roughly 5 to 100 people',
      'Firms whose staff spend deadline season chasing documents',
      'Firms onboarding new clients faster than the admin can keep up',
    ],
    workflows: [
      {
        title: 'Document chasing',
        body: 'Sends each client a checklist for their engagement, tracks what has arrived in your portal or inbox and drafts reminders for what is missing, ready for staff to send.',
      },
      {
        title: 'Inbox triage',
        body: 'Sorts incoming client email by client and request type, attaches documents to the right record and drafts replies to routine questions for review.',
      },
      {
        title: 'Client onboarding',
        body: 'Collects engagement details, ID and authorisation documents, checks they are complete and prepares the new client record for your practice software.',
      },
      {
        title: 'Deadline reminders',
        body: 'Drafts reminders to clients and staff from your filing calendar, so deadlines are covered without someone building the list by hand.',
      },
    ],
    staysHuman:
      'Accounts, tax positions, advice and anything filed with a tax authority stay with your accountants. The assistant chases, sorts and drafts; your team decides and sends.',
    privacy:
      'Client data stays in the systems you already use, under a data processing agreement. We use AI providers that do not train on your data and keep an audit log of every action.',
    faqs: [
      {
        question: 'Does it work with our practice software?',
        answer: 'Where your practice management, portal or bookkeeping software has an API we connect to it. Otherwise the assistant works through email and shared folders and prepares records for your team.',
      },
      {
        question: 'Will it prepare tax returns?',
        answer: 'No. It handles the admin around the work: chasing, sorting, onboarding and reminders. The accounting stays with your team.',
      },
      {
        question: 'Can we start before deadline season?',
        answer: 'That is the best time. A pilot takes about two weeks, so starting a month or two ahead means the assistant is proven before the rush.',
      },
    ],
  },
];
