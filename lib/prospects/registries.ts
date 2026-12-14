import { unzipSync } from 'fflate';
import { fetchJson, fetchText, mapLimit, USER_AGENT } from './http';
import { looksUkIncorporated } from './region';
import { displayName, resolveWebsite, siteMatchesFiling, titleCase, US_STATES } from './sources';
import type { Candidate } from './types';

// Registries name the business, its address and phone, but not a website, so each candidate needs a website we can verify.
// A run reviews a random sample against a time budget, since every source runs in parallel inside one 300s cron.
const SOURCE_BUDGET_MS = 75000;
const DAY = 86400 * 1000;

const shuffle = <T,>(items: T[]) => items.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
const deadline = (ms = SOURCE_BUDGET_MS) => {
  const end = Date.now() + ms;
  return () => Date.now() < end;
};
const isoDay = (d: Date) => d.toISOString().slice(0, 10);
// "01/15/2026" -> Date
const usDate = (s: string) => {
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? new Date(`${m[3]}-${m[1]}-${m[2]}T00:00:00Z`) : undefined;
};
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);
const withArticle = (s: string) => `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${s}`;
const jobTitle = (s: string) => titleCase(s).replace(/\b(Ceo|Cfo|Coo|Cmo|Cto|Md|Rn|Np|Llc)\b/g, (m) => m.toUpperCase());

function guessDomains(name: string, tlds: string[]) {
  const slug = displayName(name).toLowerCase().replace(/^the\s+/, '').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
  // Short or generic names belong to someone else far more often than to this business.
  if (slug.length < 8) return [];
  return tlds.map((tld) => `https://${slug}${tld}`);
}

// Tries the company-name lookup first, then the obvious domains, keeping the first site that names the record's
// city, a named person, the postcode or company number, or carries the record's phone number. A guessed domain
// needs one of the stronger matches (phone, person, postcode, number), not just the city.
async function findWebsite(
  names: string[],
  match: { phone: string; strong: string[]; city?: string },
  tlds: string[],
) {
  for (const name of names.filter(Boolean)) {
    const listed = await resolveWebsite(name);
    if (listed && (await siteMatchesFiling(listed, [...match.strong, match.city ?? ''], match.phone))) return { company: name, website: listed };
    for (const guess of guessDomains(name, tlds)) {
      if (guess === listed) continue;
      if (await siteMatchesFiling(guess, match.strong, match.phone)) return { company: name, website: guess };
    }
  }
  return undefined;
}

/* ---------- CMS Provider Data: Medicare-certified home health and hospice agencies (free, no key) ---------- */

interface CmsAgency {
  name: string;
  city: string;
  state: string;
  phone: string;
  certified: Date;
  ownership: string;
}

const CMS_DATASETS = [
  { id: '6jpm-sxkc', kind: 'home health agency', name: 'provider_name', ownership: 'type_of_ownership' },
  { id: 'yc9t-dgbk', kind: 'hospice', name: 'facility_name', ownership: 'ownership_type' },
] as const;

async function cmsAgencies(dataset: (typeof CMS_DATASETS)[number], since: Date) {
  const years = [...new Set([since.getUTCFullYear(), new Date().getUTCFullYear()])];
  const rows = await Promise.all(
    years.map(async (year) => {
      // data.cms.gov is a fixed government host; its query API takes the filter as a JSON body.
      const res = await fetch(`https://data.cms.gov/provider-data/api/1/datastore/query/${dataset.id}/0`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'user-agent': USER_AGENT },
        body: JSON.stringify({
          limit: 1500,
          properties: [dataset.name, 'citytown', 'state', 'telephone_number', 'certification_date', dataset.ownership],
          conditions: [{ property: 'certification_date', value: `%/${year}`, operator: 'like' }],
        }),
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`CMS ${dataset.id} returned ${res.status}`);
      return ((await res.json()) as { results: Record<string, string>[] }).results;
    }),
  );
  return rows.flat().flatMap((r): CmsAgency[] => {
    const certified = usDate(r.certification_date ?? '');
    if (!certified || certified < since) return [];
    const ownership = r[dataset.ownership] ?? '';
    if (/government|state|county|local/i.test(ownership)) return [];
    return [{ name: r[dataset.name], city: titleCase(r.citytown ?? ''), state: r.state, phone: r.telephone_number ?? '', certified, ownership }];
  });
}

