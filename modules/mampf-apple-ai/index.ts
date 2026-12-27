import { requireOptionalNativeModule } from 'expo';

export type AppleAiStatus = 'available' | 'off' | 'loading' | 'unsupported';
type Native = { status(): AppleAiStatus; generate(request: string): Promise<string> };

const native = requireOptionalNativeModule<Native>('MampfAppleAi');

/** Kostenlose KI auf dem iPhone: bereit, ausgeschaltet, lädt noch oder nicht unterstützt (auch Android). */
export const appleAiStatus = (): AppleAiStatus => native?.status() ?? 'unsupported';

/** Antwort als JSON-Text: { ok: string } oder { err: string, msg?: string }. */
export const appleAiGenerate = (request: unknown): Promise<string> =>
  native ? native.generate(JSON.stringify(request)) : Promise.resolve('{"err":"unsupported"}');
