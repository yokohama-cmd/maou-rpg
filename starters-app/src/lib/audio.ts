// 端末の読み上げ機能（Web Speech API）で英語を再生する。オリジナル音声の代わりの仮音源。
export const ttsAvailable = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
let voiceCache: SpeechSynthesisVoice | null = null;
function pickVoice(): SpeechSynthesisVoice | null {
  if (!ttsAvailable()) return null;
  const vs = speechSynthesis.getVoices();
  if (!vs.length) return null;
  voiceCache = vs.find((v) => v.lang === 'en-GB') ?? vs.find((v) => v.lang.startsWith('en')) ?? null;
  return voiceCache;
}
export function hasEnglishVoice(): boolean { return !!pickVoice(); }
export function speak(text: string, opts: { volume: number; rate: number; onEnd?: () => void; onError?: () => void }): void {
  if (!ttsAvailable()) { opts.onError?.(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice(); if (v) u.voice = v;
  u.lang = v?.lang ?? 'en-GB'; u.volume = opts.volume; u.rate = opts.rate;
  u.onend = () => opts.onEnd?.();
  u.onerror = () => opts.onError?.();
  speechSynthesis.speak(u);
}
export function stopSpeak() { if (ttsAvailable()) speechSynthesis.cancel(); }