// Agencies certified by Medicare in the last 12 months: new agencies are still building their intake, scheduling and billing.
// CMS publishes the lists with a lag of a few months, so a shorter window would be close to empty.
export async function fromCms(months = 12, sample = 40): Promise<Candidate[]> {
  const since = new Date(Date.now() - months * 30.5 * DAY);
  const open = deadline();
  const lists = await Promise.all(
    CMS_DATASETS.map(async (d) => (await cmsAgencies(d, since)).map((a) => ({ ...a, dataset: d }))),
  );
  const agencies = shuffle(lists.flat().filter((a) => US_STATES.has(a.state) && a.name)).slice(0, sample);
  const found = await mapLimit(agencies, 6, async (a): Promise<Candidate | null> => {
    if (!open()) return null;
    const site = await findWebsite([a.name], { phone: a.phone, strong: [], city: a.city }, ['.com', '.net', '.org']);
    if (!site) return null;
    const date = isoDay(a.certified);
    return {
      company: site.company === a.name ? displayName(a.name) : site.company,
      website: site.website,
      source: 'CMS',
      track: 'Agents',
      signal: `Became a Medicare-certified ${a.dataset.kind} on ${date}`,
      signalDate: date,
      sourceUrl: `https://data.cms.gov/provider-data/dataset/${a.dataset.id}`,
      description: `Medicare-certified ${a.dataset.kind} in ${a.city}, ${a.state}, certified ${date}.${a.ownership && a.ownership !== '-' ? ` Ownership: ${a.ownership.toLowerCase()}.` : ''}`,
      country: 'United States',
    };
  });
  return found.filter((c): c is Candidate => c !== null);
}

/* ---------- NPPES: organisations that registered a new NPI this week (free weekly file, no key) ---------- */

// Primary taxonomy prefixes for practices and agencies with a front desk. Solo clinicians, hospitals, pharmacies and suppliers are left out.
const NPPES_TAXONOMIES: Record<string, string> = {
  '261Q': 'clinic or medical centre',
  '251E': 'home health agency',
  '251G': 'hospice',
  '251J': 'nursing care agency',
  '253Z': 'in-home supportive care agency',
  '251S': 'community behavioural health agency',
  '1223': 'dental practice',
  '207Q': 'family medicine practice',
  '207R': 'internal medicine practice',
  '208D': 'general practice',
  '2080': 'paediatrics practice',
  '207V': 'obstetrics and gynaecology practice',
  '207N': 'dermatology practice',
  '2251': 'physical therapy practice',
  '152W': 'optometry practice',
  '111N': 'chiropractic practice',
};
const NOT_A_PRACTICE_RE = /\b(hospital|county|state of|city of|department|university|college|school|district|government|pharmacy)\b/i;

const csvRow = (line: string) => line.replace(/^"|"\r?$/g, '').split('","').map((v) => v.replace(/""/g, '"'));

async function latestNppesWeek() {
  const { text } = await fetchText('https://download.cms.gov/nppes/NPI_Files.html', 15000);
  const files = [...new Set(text.match(/NPPES_Data_Dissemination_\d{6}_\d{6}_Weekly(?:_V2)?\.zip/g) ?? [])];
  // File names carry MMDDYY start and end dates; pick the newest week.
  const key = (f: string) => {
    const end = f.match(/_(\d{2})(\d{2})(\d{2})_Weekly/)!;
    return `${end[3]}${end[1]}${end[2]}`;
  };
  return files.sort((a, b) => key(b).localeCompare(key(a)))[0];
}

