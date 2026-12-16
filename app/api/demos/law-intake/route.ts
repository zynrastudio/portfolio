import { NextResponse } from 'next/server';
import { checkBotId } from 'botid/server';
import { allow, cached, clientIp, DAY } from '@/lib/check/limits';
import { askJson, llmConfigured } from '@/lib/prospects/llm';
import {
  buildFlags,
  checkParties,
  conflictIndex,
  conflictPreCheck,
  draftPrompt,
  draftResponse,
  DRAFT_SYSTEM,
  findEnquiry,
  intakeReading,
  readPrompt,
  READ_SYSTEM,
  savedDraft,
  type Enquiry,
  type IntakeReading,
  type IntakeRun,
} from '@/lib/demos/law-intake';

export const maxDuration = 60;

const RUNS_PER_VISITOR = 6;
const RUNS_PER_DAY = 300;
const CACHE_MS = 15 * 60 * 1000;
// Two model calls must finish well inside maxDuration so a slow run still returns the saved reading.
const MODEL_TIMEOUT_MS = 20000;

class LimitReached extends Error {}

const seconds = (start: number) => `${((Date.now() - start) / 1000).toFixed(1)} s`;

function decide(enquiry: Enquiry, raw: IntakeReading) {
  const reading = { ...raw, parties: checkParties(raw, enquiry) };
  return { reading, conflicts: conflictPreCheck(reading.parties), flags: buildFlags(reading) };
}

function conflictStep(conflicts: IntakeRun['conflicts']) {
  return conflicts.length
    ? `Conflict pre-check against ${conflictIndex.length} index entries: ${conflicts.length} possible ${conflicts.length === 1 ? 'match' : 'matches'}. A lawyer must review before any reply goes out.`
    : `Conflict pre-check against ${conflictIndex.length} index entries: no possible matches. A lawyer still runs the firm’s full check.`;
}

async function liveRun(enquiry: Enquiry): Promise<IntakeRun> {
  const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
  const log: IntakeRun['log'] = [];
  const note = (step: string) => log.push({ at: new Date().toISOString(), step });

  note(`New enquiry from ${enquiry.from} (${enquiry.channel.toLowerCase()}).`);
  let start = Date.now();
  const raw = intakeReading.parse(await askJson(READ_SYSTEM, readPrompt(enquiry), 900, MODEL_TIMEOUT_MS));
  note(`Model wrote the intake summary and listed ${raw.parties.length} named parties (${model}, ${seconds(start)}).`);

  const { reading, conflicts, flags } = decide(enquiry, raw);
  const unverified = reading.parties.filter((p) => !p.foundInEnquiry).length;
  note(`Checked every name against the enquiry text: ${reading.parties.length - unverified} found${unverified ? `, ${unverified} not found and flagged` : ''}.`);
  note(conflictStep(conflicts));
  note(`Rules raised ${flags.length} ${flags.length === 1 ? 'flag' : 'flags'} for the lawyer.`);

  start = Date.now();
  const draft = draftResponse.parse(await askJson(DRAFT_SYSTEM, draftPrompt(enquiry, reading), 500, MODEL_TIMEOUT_MS));
  note(`Model drafted the first reply (${seconds(start)}). Waiting for a lawyer; nothing is sent.`);

  return { enquiryId: enquiry.id, source: 'live', model, reading, conflicts, flags, draft, log };
}

function savedRun(enquiry: Enquiry, why: string): IntakeRun {
  const { reading, conflicts, flags } = decide(enquiry, enquiry.saved);
  return {
    enquiryId: enquiry.id,
    source: 'saved',
    model: null,
    reading,
    conflicts,
    flags,
    draft: savedDraft(enquiry, reading),
    log: [
      { at: new Date().toISOString(), step: `${why} Showing a saved summary of the same enquiry, with the conflict pre-check, rules and reply template run live.` },
      { at: new Date().toISOString(), step: conflictStep(conflicts) },
    ],
  };
}

export async function POST(request: Request) {
  const { isBot } = await checkBotId();
  if (isBot) return NextResponse.json({ error: 'Automated requests are not allowed.' }, { status: 403 });

  const body = (await request.json().catch(() => null)) as { enquiryId?: unknown } | null;
  const enquiry = typeof body?.enquiryId === 'string' ? findEnquiry(body.enquiryId) : undefined;
  if (!enquiry) return NextResponse.json({ error: 'Pick one of the three demo enquiries.' }, { status: 400 });

  if (!llmConfigured()) return NextResponse.json(savedRun(enquiry, 'The live model isn’t configured here.'));

  const ip = clientIp(request);
  try {
    // Quota is only spent on a real model run; a cached live result is free to serve.
    const run = await cached(`intake:${enquiry.id}`, CACHE_MS, () => {
      if (!allow(`intake:${ip}`, RUNS_PER_VISITOR, DAY) || !allow('intake:all', RUNS_PER_DAY, DAY)) throw new LimitReached();
      return liveRun(enquiry);
    });
    return NextResponse.json(run);
  } catch (err) {
    if (err instanceof LimitReached) return NextResponse.json(savedRun(enquiry, 'You’ve reached today’s limit for live runs.'));
    console.error('Law intake demo error:', err);
    return NextResponse.json(savedRun(enquiry, 'The live model couldn’t finish this run.'));
  }
}
