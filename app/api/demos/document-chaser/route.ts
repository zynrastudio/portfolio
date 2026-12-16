import { NextResponse } from 'next/server';
import { checkBotId } from 'botid/server';
import { allow, cached, clientIp, DAY } from '@/lib/check/limits';
import { askJson, llmConfigured } from '@/lib/prospects/llm';
import {
  buildChecklist,
  checkValues,
  draftPrompt,
  draftResponse,
  DRAFT_SYSTEM,
  findClient,
  readingsResponse,
  readPrompt,
  READ_SYSTEM,
  savedDraft,
  type ChaserRun,
  type CheckedReading,
  type DemoClient,
} from '@/lib/demos/document-chaser';

export const maxDuration = 60;

const RUNS_PER_VISITOR = 6;
const RUNS_PER_DAY = 300;
const CACHE_MS = 15 * 60 * 1000;
// Two model calls must finish well inside maxDuration so a slow run still returns the saved reading.
const MODEL_TIMEOUT_MS = 20000;

class LimitReached extends Error {}

const seconds = (start: number) => `${((Date.now() - start) / 1000).toFixed(1)} s`;

async function liveRun(client: DemoClient): Promise<ChaserRun> {
  const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
  const log: ChaserRun['log'] = [];
  const note = (step: string) => log.push({ at: new Date().toISOString(), step });

  note(`Loaded ${client.documents.length} documents. Identifiers were masked before upload, so none reach the model.`);
  let start = Date.now();
  const raw = readingsResponse.parse(await askJson(READ_SYSTEM, readPrompt(client), 1500, MODEL_TIMEOUT_MS));
  note(`Model read ${raw.documents.length} documents (${model}, ${seconds(start)}).`);

  const itemIds = new Set(client.checklist.map((i) => i.id));
  const readings: CheckedReading[] = client.documents.map((doc) => {
    const r = raw.documents.find((d) => d.docId === doc.id);
    if (!r) return checkValues({ ...doc.saved, keyValues: [], issues: ['The model returned no reading for this document; a person needs to look at it.'], readable: false }, doc);
    return checkValues({ ...r, matchesItemId: r.matchesItemId && itemIds.has(r.matchesItemId) ? r.matchesItemId : null }, doc);
  });
  const values = readings.flatMap((r) => r.keyValues);
  const unverified = values.filter((v) => !v.foundInDocument).length;
  note(`Checked ${values.length} values against the document text: ${values.length - unverified} found${unverified ? `, ${unverified} not found and flagged` : ''}.`);

  const checklist = buildChecklist(client, readings);
  const count = (s: string) => checklist.filter((c) => c.status === s).length;
  note(`Rules decided the checklist: ${count('received')} received, ${count('needs_attention')} ${count('needs_attention') === 1 ? 'needs' : 'need'} attention, ${count('missing')} missing.`);

  start = Date.now();
  const draft = draftResponse.parse(await askJson(DRAFT_SYSTEM, draftPrompt(client, checklist), 600, MODEL_TIMEOUT_MS));
  note(`Model drafted the reminder (${seconds(start)}). Waiting for staff review; nothing is sent.`);

  return { clientId: client.id, source: 'live', model, readings, checklist, draft, log };
}

function savedRun(client: DemoClient, why: string): ChaserRun {
  const readings = client.documents.map((d) => checkValues(d.saved, d));
  const checklist = buildChecklist(client, readings);
  return {
    clientId: client.id,
    source: 'saved',
    model: null,
    readings,
    checklist,
    draft: savedDraft(client, checklist),
    log: [{ at: new Date().toISOString(), step: `${why} Showing a saved reading of the same documents, with the checklist rules and draft template run live.` }],
  };
}

export async function POST(request: Request) {
  const { isBot } = await checkBotId();
  if (isBot) return NextResponse.json({ error: 'Automated requests are not allowed.' }, { status: 403 });

  const body = (await request.json().catch(() => null)) as { clientId?: unknown } | null;
  const client = typeof body?.clientId === 'string' ? findClient(body.clientId) : undefined;
  if (!client) return NextResponse.json({ error: 'Pick one of the three demo clients.' }, { status: 400 });

  if (!llmConfigured()) return NextResponse.json(savedRun(client, 'The live model isn’t configured here.'));

  const ip = clientIp(request);
  try {
    // Quota is only spent on a real model run; a cached live result is free to serve.
    const run = await cached(`chaser:${client.id}`, CACHE_MS, () => {
      if (!allow(`chaser:${ip}`, RUNS_PER_VISITOR, DAY) || !allow('chaser:all', RUNS_PER_DAY, DAY)) throw new LimitReached();
      return liveRun(client);
    });
    return NextResponse.json(run);
  } catch (err) {
    if (err instanceof LimitReached) return NextResponse.json(savedRun(client, 'You’ve reached today’s limit for live runs.'));
    console.error('Document chaser demo error:', err);
    return NextResponse.json(savedRun(client, 'The live model couldn’t finish this run.'));
  }
}
