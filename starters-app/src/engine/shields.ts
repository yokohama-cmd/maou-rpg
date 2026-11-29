import type { SessionRec, Skill } from '../types';
export interface Estimate { skill: Skill; shields: number | null; pct: number | null; n: number; confidence: '推定なし' | '低' | '中' | '高' }
// アプリ独自の目安です。Cambridge公式の換算ではありません。
export function toShields(pct: number): number { return pct >= 90 ? 5 : pct >= 75 ? 4 : pct >= 60 ? 3 : pct >= 40 ? 2 : 1; }
export function estimate(skill: Skill, sessions: SessionRec[]): Estimate {
  const ex = sessions.filter((s) => s.kind === 'exam' && s.skill === skill && s.total > 0).sort((a, b) => a.endedAt - b.endedAt).slice(-5);
  if (!ex.length) return { skill, shields: null, pct: null, n: 0, confidence: '推定なし' };
  const pct = (ex.reduce((s, x) => s + x.correct, 0) / ex.reduce((s, x) => s + x.total, 0)) * 100;
  const n = ex.length;
  return { skill, shields: toShields(pct), pct, n, confidence: n >= 6 ? '高' : n >= 3 ? '中' : '低' };
}
