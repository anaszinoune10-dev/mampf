import { requireOptionalNativeModule } from 'expo';

export type SpeechEvent = { text: string; final: boolean; state: 'on' | 'idle'; err?: string };
type Native = {
  call(name: string, json: string): Promise<string>;
  addListener(event: 'speech', fn: (e: SpeechEvent) => void): { remove(): void };
};

const native = requireOptionalNativeModule<Native>('MampfNative');

export const hasNative = !!native;

/** Ruft eine iPhone-Funktion auf. Antwort: { ok: … } oder { err: string }. */
export async function nativeCall(name: string, arg: unknown = {}): Promise<{ ok?: unknown; err?: string }> {
  if (!native) return { err: 'unsupported' };
  try {
    return JSON.parse(await native.call(name, JSON.stringify(arg)));
  } catch {
    return { err: 'error' };
  }
}

export const onSpeech = (fn: (e: SpeechEvent) => void) => native?.addListener('speech', fn);
