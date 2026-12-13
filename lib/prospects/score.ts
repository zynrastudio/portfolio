import type { Gap, Source } from './types';

const SOURCE_POINTS: Record<Source, number> = {
  'Funding news': 40,
  YC: 35,
  Accelerator: 35,
  Hiring: 30,
  'Show HN': 25,
  'Product Hunt': 25,
  BetaList: 20,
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
