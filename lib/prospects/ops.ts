import { decodeEntities, fetchJson, fetchText } from './http';
import { isAutomationRole, opsRoles } from './roles';
import type { Jobs, OpsCheck } from './types';

const SUPPORT_TOOLS: [string, RegExp][] = [
  ['Intercom', /widget\.intercom\.io|js\.intercomcdn\.com|intercom\.help/i],
  ['Zendesk', /static\.zdassets\.com|zendesk\.com\/(?:hc|embeddable)|zopim/i],
  ['Freshdesk', /freshdesk\.com|wchat\.freshchat\.com|freshworks\.com\/live-chat/i],
  ['Help Scout', /beacon-v2\.helpscout\.net|helpscoutdocs\.com/i],
  ['Crisp', /client\.crisp\.chat/i],
  ['Drift', /js\.driftt\.com/i],
  ['Tawk.to', /embed\.tawk\.to/i],
  ['Gorgias', /gorgias\.chat|gorgias\.help/i],
  ['LiveChat', /cdn\.livechatinc\.com/i],
  ['Front', /chat-assets\.frontapp\.com/i],
  ['Tidio', /code\.tidio\.co/i],
  ['HubSpot chat', /js\.usemessages\.com/i],
];

const MANUAL_FLOWS: [string, RegExp][] = [
  ['quote requests', /\b(get|request) (a|your) (free )?quote\b/i],
  ['demo or call booking', /\b(book|schedule|request) (a |your )?(demo|call|consultation|meeting)\b/i],
  ['appointment booking', /\bbook (an )?appointment\b/i],
  ['applications', /\b(apply now|start (your|an) application|submit (an|your) application)\b/i],
  ['phone-first contact', /\b(call us|give us a call|request a call ?back)\b/i],
];

