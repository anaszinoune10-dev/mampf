import { File, Paths } from 'expo-file-system';

// Alle Mampf-Daten (localStorage-Schlüssel "mampf:*") werden zusätzlich in einer Datei
// im Dokumentordner gesichert. So bleiben sie erhalten, auch wenn iOS den WebView-Speicher leert.
const store = new File(Paths.document, 'mampf-data.json');
let data: Record<string, string> = {};
let timer: ReturnType<typeof setTimeout> | null = null;

export function loadData(): Record<string, string> {
  try {
    if (store.exists) data = JSON.parse(store.textSync()) || {};
  } catch {
    data = {};
  }
  return data;
}

function flush() {
  timer = null;
  try {
    store.write(JSON.stringify(data));
  } catch (e) {
    console.warn('Speichern fehlgeschlagen', e);
  }
}

export function applyChange(op: 'set' | 'remove' | 'clear', key?: string, value?: string) {
  if (op === 'clear') data = {};
  else if (op === 'set' && key) data[key] = value ?? '';
  else if (op === 'remove' && key) delete data[key];
  if (!timer) timer = setTimeout(flush, 300);
}
