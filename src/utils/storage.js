// All persistence goes through here (localStorage, fake latency) so a real API can replace it.
const KEY = 'amber:v1';
export const EVENT = 'amber:storage';
const empty = () => ({ workspaces: [], currentId: null, theme: 'light' });

export const delay = (ms = 700) => new Promise((r) => setTimeout(r, ms));
export const uid = () => Math.random().toString(36).slice(2, 9);

export function load() {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return empty();
  }
}

export function hasSaved() {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* private mode: keep going in memory */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function reset() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}