export async function fromNppes(sample = 50): Promise<Candidate[]> {
  const open = deadline();
  const file = await latestNppesWeek();
  if (!file) throw new Error('No NPPES weekly file listed');
  // download.cms.gov is a fixed government host, and the weekly zip (about 7 MB) is over the public-page size cap.
  const res = await fetch(`https://download.cms.gov/nppes/${file}`, { headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(45000) });
  if (!res.ok) throw new Error(`NPPES ${file} returned ${res.status}`);
  const zip = unzipSync(new Uint8Array(await res.arrayBuffer()), {
    filter: (f) => /^npidata_pfile_[\d-]+\.csv$/.test(f.name),
  });
  const csv = Object.values(zip)[0];
  if (!csv) throw new Error(`No NPI data file in ${file}`);
  const lines = new TextDecoder().decode(csv).split('\n');
  const header = csvRow(lines[0]);
  const col = (name: string) => header.indexOf(name);
  const c = {
    npi: col('NPI'),
    type: col('Entity Type Code'),
    name: col('Provider Organization Name (Legal Business Name)'),
    other: col('Provider Other Organization Name'),
    city: col('Provider Business Practice Location Address City Name'),
    state: col('Provider Business Practice Location Address State Name'),
    phone: col('Provider Business Practice Location Address Telephone Number'),
    enumerated: col('Provider Enumeration Date'),
    officialFirst: col('Authorized Official First Name'),
    officialLast: col('Authorized Official Last Name'),
    officialTitle: col('Authorized Official Title or Position'),
  };
  const taxonomy = Array.from({ length: 15 }, (_, i) => [col(`Healthcare Provider Taxonomy Code_${i + 1}`), col(`Healthcare Provider Primary Taxonomy Switch_${i + 1}`)]);
  // The weekly file also carries updates to older records; keep NPIs first issued in the last 14 days.
  const since = new Date(Date.now() - 14 * DAY);

  const practices = [];
  for (const line of lines.slice(1)) {
    // Cheap pre-filter before splitting 330 columns: organisations only.
    if (!line.includes('"2"')) continue;
    const r = csvRow(line);
    if (r[c.type] !== '2') continue;
    const enumerated = usDate(r[c.enumerated]);
    if (!enumerated || enumerated < since) continue;
    const primary = taxonomy.find(([, sw]) => r[sw] === 'Y')?.[0] ?? taxonomy[0][0];
    const kind = NPPES_TAXONOMIES[(r[primary] ?? '').slice(0, 4)];
    if (!kind || !US_STATES.has(r[c.state]) || !r[c.name] || NOT_A_PRACTICE_RE.test(r[c.name])) continue;
    practices.push({
      npi: r[c.npi],
      name: r[c.name],
      other: r[c.other],
      city: titleCase(r[c.city]),
      state: r[c.state],
      phone: r[c.phone],
      enumerated,
      kind,
      official: titleCase(`${r[c.officialFirst]} ${r[c.officialLast]}`.trim()),
      officialLast: r[c.officialLast],
      officialTitle: jobTitle(r[c.officialTitle] ?? ''),
    });
  }

  const found = await mapLimit(shuffle(practices).slice(0, sample), 6, async (p): Promise<Candidate | null> => {
    if (!open()) return null;
    // A trading name, when registered, is usually what the website goes by.
    const site = await findWebsite([p.other, p.name], { phone: p.phone, strong: [p.officialLast], city: p.city }, ['.com', '.net', '.org']);
    if (!site) return null;
    const date = isoDay(p.enumerated);
    return {
      company: [p.name, p.other].includes(site.company) ? displayName(site.company) : site.company,
      website: site.website,
      source: 'NPPES',
      track: 'Agents',
      signal: `Registered a new organisation NPI on ${date} as ${withArticle(p.kind)}`,
      sourceUrl: `https://npiregistry.cms.hhs.gov/provider-view/${p.npi}`,
      description: [
        `New ${p.kind} in ${p.city}, ${p.state}; NPI issued ${date}.`,
        p.official ? `Authorised official in the NPI record: ${p.official}${p.officialTitle ? `, ${p.officialTitle}` : ''}.` : '',
      ].filter(Boolean).join(' '),
      country: 'United States',
    };
  });
  return found.filter((x): x is Candidate => x !== null);
}

/* ---------- CQC (England): newly registered care and clinic locations (free key: CQC_API_KEY) ---------- */

const CQC_API = 'https://api.service.cqc.org.uk/public/v1';
const cqcHeaders = () => ({ 'Ocp-Apim-Subscription-Key': process.env.CQC_API_KEY ?? '' });

interface CqcPerson {
  personGivenName?: string;
  personFamilyName?: string;
  personRoles?: string[];
}
interface CqcLocation {
  locationId: string;
  providerId: string;
  name: string;
  type: string;
  registrationStatus: string;
  registrationDate?: string;
  website?: string;
  mainPhoneNumber?: string;
  postalAddressTownCity?: string;
  postalCode?: string;
  gacServiceTypes?: { name: string }[];
  regulatedActivities?: { contacts?: CqcPerson[] }[];
}
interface CqcProvider {
  name: string;
  ownershipType?: string;
  companiesHouseNumber?: string;
}

