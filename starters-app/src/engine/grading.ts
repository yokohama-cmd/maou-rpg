import type { Question } from '../types';
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!?。]$/g, '');
export function isCorrect(q: Question, answer: string): boolean {
  if (q.format === 'speaking') return false; // Speaking は別途採点
  const a = norm(answer);
  if (!a) return false;
  const ok = [q.correctAnswer, ...(q.acceptedAnswers ?? [])].flat().filter(Boolean).map((x) => norm(String(x)));
  return ok.includes(a);
}
export interface SpeakEval { understood: boolean; vocab: boolean; answered: boolean; audible: boolean; info: boolean; score: number }
/** 端末内の簡易判定（参考）。公式の採点ではありません。 */
export function evalSpeaking(q: Question, transcript: string, recorded: boolean): SpeakEval {
  const t = norm(transcript);
  const kws = (q.keywords ?? []).map(norm);
  const hit = kws.length === 0 ? t.length > 0 : kws.some((k) => new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(t));
  const audible = t.length > 0 || recorded;
  const answered = t.length > 0 || recorded;
  const vocab = kws.length === 0 ? t.length > 0 : hit;
  const info = hit;
  const understood = answered;
  const score = hit ? 1 : answered ? 0.5 : 0;
  return { understood, vocab, answered, audible, info, score };
}