const AI_ASSISTANT_RE = /\b(ai assistant|ai chat|chat with (our )?ai|ask ai|ai agent|virtual assistant|chatbot)\b/i;
const HELP_LINK_RE = /href=["'](https?:\/\/(?:help|support|docs|faq)\.[^"']+|[^"']*\/(?:help|support|faq|help-center|helpcenter|hc\/[a-z-]+)\/?)["']/i;
const CAREERS_LINK_RE = /href=["']((?:[^"'#?]*\/)?(careers|jobs|join-us|work-with-us|join)(?:\.html?)?\/?)["']/gi;

type Board = {
  kind: 'greenhouse' | 'lever' | 'ashby' | 'workable' | 'bamboohr' | 'breezy' | 'personio';
  token: string;
  eu?: boolean;
  tld?: string;
};

const NOT_A_TENANT = /^(www|api|app|apps|assets|static|cdn|help|support|marketplace|jobs|careers|embed)$/i;

function findBoard(html: string): Board | undefined {
  const gh = html.match(/(?:boards|job-boards)(?:\.eu)?\.greenhouse\.io\/(?:embed\/job_board(?:\/js)?\?for=)?([a-z0-9_-]+)/i);
  if (gh && !/^(embed|v1)$/i.test(gh[1])) return { kind: 'greenhouse', token: gh[1] };
  const lever = html.match(/jobs\.(eu\.)?lever\.co\/([a-z0-9_.-]+)/i);
  if (lever) return { kind: 'lever', token: lever[2], eu: Boolean(lever[1]) };
  const ashby = html.match(/jobs\.ashbyhq\.com\/([a-z0-9_.%-]+)/i);
  if (ashby && ashby[1] !== 'api') return { kind: 'ashby', token: ashby[1] };
  // Small-business job boards: clinics, firms and agencies tend to use these rather than Greenhouse, Lever or Ashby.
  const workable = html.match(/apply\.workable\.com\/(?:api\/v\d\/widget\/accounts\/)?([a-z0-9_-]+)/i);
  if (workable && !/^(api|j)$/i.test(workable[1])) return { kind: 'workable', token: workable[1] };
  const bamboo = html.match(/\/\/([a-z0-9-]+)\.bamboohr\.com/i);
  if (bamboo && !NOT_A_TENANT.test(bamboo[1])) return { kind: 'bamboohr', token: bamboo[1] };
  const breezy = html.match(/\/\/([a-z0-9-]+)\.breezy\.hr/i);
  if (breezy && !NOT_A_TENANT.test(breezy[1])) return { kind: 'breezy', token: breezy[1] };
  const personio = html.match(/\/\/([a-z0-9-]+)\.jobs\.personio\.(de|com)/i);
  if (personio) return { kind: 'personio', token: personio[1], tld: personio[2].toLowerCase() };
  return undefined;
}

// Public, keyless job-board APIs that companies publish for their own careers pages.
async function boardTitles({ kind, token, eu, tld }: Board) {
  const t = encodeURIComponent(token);
  if (kind === 'workable') {
    const data = await fetchJson<{ jobs: { title: string }[] }>(`https://apply.workable.com/api/v1/widget/accounts/${t}`, 8000);
    return data.jobs.map((j) => j.title);
  }
  if (kind === 'bamboohr') {
    const data = await fetchJson<{ result: { jobOpeningName: string }[] }>(`https://${t}.bamboohr.com/careers/list`, 8000);
    return data.result.map((j) => j.jobOpeningName);
  }
  if (kind === 'breezy') {
    const data = await fetchJson<{ name: string }[]>(`https://${t}.breezy.hr/json`, 8000);
    return data.map((j) => j.name);
  }
  if (kind === 'personio') {
    const { res, text } = await fetchText(`https://${t}.jobs.personio.${tld ?? 'de'}/xml`, 8000, { accept: 'application/xml' });
    if (!res.ok) throw new Error(`Personio returned ${res.status}`);
    return [...text.matchAll(/<position>[\s\S]*?<name>([\s\S]*?)<\/name>/g)].map((m) => decodeEntities(m[1]));
  }
  if (kind === 'greenhouse') {
    const data = await fetchJson<{ jobs: { title: string }[] }>(`https://boards-api.greenhouse.io/v1/boards/${t}/jobs`, 8000);
    return data.jobs.map((j) => j.title);
  }
  if (kind === 'lever') {
    const data = await fetchJson<{ text: string }[]>(`https://api.${eu ? 'eu.' : ''}lever.co/v0/postings/${t}?mode=json`, 8000);
    return data.map((j) => j.text);
  }
  const data = await fetchJson<{ jobs: { title: string }[] }>(`https://api.ashbyhq.com/posting-api/job-board/${t}`, 8000);
  return data.jobs.map((j) => j.title);
}

const BOARD_NAME = {
  greenhouse: 'Greenhouse',
  lever: 'Lever',
  ashby: 'Ashby',
  workable: 'Workable',
  bamboohr: 'BambooHR',
  breezy: 'Breezy HR',
  personio: 'Personio',
} as const;

async function htmlOf(url: string) {
  try {
    const { res, text } = await fetchText(url, 8000, { accept: 'text/html' });
    return res.ok ? text : null;
  } catch {
    return null;
  }
}

// Careers pages often load the board with a script, so only the vendor's name shows up. Then try the board named after the domain.
function guessBoard(html: string, origin: string): Board | undefined {
  const token = new URL(origin).hostname.replace(/^www\./, '').split('.')[0];
  if (/ashbyhq|ashby_embed|ashby-job/i.test(html)) return { kind: 'ashby', token };
  if (/greenhouse\.io/i.test(html)) return { kind: 'greenhouse', token };
  if (/lever\.co/i.test(html)) return { kind: 'lever', token };
  if (/workable\.com/i.test(html)) return { kind: 'workable', token };
  return undefined;
}

export async function checkJobs(homeHtml: string, pageUrl: string): Promise<Jobs> {
  const origin = new URL(pageUrl).origin;
  let board = findBoard(homeHtml);
  if (!board) {
    // A bare "join" link can be a membership signup, so use it only when there is no clearer careers link.
    const links = [...homeHtml.matchAll(CAREERS_LINK_RE)];
    const careers = (links.find((m) => m[2].toLowerCase() !== 'join') ?? links[0])?.[1];
    const careersUrl = careers ? new URL(careers, pageUrl) : undefined;
    const sameSite = careersUrl && careersUrl.hostname.replace(/^www\./, '') === new URL(origin).hostname.replace(/^www\./, '');
    const page = sameSite ? await htmlOf(careersUrl.toString()) : null;
    if (page) board = findBoard(page) ?? guessBoard(page, origin);
  }
  if (!board) return { automation: [], ops: [] };
  try {
    const titles = await boardTitles(board);
    return {
      board: BOARD_NAME[board.kind],
      automation: titles.filter(isAutomationRole).slice(0, 5),
      ops: titles.filter((t) => opsRoles(t).length > 0).slice(0, 8),
    };
  } catch {
    return { automation: [], ops: [] };
  }
}

export async function checkOperations(html: string, excerpt: string, finalUrl: string): Promise<OpsCheck> {
  const text = excerpt.toLowerCase();
  return {
    supportTools: SUPPORT_TOOLS.filter(([, re]) => re.test(html)).map(([name]) => name),
    helpCentre: HELP_LINK_RE.test(html),
    manualFlows: MANUAL_FLOWS.filter(([, re]) => re.test(text)).map(([name]) => name),
    pdfForms: new Set([...html.matchAll(/href=["']([^"']+\.pdf)["']/gi)].map((m) => m[1]).filter((u) => /form|application|apply|claim|intake|order/i.test(u))).size,
    aiAssistant: AI_ASSISTANT_RE.test(text),
    jobs: await checkJobs(html, finalUrl),
  };
}

const AI_TERMS_RE = /\b(ai|a\.i\.|llms?|gpt|agentic|ai agents?|autonomous|copilot|machine learning|generative)\b/gi;

// Sites that pitch AI throughout are already AI-native; they build agents themselves rather than buy them.
export const looksAiNative = (excerpt: string) => (excerpt.match(AI_TERMS_RE)?.length ?? 0) >= 4;

// A one-line pitch (YC, funding headline) that leads with AI or autonomy means the product itself is AI-native.
const AI_PITCH_RE = /\b(ai|a\.i\.|ai-powered|ai-native|autonomous|agentic|ai agents?|llms?|gpt|copilot|machine learning|generative)\b/i;
export const pitchesAi = (description: string | undefined) => Boolean(description && AI_PITCH_RE.test(description.slice(0, 200)));

export function describeOps(ops: OpsCheck) {
  const lines = [
    ops.supportTools.length ? `Support tools on site: ${ops.supportTools.join(', ')}` : '',
    ops.helpCentre ? 'Has a help centre or FAQ' : '',
    ops.manualFlows.length ? `Manual flows on site: ${ops.manualFlows.join(', ')}` : '',
    ops.pdfForms ? `${ops.pdfForms} downloadable PDF form(s)` : '',
    ops.aiAssistant ? 'Site mentions an AI assistant or chatbot already' : 'No AI assistant mentioned on the site',
    ops.jobs.automation.length ? `Open automation roles (${ops.jobs.board}): ${ops.jobs.automation.join('; ')}` : '',
    ops.jobs.ops.length ? `Open ops/support/sales roles (${ops.jobs.board}): ${ops.jobs.ops.join('; ')}` : '',
  ];
  return lines.filter(Boolean);
}