export async function fromCqc(days = 7, maxLocations = 120): Promise<Candidate[]> {
  if (!process.env.CQC_API_KEY) return [];
  const open = deadline();
  const end = new Date();
  const start = new Date(end.getTime() - days * DAY);
  const stamp = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const ids: string[] = [];
  for (let page = 1; page <= 5 && ids.length < 2000; page++) {
    const res = await fetchJson<{ changes: string[]; totalPages: number }>(
      `${CQC_API}/changes/location?startTimestamp=${stamp(start)}&endTimestamp=${stamp(end)}&page=${page}&perPage=500`,
      20000,
      cqcHeaders(),
    );
    ids.push(...(res.changes ?? []));
    if (page >= (res.totalPages ?? 1)) break;
  }
  // Changes include every edit to a location; new registrations are the signal.
  const since = new Date(Date.now() - 180 * DAY);
  const providers = new Map<string, Promise<CqcProvider | null>>();
  const provider = (id: string) => {
    if (!providers.has(id)) providers.set(id, fetchJson<CqcProvider>(`${CQC_API}/providers/${id}`, 15000, cqcHeaders()).catch(() => null));
    return providers.get(id)!;
  };

  const found = await mapLimit(shuffle([...new Set(ids)]).slice(0, maxLocations), 4, async (id): Promise<Candidate | null> => {
    if (!open()) return null;
    const loc = await fetchJson<CqcLocation>(`${CQC_API}/locations/${id}`, 15000, cqcHeaders()).catch(() => null);
    if (!loc || loc.registrationStatus !== 'Registered' || !loc.website || /NHS/i.test(loc.type)) return null;
    const registered = loc.registrationDate ? new Date(loc.registrationDate) : undefined;
    if (!registered || registered < since) return null;
    const owner = await provider(loc.providerId);
    // PECR: only limited companies and LLPs get cold email, so the provider must be a registered company.
    if (!owner || owner.ownershipType !== 'Organisation' || !owner.companiesHouseNumber) return null;
    const services = (loc.gacServiceTypes ?? []).map((s) => s.name.toLowerCase()).slice(0, 3);
    const manager = (loc.regulatedActivities ?? [])
      .flatMap((a) => a.contacts ?? [])
      .find((p) => p.personGivenName && p.personFamilyName);
    return {
      company: owner.name && words(owner.name).length <= 6 ? displayName(owner.name) : loc.name,
      website: /^https?:\/\//i.test(loc.website) ? loc.website : `https://${loc.website}`,
      source: 'CQC',
      track: 'Agents',
      signal: `Registered a new location with the CQC on ${loc.registrationDate}${services.length ? `: ${services.join(', ')}` : ''}`,
      sourceUrl: `https://www.cqc.org.uk/location/${loc.locationId}`,
      signalDate: loc.registrationDate,
      description: [
        `${loc.type} location "${loc.name}" in ${loc.postalAddressTownCity ?? 'England'}${loc.postalCode ? `, ${loc.postalCode}` : ''}.`,
        `Provider: ${owner.name}, Companies House number ${owner.companiesHouseNumber}.`,
        manager ? `${manager.personRoles?.[0] ?? 'Contact'} named by the CQC: ${manager.personGivenName} ${manager.personFamilyName}.` : '',
      ].filter(Boolean).join(' '),
      country: 'United Kingdom',
      companyNumber: owner.companiesHouseNumber,
    };
  });
  return found.filter((c): c is Candidate => c !== null);
}

/* ---------- Companies House: UK limited companies and LLPs in admin-heavy industries (free key: COMPANIES_HOUSE_API_KEY) ---------- */

const CH_API = 'https://api.company-information.service.gov.uk';
const chHeaders = () => ({ authorization: `Basic ${Buffer.from(`${process.env.COMPANIES_HOUSE_API_KEY ?? ''}:`).toString('base64')}` });

const CH_SIC: Record<string, string> = {
  '86210': 'GP practice', '86220': 'specialist medical practice', '86230': 'dental practice', '86900': 'health services',
  '87100': 'nursing care', '87300': 'residential care', '88100': 'home care and social work',
  '69102': 'solicitors', '69109': 'legal services', '69201': 'accounting and auditing', '69202': 'bookkeeping', '69203': 'tax consultancy',
  '68310': 'estate agency', '68320': 'property management', '78109': 'recruitment', '78200': 'temporary staffing',
  '49410': 'road haulage', '52290': 'freight forwarding and logistics',
};
const CH_COMPANY_TYPES = new Set(['ltd', 'llp', 'plc', 'private-limited-guarant-nsc', 'private-limited-guarant-nsc-limited-exemption']);

interface ChCompany {
  company_name?: string;
  title?: string;
  company_number: string;
  company_status: string;
  company_type: string;
  date_of_creation?: string;
  sic_codes?: string[];
  registered_office_address?: { locality?: string; postal_code?: string };
}

