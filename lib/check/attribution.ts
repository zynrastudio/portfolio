export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const;
export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>;

export const EVENTS = ['check_started', 'check_completed', 'report_requested', 'badge_copied', 'share_clicked'] as const;
export type CheckEvent = (typeof EVENTS)[number];

const clip = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined);

export function cleanUtm(input: unknown): Utm {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const utm: Utm = {};
  for (const k of UTM_KEYS) {
    const v = clip(raw[k], 100)?.toLowerCase();
    if (v) utm[k] = v;
  }
  return utm;
}

export function utmLabel(utm: Utm) {
  return utm.utm_source ? [utm.utm_source, utm.utm_medium, utm.utm_campaign].filter(Boolean).join(' / ') : '';
}

export function cleanReferrer(input: unknown) {
  const v = clip(input, 500);
  if (!v) return undefined;
  try {
    const host = new URL(v).hostname.replace(/^www\./, '');
    return host && host !== 'zynra.studio' ? host.slice(0, 200) : undefined;
  } catch {
    return undefined;
  }
}
