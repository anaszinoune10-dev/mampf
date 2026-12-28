import 'react-native-url-polyfill/auto';
import * as SecureStore from 'expo-secure-store';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { t } from './i18n';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// Sitzung sicher im Schlüsselbund speichern (SecureStore erlaubt max. ~2 KB je Eintrag, daher aufteilen).
const CHUNK = 1800;
const secure = {
  async getItem(key: string) {
    const n = Number(await SecureStore.getItemAsync(key + '.n'));
    if (!n) return SecureStore.getItemAsync(key);
    let out = '';
    for (let i = 0; i < n; i++) out += (await SecureStore.getItemAsync(`${key}.${i}`)) || '';
    return out;
  },
  async setItem(key: string, value: string) {
    const parts = Math.ceil(value.length / CHUNK);
    for (let i = 0; i < parts; i++) await SecureStore.setItemAsync(`${key}.${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK));
    await SecureStore.setItemAsync(key + '.n', String(parts));
  },
  async removeItem(key: string) {
    const n = Number(await SecureStore.getItemAsync(key + '.n'));
    for (let i = 0; i < n; i++) await SecureStore.deleteItemAsync(`${key}.${i}`);
    await SecureStore.deleteItemAsync(key + '.n');
    await SecureStore.deleteItemAsync(key);
  },
};

const STORAGE_KEY = 'mampf-auth';
const VERIFIER = STORAGE_KEY + '-code-verifier'; // Gegenschlüssel zum zuletzt verschickten Anmelde-Link
const WAIT = 12000;

const timed = async (input: RequestInfo | URL, init?: RequestInit) => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), WAIT);
  try {
    return await fetch(input, { ...init, signal: c.signal });
  } finally {
    clearTimeout(t);
  }
};

let unsure = false;
/** Anmelde-Anfragen nicht endlos warten lassen und kurze Verbindungsabbrüche abfangen. */
const authFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const u = String(input instanceof Request ? input.url : input);
  if (u.includes('/auth/v1/otp')) {
    try {
      return await timed(input, init);
    } catch {
      // Die Antwort ging verloren, die E-Mail ist aber meist schon unterwegs. Als Fehler gemeldet würde die Bibliothek
      // den Gegenschlüssel löschen, und der Link in dieser E-Mail wäre wertlos.
      unsure = true;
      return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
  }
  if (u.includes('grant_type=pkce')) return timed(input, init).catch(() => timed(input, init));
  return fetch(input, init);
};

/** null, solange Supabase nicht eingerichtet ist. Dann läuft Mampf rein lokal. */
export const supabase: SupabaseClient | null =
  url && anon
    ? createClient(url, anon, {
        global: { fetch: authFetch },
        auth: { storageKey: STORAGE_KEY, storage: secure, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: 'pkce' },
      })
    : null;

/** Ziel des Anmelde-Links in der E-Mail (muss in Supabase als Weiterleitung erlaubt sein). */
export const LOGIN_URL = 'mampf://login';

const PAUSE = 60000; // Supabase verschickt höchstens eine E-Mail pro Minute
let sentAt = 0;
/** Sekunden, bis ein neuer Link angefordert werden darf. */
export const linkWait = () => Math.max(0, Math.ceil((sentAt + PAUSE - Date.now()) / 1000));

/** Anmelde-Link anfordern: 'sent', 'unsure' (keine Antwort, E-Mail vermutlich unterwegs) oder 'limited' (zu schnell hintereinander). */
export async function sendLoginLink(email: string): Promise<'sent' | 'unsure' | 'limited'> {
  if (linkWait()) return 'limited';
  const before = await secure.getItem(VERIFIER);
  unsure = false;
  const { error } = await supabase!.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: LOGIN_URL } });
  if (error) {
    if (before) await secure.setItem(VERIFIER, before); // der Link aus der vorigen E-Mail bleibt gültig
    if (error.status !== 429) throw error;
    const s = Number(error.message.match(/after (\d+) sec/)?.[1]);
    if (!s) throw new Error(t('Gerade wurden zu viele E-Mails verschickt. Bitte versuch es in einer Stunde noch einmal.'));
    sentAt = Date.now() - PAUSE + s * 1000;
    return 'limited';
  }
  sentAt = Date.now();
  return unsure ? 'unsure' : 'sent';
}

/** Anmelde-Link aus der E-Mail verarbeiten. Gibt eine Meldung zurück oder null, wenn es kein Anmelde-Link ist. */
export async function handleLoginUrl(link: string | null): Promise<{ ok: boolean; text: string } | null> {
  if (!supabase || !link || !link.startsWith(LOGIN_URL)) return null;
  const q = new URLSearchParams(link.replace(/^[^?#]*[?#]?/, '').replace('#', '&'));
  const code = q.get('code');
  if (!code) return q.get('error') ? { ok: false, text: t('Der Link ist abgelaufen oder wurde schon benutzt. Bitte fordere einen neuen an.') } : null;
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return error
    ? { ok: false, text: t('Anmelden hat nicht geklappt. Bitte fordere den Link auf diesem Handy neu an und öffne die neueste E-Mail.') }
    : { ok: true, text: t('Du bist angemeldet.') };
}
