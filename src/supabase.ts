import 'react-native-url-polyfill/auto';
import * as SecureStore from 'expo-secure-store';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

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

/** null, solange Supabase nicht eingerichtet ist. Dann läuft Mampf rein lokal. */
export const supabase: SupabaseClient | null =
  url && anon
    ? createClient(url, anon, {
        auth: { storage: secure, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: 'pkce' },
      })
    : null;

/** Ziel des Anmelde-Links in der E-Mail (muss in Supabase als Weiterleitung erlaubt sein). */
export const LOGIN_URL = 'mampf://login';

/** Anmelde-Link aus der E-Mail verarbeiten. Gibt eine Meldung zurück oder null, wenn es kein Anmelde-Link ist. */
export async function handleLoginUrl(link: string | null): Promise<{ ok: boolean; text: string } | null> {
  if (!supabase || !link || !link.startsWith(LOGIN_URL)) return null;
  const q = new URLSearchParams(link.replace(/^[^?#]*[?#]?/, '').replace('#', '&'));
  const code = q.get('code');
  if (!code) return q.get('error') ? { ok: false, text: 'Der Link ist abgelaufen oder wurde schon benutzt. Bitte fordere einen neuen an.' } : null;
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return error
    ? { ok: false, text: 'Anmelden hat nicht geklappt. Bitte fordere den Link auf diesem Handy neu an und öffne die neueste E-Mail.' }
    : { ok: true, text: 'Du bist angemeldet.' };
}
