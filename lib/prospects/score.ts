import type { Gap, OpsCheck, Source } from './types';

const SOURCE_POINTS: Record<Source, number> = {
  'Funding news': 40,
  YC: 35,
  Accelerator: 35,
  Hiring: 30,
  'Show HN': 25,
  'Product Hunt': 25,
  BetaList: 20,
  'Automation hiring': 40,
  'Ops hiring': 35,
  'Growth funding': 35,
  'YC non-AI': 25,
  'Form D': 35,
  CMS: 35,
  NPPES: 30,
  CQC: 35,
  'Companies House': 25,
};

export function scoreProspect(input: { source: Source; gaps: Gap[]; teamSize?: number; founder: string | null }) {
  const gapPoints = input.gaps.reduce((sum, g) => sum + (g === 'Waitlist only' ? 14 : 7), 0);
  return Math.min(
    100,
    SOURCE_POINTS[input.source] +
      Math.min(35, gapPoints) +
      (input.teamSize && input.teamSize <= 10 ? 10 : 0) +
      (input.founder ? 5 : 0),
  );
}

export function scoreAgentProspect(input: {
  source: Source;
  ops: OpsCheck;
  opsRoleCount?: number;
  opsHeavy: boolean;
  teamSize?: number;
  founder: string | null;
  signalAgeDays?: number;
}) {
  const { ops } = input;
  // Registry signals: a business certified or registered in the last quarter is still setting up its front office.
  const age = input.signalAgeDays;
  const recency = age === undefined ? 0 : age <= 90 ? 10 : age > 270 ? -10 : 0;
  // A careers page can show a stronger signal than the source did, e.g. a YC company with open automation roles.
  const opsRoles = Math.max(input.opsRoleCount ?? 0, ops.jobs.ops.length);
  const sourcePoints = input.source === 'Ops hiring' && opsRoles < 2 ? 25 : SOURCE_POINTS[input.source];
  const base = Math.max(sourcePoints, ops.jobs.automation.length ? 40 : 0, opsRoles >= 2 ? 35 : 0);
  return Math.min(
    100,
    base +
      (input.teamSize && input.teamSize >= 10 && input.teamSize <= 200 ? 10 : 0) +
      (input.opsHeavy ? 10 : 0) +
      (ops.supportTools.length || ops.helpCentre ? 10 : 0) +
      (ops.manualFlows.length || ops.pdfForms ? 5 : 0) +
      (input.founder ? 5 : 0) +
      recency,
  );
}
