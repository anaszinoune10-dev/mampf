import { File, Paths } from 'expo-file-system';

// Alle Mampf-Daten (localStorage-Schlüssel "mampf:*") liegen zusätzlich in einer Datei im Dokumentordner.
// Diese Datei ist maßgeblich: Beim Start wird die Web-Oberfläche daraus befüllt.
// Je Schlüssel merken wir uns, wann er zuletzt geändert wurde (für den Abgleich mit dem Konto).
const store = new File(Paths.document, 'mampf-data.json');

type State = { v: 2; data: Record<string, string>; ts: Record<string, number>; del: Record<string, number>; uid?: string };
let st: State = { v: 2, data: {}, ts: {}, del: {} };
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<(key: string) => void>();

export function loadData(): Record<string, string> {
  try {
    if (store.exists) {
      const raw = JSON.parse(store.textSync());
      if (raw && raw.v === 2) st = { v: 2, data: raw.data || {}, ts: raw.ts || {}, del: raw.del || {}, uid: raw.uid };
      else if (raw && typeof raw === 'object') st = { v: 2, data: raw, ts: {}, del: {} }; // altes Format
    }
  } catch {
    st = { v: 2, data: {}, ts: {}, del: {} };
  }
  return { ...st.data };
}

export const getState = () => st;

function flush() {
  timer = null;
  try {
    store.write(JSON.stringify(st));
  } catch (e) {
    console.warn('Speichern fehlgeschlagen', e);
  }
}
export function scheduleFlush() {
  if (!timer) timer = setTimeout(flush, 300);
}

/** Änderung aus der Web-Oberfläche übernehmen. */
export function applyChange(op: 'set' | 'remove' | 'clear', key?: string, value?: string) {
  const now = Date.now();
  const touched: string[] = [];
  if (op === 'clear') {
    for (const k of Object.keys(st.data)) {
      st.del[k] = now;
      touched.push(k);
    }
    st.data = {};
    st.ts = {};
  } else if (op === 'set' && key) {
    if (st.data[key] === value) return;
    st.data[key] = value ?? '';
    st.ts[key] = now;
    delete st.del[key];
    touched.push(key);
  } else if (op === 'remove' && key) {
    if (!(key in st.data)) return;
    delete st.data[key];
    delete st.ts[key];
    st.del[key] = now;
    touched.push(key);
  }
  scheduleFlush();
  touched.forEach((k) => listeners.forEach((l) => l(k)));
}

export function onLocalChange(fn: (key: string) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