// Established, active companies (incorporated one to six years ago) are past the shell stage and likely to have staff and a website.
export async function fromCompaniesHouse(sample = 50): Promise<Candidate[]> {
  if (!process.env.COMPANIES_HOUSE_API_KEY) return [];
  const open = deadline();
  const now = Date.now();
  const query = (start: number, size: number) =>
    fetchJson<{ hits: number; items?: ChCompany[] }>(
      `${CH_API}/advanced-search/companies?${new URLSearchParams({
        sic_codes: Object.keys(CH_SIC).join(','),
        company_status: 'active',
        company_type: 'ltd,llp',
        incorporated_from: isoDay(new Date(now - 6 * 365 * DAY)),
        incorporated_to: isoDay(new Date(now - 365 * DAY)),
        size: String(size),
        start_index: String(start),
      })}`,
      20000,
      chHeaders(),
    );
  const { hits } = await query(0, 1);
  // The search pages through at most 10,000 results; start somewhere random so each run sees different firms.
  const start = Math.floor(Math.random() * Math.max(1, Math.min(hits, 10000) - 200));
  const companies = shuffle((await query(start, 200)).items ?? []).slice(0, sample);

  const found = await mapLimit(companies, 6, async (co): Promise<Candidate | null> => {
    if (!open() || !co.company_name) return null;
    const postcode = co.registered_office_address?.postal_code ?? '';
    const site = await findWebsite([co.company_name], { phone: '', strong: [postcode, co.company_number] }, ['.co.uk', '.com', '.uk']);
    if (!site) return null;
    const kind = (co.sic_codes ?? []).map((s) => CH_SIC[s]).find(Boolean) ?? 'services';
    const officers = await fetchJson<{ items?: { name: string; officer_role: string; resigned_on?: string }[] }>(
      `${CH_API}/company/${co.company_number}/officers?items_per_page=10`,
      15000,
      chHeaders(),
    ).catch(() => ({ items: [] }));
    const directors = (officers.items ?? [])
      .filter((o) => !o.resigned_on && /director|member/.test(o.officer_role))
      // "SURNAME, Firstname Middle" -> "Firstname Surname"
      .map((o) => titleCase(o.name.includes(',') ? `${words(o.name.split(',')[1])[0]} ${o.name.split(',')[0]}` : o.name))
      .slice(0, 3);
    return {
      company: displayName(site.company),
      website: site.website,
      source: 'Companies House',
      track: 'Agents',
      signal: `Active UK ${co.company_type === 'llp' ? 'LLP' : 'limited company'} in ${kind}, incorporated ${co.date_of_creation}`,
      sourceUrl: `https://find-and-update.company-information.service.gov.uk/company/${co.company_number}`,
      description: [
        `${titleCase(kind)} firm in ${titleCase(co.registered_office_address?.locality ?? 'the UK')}; Companies House number ${co.company_number}.`,
        directors.length ? `Directors: ${directors.join(', ')}.` : '',
      ].filter(Boolean).join(' '),
      country: 'United Kingdom',
      companyNumber: co.company_number,
    };
  });
  return found.filter((c): c is Candidate => c !== null);
}

/* ---------- UK email gate ---------- */

const CH_NUMBER_RE = /\b(?:company|registered)(?: registration| reg\.?)?(?: company)? (?:no|number)\b\.? ?:? ?(?:is )?((?:SC|NI|OC|SO|NC|R0)\d{6}|\d{7,8})\b/gi;
const bareName = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/\b(the|ltd|limited|llp|plc|uk|group)\b/g, '').replace(/[^a-z0-9]/g, '');

async function registeredWithCompaniesHouse(company: string, html: string) {
  const text = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;|\u00a0/gi, ' ').replace(/\s+/g, ' ');
  const numbers = [...new Set([...text.matchAll(CH_NUMBER_RE)].map((m) => m[1].toUpperCase().padStart(8, '0')))].slice(0, 2);
  for (const number of numbers) {
    // The company profile names the type `type`; search results call it `company_type`.
    const co = await fetchJson<{ company_status?: string; type?: string }>(`${CH_API}/company/${number}`, 10000, chHeaders()).catch(() => null);
    if (co?.company_status === 'active' && CH_COMPANY_TYPES.has(co.type ?? '')) return true;
  }
  const res = await fetchJson<{ items?: ChCompany[] }>(
    `${CH_API}/search/companies?q=${encodeURIComponent(company)}&items_per_page=10`,
    10000,
    chHeaders(),
  ).catch(() => ({ items: [] }));
  const wanted = bareName(company);
  return (res.items ?? []).some(
    (co) => co.company_status === 'active' && CH_COMPANY_TYPES.has(co.company_type) && !!co.title && bareName(co.title) === wanted,
  );
}

// UK cold email goes only to limited companies and LLPs (PECR). With a Companies House key the register decides;
// without one, the site must show Ltd, LLP, plc or a company number.
export async function isUkCompany(c: Candidate, html: string) {
  if (c.companyNumber) return true;
  if (process.env.COMPANIES_HOUSE_API_KEY) return registeredWithCompaniesHouse(c.company, html);
  return looksUkIncorporated(html);
}
