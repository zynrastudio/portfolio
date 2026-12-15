'use client';

import { UTM_KEYS, type CheckEvent, type Utm } from './attribution';

const STORE = 'zynra_attribution';

interface Attribution {
  utm: Utm;
  referrer?: string;
}

// First touch per browser tab: the landing URL's UTM tags and external referrer, kept in sessionStorage.
export function captureAttribution() {
  try {
    if (sessionStorage.getItem(STORE)) return;
    const params = new URLSearchParams(window.location.search);
    const utm: Utm = {};
    for (const k of UTM_KEYS) {
      const v = params.get(k);
      if (v) utm[k] = v;
    }
    sessionStorage.setItem(STORE, JSON.stringify({ utm, referrer: document.referrer || undefined }));
  } catch {}
}

export function attribution(): Attribution {
  try {
    const stored = sessionStorage.getItem(STORE);
    if (stored) return JSON.parse(stored) as Attribution;
  } catch {}
  return { utm: {} };
}

export function track(event: CheckEvent, props: { domain?: string; score?: number; channel?: 'x' | 'linkedin' } = {}) {
  try {
    const body = JSON.stringify({ event, ...props, ...attribution() });
    const blob = new Blob([body], { type: 'application/json' });
    if (!navigator.sendBeacon?.('/api/check/event', blob)) {
      fetch('/api/check/event', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => {});
    }
  } catch {}
}
