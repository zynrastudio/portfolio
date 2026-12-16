export type ThemePref = 'system' | 'light' | 'dark';

export const THEME_KEY = 'zynra-theme';
export const THEME_EVENT = 'zynra-theme-change';

// Used when localStorage is unavailable (e.g. storage blocked), so the switcher still reflects the choice.
let memoryPref: ThemePref = 'system';

export function readThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return memoryPref;
  }
}

export function applyTheme(pref: ThemePref) {
  memoryPref = pref;
  try {
    if (pref === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch {}
  const light = pref === 'light' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  window.dispatchEvent(new Event(THEME_EVENT));
}

/** Runs before first paint (inline in <head>) so the page never flashes the wrong theme. */
export const themeScript = `(function(){try{var k='${THEME_KEY}',m=matchMedia('(prefers-color-scheme: light)'),d=document.documentElement;function a(){var p=localStorage.getItem(k);d.dataset.theme=p==='light'||p==='dark'?p:(m.matches?'light':'dark')}a();m.addEventListener('change',function(){if(!localStorage.getItem(k))a();window.dispatchEvent(new Event('${THEME_EVENT}'))})}catch(e){}})()`;
