import { NextResponse } from 'next/server';
import { checkBotId } from 'botid/server';
import { allow, cached, clientIp, DAY } from '@/lib/check/limits';
import { askJson, llmConfigured } from '@/lib/prospects/llm';
import {
  callReading,
  checkText,
  findCall,
  readPrompt,
  READ_SYSTEM,
  routeCall,
  savedText,
  textPrompt,
  textResponse,
  TEXT_SYSTEM,
  type CallRun,
  type MissedCall,
  type Route,
} from '@/lib/demos/home-care';

export const maxDuration = 60;

const RUNS_PER_VISITOR = 6;
const RUNS_PER_DAY = 300;
const CACHE_MS = 15 * 60 * 1000;
// Two model calls must finish well inside maxDuration so a slow run still returns the saved reading.
const MODEL_TIMEOUT_MS = 20000;

class LimitReached extends Error {}

const seconds = (start: number) => `${((Date.now() - start) / 1000).toFixed(1)} s`;

const ROUTE_STEP: Record<Route, string> = {
  'on-call': 'Rules routed it to the on-call coordinator now. In a real build they are paged at this step.',
  callback: 'Rules routed it to a care coordinator for a 9am callback.',
  recruiting: 'Rules routed it to recruiting.',
};

const checkStep = (c: CallRun['textCheck']) =>
  c.ok
    ? `Checked the text: ${c.length} characters, no health details.`
    : `Checked the text: ${c.healthWords.length ? `health words found (${c.healthWords.join(', ')})` : c.missing911 ? 'no 911 instruction' : `too long (${c.length} characters)`}. Approve is locked until it’s fixed.`;

async function liveRun(call: MissedCall): Promise<CallRun> {
  const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
  const log: CallRun['log'] = [];
  const note = (step: string) => log.push({ at: new Date().toISOString(), step });

  note(`Missed call from ${call.callerPhone} at ${call.at}, with a voicemail.`);
  let start = Date.now();
  const reading = callReading.parse(await askJson(READ_SYSTEM, readPrompt(call), 600, MODEL_TIMEOUT_MS));
  note(`Model sorted the call as “${reading.callerType}” (${model}, ${seconds(start)}).`);

  const { route, rules } = routeCall(call, reading);
  note(ROUTE_STEP[route]);

  start = Date.now();
  const { text } = textResponse.parse(await askJson(TEXT_SYSTEM, textPrompt(reading, route), 300, MODEL_TIMEOUT_MS));
  const textCheck = checkText(text, route);
  note(`Model drafted the text-back (${seconds(start)}).`);
  note(`${checkStep(textCheck)} Waiting for a coordinator; nothing is sent.`);

  return { callId: call.id, source: 'live', model, reading, route, rules, text, textCheck, log };
}

function savedRun(call: MissedCall, why: string): CallRun {
  const { route, rules } = routeCall(call, call.saved);
  const text = savedText(call.saved, route);
  const textCheck = checkText(text, route);
  return {
    callId: call.id,
    source: 'saved',
    model: null,
    reading: call.saved,
    route,
    rules,
    text,
    textCheck,
    log: [
      { at: new Date().toISOString(), step: `${why} Showing a saved reading of the same voicemail, with the routing rules, text template and checks run live.` },
      { at: new Date().toISOString(), step: ROUTE_STEP[route] },
      { at: new Date().toISOString(), step: checkStep(textCheck) },
    ],
  };
}

export async function POST(request: Request) {
  const { isBot } = await checkBotId();
  if (isBot) return NextResponse.json({ error: 'Automated requests are not allowed.' }, { status: 403 });

  const body = (await request.json().catch(() => null)) as { callId?: unknown } | null;
  const call = typeof body?.callId === 'string' ? findCall(body.callId) : undefined;
  if (!call) return NextResponse.json({ error: 'Pick one of the three demo calls.' }, { status: 400 });

  if (!llmConfigured()) return NextResponse.json(savedRun(call, 'The live model isn’t configured here.'));

  const ip = clientIp(request);
  try {
    // Quota is only spent on a real model run; a cached live result is free to serve.
    const run = await cached(`homecare:${call.id}`, CACHE_MS, () => {
      if (!allow(`homecare:${ip}`, RUNS_PER_VISITOR, DAY) || !allow('homecare:all', RUNS_PER_DAY, DAY)) throw new LimitReached();
      return liveRun(call);
    });
    return NextResponse.json(run);
  } catch (err) {
    if (err instanceof LimitReached) return NextResponse.json(savedRun(call, 'You’ve reached today’s limit for live runs.'));
    console.error('Home care demo error:', err);
    return NextResponse.json(savedRun(call, 'The live model couldn’t finish this run.'));
  }
}
