import type { ExamMode, ExamTemplate, Question, Skill } from '../types';
import { allQuestions } from './generate';
import { mulberry32 } from './rng';

// 紙：Listening 4パート20問／R&W 5パート25問／Speaking 4パート
// デジタル：Listening 5タスク20問／R&W 5タスク25問／Speaking 4タスク
// 問題数と構成は仕様書（公式形式ページの記載）どおり。各パートの中身は簡易再現です。
const P = (n: number, count: number, label: string) => ({ part: n, label, count });
export const TEMPLATES: ExamTemplate[] = [
  { id: 'paper-listening', mode: 'paper', skill: 'listening', minutes: 20, maxPlays: 2, parts: [
    P(1, 5, 'Part 1 きいて絵をえらぶ'), P(2, 5, 'Part 2 きいて書く（つづり・数字）'), P(3, 5, 'Part 3 きいて場所をえらぶ'), P(4, 5, 'Part 4 きいて色をえらぶ') ] },
  { id: 'paper-reading_writing', mode: 'paper', skill: 'reading_writing', minutes: 20, maxPlays: null, parts: [
    P(1, 5, 'Part 1 絵と文（○×）'), P(2, 5, 'Part 2 ヒントを読んで書く'), P(3, 5, 'Part 3 文字をおぎなう'), P(4, 5, 'Part 4 ぶんの空らんをうめる'), P(5, 5, 'Part 5 おはなしを読む') ] },
  { id: 'paper-speaking', mode: 'paper', skill: 'speaking', minutes: null, maxPlays: null, parts: [
    P(1, 3, 'Part 1 場面の絵'), P(2, 3, 'Part 2 ものの絵'), P(3, 3, 'Part 3 絵についての質問'), P(4, 3, 'Part 4 自分について') ] },
  { id: 'digital-listening', mode: 'digital', skill: 'listening', minutes: 40, maxPlays: 2, parts: [
    P(1, 4, 'Task 1 似た音の聞き分け'), P(2, 4, 'Task 2 ストーリーの場面'), P(3, 4, 'Task 3 メモ（つづり・数字）'), P(4, 4, 'Task 4 会話の返事'), P(5, 4, 'Task 5 絵の編集（近似）') ] },
  { id: 'digital-reading_writing', mode: 'digital', skill: 'reading_writing', minutes: 25, maxPlays: null, parts: [
    P(1, 5, 'Task 1 情報ポスター'), P(2, 5, 'Task 2 オンラインメッセージ'), P(3, 5, 'Task 3 つづり'), P(4, 5, 'Task 4 事実の文章'), P(5, 5, 'Task 5 コミック風ストーリー') ] },
  { id: 'digital-speaking', mode: 'digital', skill: 'speaking', minutes: null, maxPlays: null, parts: [
    P(1, 3, 'Task 1 場面の絵'), P(2, 3, 'Task 2 ものの絵'), P(3, 3, 'Task 3 絵についての質問'), P(4, 3, 'Task 4 自分について') ] },
];
export const templateFor = (mode: Exclude<ExamMode, 'both'>, skill: Skill) => TEMPLATES.find((t) => t.mode === mode && t.skill === skill)!;
export const SKILL_JA: Record<Skill, string> = { listening: 'Listening', reading_writing: 'Reading & Writing', speaking: 'Speaking' };
export const MODE_JA: Record<ExamMode, string> = { paper: '紙試験', digital: 'デジタル試験', both: '共通' };

export function usable(q: Question): boolean {
  return q.answerVerified && !!q.sourceTitle && (q.sourceType === 'original' || q.sourceType === 'similar' || q.canRedistribute);
}

export interface BuiltExam { template: ExamTemplate; questions: Question[]; short: boolean; shortage: string[]; officialCount: number }

/** lastSeen: 問題ID→最後に解いた時刻。長く見ていない問題を優先して出す */
export function buildExam(template: ExamTemplate, lastSeen: Map<string, number>, short: boolean, seed = Date.now()): BuiltExam {
  const r = mulberry32(seed);
  const all = allQuestions();
  const questions: Question[] = [];
  const shortage: string[] = [];
  for (const p of template.parts) {
    const want = short ? Math.max(2, Math.ceil(p.count / 2)) : p.count;
    const pool = all.filter((q) => usable(q) && q.skill === template.skill && q.partOrTask === p.part && (q.examMode === template.mode || q.examMode === 'both'));
    // 公式サンプル→公式出版→その他→オリジナル の順を優先（公式が入った場合に備える）
    const rank = (q: Question) => ({ official_sample: 0, official_published: 1, third_party: 2, original: 3, similar: 4 }[q.sourceType]);
    const scored = pool.map((q) => ({ q, k: rank(q) * 1e13 + (lastSeen.get(q.id) ?? 0) + r() * 1e9 })).sort((a, b) => a.k - b.k);
    const chosen = scored.slice(0, want).map((s) => s.q);
    if (chosen.length < want) shortage.push(`${p.label}: ${chosen.length}/${want}問`);
    questions.push(...chosen);
  }
  return { template, questions, short, shortage, officialCount: questions.filter((q) => q.sourceType === 'official_sample' || q.sourceType === 'official_published').length };
}
