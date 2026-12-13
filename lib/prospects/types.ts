export type Source = 'YC' | 'Show HN' | 'Funding news' | 'Accelerator' | 'Hiring' | 'Product Hunt' | 'BetaList';
export type Region = 'US' | 'UK' | 'EU' | 'Other';
export type Channel = 'Email' | 'LinkedIn only';

export type Gap =
  | 'Slow site'
  | 'No meta description'
  | 'No social preview'
  | 'No schema'
  | 'No llms.txt'
  | 'Blocks AI crawlers'
  | 'Waitlist only'
  | 'No sitemap';

export interface Candidate {
  company: string;
  website?: string;
  source: Source;
  signal: string;
  sourceUrl: string;
  description?: string;
  country?: string;
  teamSize?: number;
}

export interface SiteCheck {
  ok: boolean;
  finalUrl?: string;
  loadMs?: number;
  gaps: Gap[];
  excerpt: string;
}

export interface Draft {
  sameCompany: boolean;
  isFit: boolean;
  fitReason: string;
  country: string;
  founder: string | null;
  audit: string[];
  subject: string;
  email: string;
}

export interface Prospect {
  company: string;
  website?: string;
  domain?: string;
  source: Source;
  signal: string;
  sourceUrl: string;
  country: string;
  region: Region;
  channel: Channel;
  founder: string | null;
  gaps: Gap[];
  score: number;
  audit: string;
  subject: string;
  email: string;
}
