import { supabase } from './supabase';
import { getState, onLocalChange, scheduleFlush } from './storage';

// Abgleich der lokalen Daten mit dem Mampf-Konto (Tabelle "kv"). Pro Schlüssel gewinnt die neuere Änderung.
let userId: string | null = null;
const dirty = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;
let unsub: (() => void) | null = null;

/** Lädt die Daten aus dem Konto, führt sie mit den lokalen zusammen. true = lokale Daten haben sich geändert. */
export async function startSync(uid: string): Promise<boolean> {
  if (!supabase) return false;
  userId = uid;
  const st = getState();
  // Seitenweise laden: Supabase liefert höchstens 1.000 Zeilen je Anfrage, das Tagebuch wächst um eine pro Tag.
  const rows: { key: string; value: string; updated_at: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from('kv').select('key,value,updated_at').eq('user_id', uid).order('key').range(from, from + 999);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  // Erste Anmeldung mit diesem Konto auf diesem Gerät: Was im Konto liegt, gewinnt (sonst würde ein frisches,
  // leeres Profil die echten Daten überschreiben). Nur Schlüssel, die es im Konto nicht gibt, werden hochgeladen.
  const first = st.uid !== uid;
  let changed = false;
  const remote = new Map<string, number>();
  for (const r of rows) {
    const rts = Date.parse(r.updated_at) || 0;
    remote.set(r.key, rts);
    const lts = st.ts[r.key] || 0;
    const dts = st.del[r.key] || 0;
    if (first || (rts > lts && rts > dts)) {
      if (st.data[r.key] !== r.value) changed = true;
      st.data[r.key] = r.value;
      st.ts[r.key] = rts;
      delete st.del[r.key];
    }
  }
  for (const k of Object.keys(st.data)) if (!remote.has(k) || (!first && (st.ts[k] || 0) > (remote.get(k) || 0))) dirty.add(k);
  if (!first) for (const [k, dts] of Object.entries(st.del)) if (remote.has(k) && dts > (remote.get(k) || 0)) dirty.add(k);
  st.uid = uid;
  scheduleFlush();
  unsub?.();
  unsub = onLocalChange((k) => {
    dirty.add(k);
    schedule();
  });
  await push();
  return changed;
}

export function stopSync() {
  userId = null;
  unsub?.();
  unsub = null;
  dirty.clear();
  if (timer) clearTimeout(timer);
  timer = null;
}

function schedule() {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    push().catch(() => schedule());
  }, 2000);
}

async function push() {
  if (!supabase || !userId || !dirty.size) return;
  const st = getState();
  const keys = [...dirty];
  dirty.clear();
  const ups = keys
    .filter((k) => k in st.data)
    .map((k) => ({ user_id: userId!, key: k, value: st.data[k], updated_at: new Date(st.ts[k] || Date.now()).toISOString() }));
  const dels = keys.filter((k) => !(k in st.data));
  try {
    for (let i = 0; i < ups.length; i += 200) {
      const { error } = await supabase.from('kv').upsert(ups.slice(i, i + 200));
      if (error) throw error;
    }
    if (dels.length) {
      const { error } = await supabase.from('kv').delete().eq('user_id', userId).in('key', dels);
      if (error) throw error;
    }
  } catch (e) {
    keys.forEach((k) => dirty.add(k)); // später erneut versuchen
    throw e;
  }
}
