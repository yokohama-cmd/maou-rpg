import type { Attempt, Question } from '../types';
import { TOPIC_JA } from '../data/vocab';
import { mulberry32 } from './rng';

export type Level = '未学習' | '学習中' | 'もう少し' | '定着' | '安定';
export const LEVELS: Level[] = ['未学習', '学習中', 'もう少し', '定着', '安定'];
export const GRAMMAR_JA: Record<string, string> = {
  be_verb: 'be動詞（am/is/are）', have_has: 'have / has', can_cant: 'can / can\'t', this_that: 'this / that', these_those: 'these / those', a_an: 'a / an', plural: '単数・複数',
  preposition: '前置詞（in/on/under）', question_words: '疑問詞', imperative: '命令文', present_simple: '現在形', possessive: '所有格', pronoun: '代名詞', there_is_are: 'there is / are',
  numbers: '数字', colours: '色', alphabet: 'アルファベット・つづり',
};
export const QTYPE_JA: Record<string, string> = {
  picture_listening: '絵を聞いて選ぶ', minimal_pairs: '似た音の聞き分け', spelling_listening: 'つづりの聞き取り', number_listening: '数字の聞き取り', preposition: '前置詞（場所）', colour_listening: '色の聞き取り',
  interactive_dialogue: '会話の返事', story_scene: 'ストーリーの聞き取り', picture_true_false: '絵と文（○×）', clue_write: 'ヒントから単語を書く', spelling: 'スペル', grammar_fill: '文法の空らん',
  factual_fill: '説明文の空らん', story_choice: '短い文章の読解', story_one_word: '一語で答える読解', text_to_picture: '説明と絵の一致', message_to_picture: 'メッセージの読解',
  scene_where: '場面（どこ？）', object_what: 'ものの名前', object_colour: 'ものの色', picture_count: '数を答える', picture_tell: '絵を説明する', personal: '自分について', vocab_flash: '単語',
};
export function keysOf(q: Question): string[] {
  const k: string[] = [];
  q.vocabularyTags.forEach((v) => k.push('v:' + v));
  q.grammarTags.forEach((g) => k.push('g:' + g));
  q.topicTags.forEach((t) => { if (t in TOPIC_JA) k.push('t:' + t); });
  k.push('q:' + q.questionType);
  return k;
}
export function keyLabel(key: string): string {
  const [t, v] = [key[0], key.slice(2)];
  if (t === 'v') return v;
  if (t === 'g') return GRAMMAR_JA[v] ?? v;
  if (t === 't') return TOPIC_JA[v as keyof typeof TOPIC_JA] ?? v;
  return QTYPE_JA[v] ?? v;
}
export interface Mastery { key: string; n: number; correct: number; recentAcc: number; streakCorrect: number; streakWrong: number; distinctCorrect: number; lastWrongTs: number | null; avgMs: number; level: Level; weakness: number }

export function computeMastery(attempts: Attempt[]): Map<string, Mastery> {
  const by = new Map<string, Attempt[]>();
  for (const a of attempts) for (const k of a.keys) { if (!by.has(k)) by.set(k, []); by.get(k)!.push(a); }
  const out = new Map<string, Mastery>();
  for (const [key, list] of by) {
    const l = list.slice().sort((a, b) => a.ts - b.ts);
    const recent = l.slice(-5);
    const recentAcc = recent.filter((a) => a.correct).length / recent.length;
    let sc = 0; for (let i = l.length - 1; i >= 0 && l[i].correct; i--) sc++;
    let sw = 0; for (let i = l.length - 1; i >= 0 && !l[i].correct; i--) sw++;
    const distinct = new Set(l.filter((a) => a.correct).map((a) => a.qid)).size;
    const wrongs = l.filter((a) => !a.correct);
    const avgMs = l.reduce((s, a) => s + a.ms, 0) / l.length;
    // 定着＝連続3回正解かつ 異なる問題3つで正解／安定＝連続5回かつ異なる4問かつ直近正答率90%以上
    let level: Level = '学習中';
    if (sc >= 5 && distinct >= 4 && recentAcc >= 0.9) level = '安定';
    else if (sc >= 3 && distinct >= 3) level = '定着';
    else if (recentAcc >= 0.6 && l.length >= 2) level = 'もう少し';
    const lvW = { 未学習: 0.4, 学習中: 0.6, もう少し: 0.3, 定着: 0.1, 安定: 0 }[level];
    const slow = Math.min(avgMs / 20000, 1);
    const weakness = Math.min(1, 0.45 * (1 - recentAcc) + 0.25 * (Math.min(sw, 3) / 3) + 0.1 * slow + 0.2 * lvW);
    out.set(key, { key, n: l.length, correct: l.filter((a) => a.correct).length, recentAcc, streakCorrect: sc, streakWrong: sw, distinctCorrect: distinct, lastWrongTs: wrongs.length ? wrongs[wrongs.length - 1].ts : null, avgMs, level, weakness });
  }
  return out;
}
export const levelOf = (m: Map<string, Mastery>, key: string): Level => m.get(key)?.level ?? '未学習';

export function weakList(m: Map<string, Mastery>, prefix: string, limit = 8): Mastery[] {
  return [...m.values()].filter((x) => x.key.startsWith(prefix) && x.n >= 2 && x.recentAcc < 0.8 && x.level !== '定着' && x.level !== '安定').sort((a, b) => b.weakness - a.weakness).slice(0, limit);
}

/** 苦手を優先しつつ、未出題の新しい問題も混ぜて選ぶ。同じ問題ばかりにならないよう直近出題は下げる */
export function pickPractice(pool: Question[], attempts: Attempt[], count: number, seed = Date.now(), weakKeys?: string[]): Question[] {
  const r = mulberry32(seed);
  const m = computeMastery(attempts);
  const last = new Map<string, number>();
  attempts.forEach((a) => last.set(a.qid, Math.max(last.get(a.qid) ?? 0, a.ts)));
  const now = Date.now();
  const scored = pool.map((q) => {
    const ks = keysOf(q);
    const ws = ks.map((k) => (weakKeys?.includes(k) ? 1 : m.get(k)?.weakness ?? 0.4));
    let s = ws.reduce((a, b) => a + b, 0) / ws.length;
    if (weakKeys && ks.some((k) => weakKeys.includes(k))) s += 0.6;
    const seenAt = last.get(q.id);
    if (seenAt && now - seenAt < 86400000) s *= 0.4; // 24時間以内に解いた問題は後回し
    return { q, s: s * (0.6 + 0.8 * r()), unseen: !seenAt };
  });
  scored.sort((a, b) => b.s - a.s);
  const unseenNeed = Math.ceil(count * 0.3);
  const unseen = scored.filter((x) => x.unseen).slice(0, unseenNeed);
  const rest = scored.filter((x) => !unseen.includes(x));
  const picked = [...unseen, ...rest.slice(0, count - unseen.length)];
  return picked.slice(0, count).map((x) => x.q).sort(() => r() - 0.5);
}
