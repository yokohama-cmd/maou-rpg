import { describe, expect, it } from 'vitest';
import { allQuestions } from './generate';
import { TEMPLATES, buildExam, usable } from './exams';
import { isCorrect, evalSpeaking } from './grading';
import { computeMastery, pickPractice } from './mastery';
import { estimate } from './shields';
import { VOCAB } from '../data/vocab';
import type { Attempt } from '../types';

const Q = allQuestions();
describe('問題データの検証', () => {
  it('IDが重複しない', () => { expect(new Set(Q.map((q) => q.id)).size).toBe(Q.length); });
  it('全問に出典情報があり、公式と偽っていない', () => {
    for (const q of Q) {
      expect(q.sourceTitle.length).toBeGreaterThan(0);
      expect(q.sourceType).toBe('original');
      expect(q.copyrightStatus).toBe('original');
      expect(q.examYear).toBeNull(); expect(q.examYearVerified).toBe(false);
      expect(q.formatVersion).toBeTruthy();
    }
  });
  it('正解が必ず選択肢の中にある／文字入力問題は正解が空でない', () => {
    for (const q of Q) {
      if (q.format === 'speaking') { expect(q.correctAnswer).toBeTruthy(); continue; }
      expect(q.correctAnswer, q.id).toBeTruthy();
      if (q.choices) { expect(q.choices, q.id).toContain(q.correctAnswer); expect(new Set(q.choices).size, q.id).toBe(q.choices.length); }
      expect(isCorrect(q, String(q.correctAnswer)), q.id).toBe(true);
    }
  });
  it('聞き取り問題には読み上げ原稿がある', () => { for (const q of Q.filter((x) => x.skill === 'listening')) { expect(q.transcript, q.id).toBeTruthy(); expect(q.audioSource).toBe('tts'); } });
  it('絵の選択肢は重複せず、正解の単語を含む', () => {
    for (const q of Q.filter((x) => x.format === 'pick_picture' && x.choiceStyle === 'picture')) expect(q.choices).toContain(q.correctAnswer);
  });
  it('使用する語彙タグがすべて語彙リストにある（色・数字を除く）', () => {
    const w = new Set(VOCAB.map((v) => v.word));
    const extra = new Set(['red','blue','green','yellow','pink','orange','purple','brown','black','white']);
    for (const q of Q) for (const t of q.vocabularyTags) expect(w.has(t) || extra.has(t), q.id + ':' + t).toBe(true);
  });
});
describe('模擬試験テンプレート', () => {
  const total = (id: string) => TEMPLATES.find((t) => t.id === id)!.parts.reduce((s, p) => s + p.count, 0);
  it('問題数・パート数が仕様どおり', () => {
    expect([total('paper-listening'), TEMPLATES.find((t) => t.id === 'paper-listening')!.parts.length]).toEqual([20, 4]);
    expect([total('paper-reading_writing'), TEMPLATES.find((t) => t.id === 'paper-reading_writing')!.parts.length]).toEqual([25, 5]);
    expect([total('digital-listening'), TEMPLATES.find((t) => t.id === 'digital-listening')!.parts.length]).toEqual([20, 5]);
    expect([total('digital-reading_writing'), TEMPLATES.find((t) => t.id === 'digital-reading_writing')!.parts.length]).toEqual([25, 5]);
    expect(TEMPLATES.find((t) => t.id === 'paper-speaking')!.parts.length).toBe(4);
    expect(TEMPLATES.find((t) => t.id === 'digital-speaking')!.parts.length).toBe(4);
  });
  it('時間制限が仕様どおり', () => {
    const m = (id: string) => TEMPLATES.find((t) => t.id === id)!.minutes;
    expect([m('paper-listening'), m('paper-reading_writing'), m('digital-listening'), m('digital-reading_writing')]).toEqual([20, 20, 40, 25]);
  });
  it('全テンプレートで不足なく本番サイズが組める／紙とデジタルで問題が混ざらない', () => {
    for (const t of TEMPLATES) {
      const e = buildExam(t, new Map(), false, 1);
      expect(e.shortage, t.id).toEqual([]);
      expect(e.questions.length).toBe(t.parts.reduce((s, p) => s + p.count, 0));
      expect(new Set(e.questions.map((q) => q.id)).size).toBe(e.questions.length);
      for (const q of e.questions) { expect(q.examMode === t.mode || q.examMode === 'both').toBe(true); expect(usable(q)).toBe(true); }
      if (t.skill !== 'speaking') for (const q of e.questions) expect(q.examMode).toBe(t.mode);
    }
  });
  it('正解未確認の問題は模試に出ない', () => {
    const t = TEMPLATES[0];
    const saved = Q.map((q) => q.answerVerified);
    Q.forEach((q) => { q.answerVerified = false; });
    expect(buildExam(t, new Map(), false, 1).questions.length).toBe(0);
    Q.forEach((q, i) => { q.answerVerified = saved[i]; });
  });
});
describe('採点・分析', () => {
  it('採点：大文字小文字・空白を無視、別解を受け付ける', () => {
    const n = Q.find((q) => q.id.includes('num-7'))!;
    expect(isCorrect(n, ' 7 ')).toBe(true); expect(isCorrect(n, 'Seven')).toBe(true); expect(isCorrect(n, '8')).toBe(false); expect(isCorrect(n, '')).toBe(false);
  });
  it('Speaking：キーワードを含めば満点、無言は0', () => {
    const q = Q.find((x) => x.id === 'sp2-what-cat')!;
    expect(evalSpeaking(q, "It's a cat", false).score).toBe(1);
    expect(evalSpeaking(q, 'dog', false).score).toBe(0.5);
    expect(evalSpeaking(q, '', false).score).toBe(0);
  });
  const mk = (qid: string, correct: boolean, ts: number): Attempt => ({ qid, sessionId: 's', kind: 'practice', skill: 'listening', mode: 'both', correct, ms: 3000, ts, keys: ['v:cat'], answer: '' });
  it('定着の判定：異なる3問で連続正解', () => {
    expect(computeMastery([mk('a', true, 1), mk('a', true, 2), mk('a', true, 3)]).get('v:cat')!.level).not.toBe('定着');
    expect(computeMastery([mk('a', true, 1), mk('b', true, 2), mk('c', true, 3)]).get('v:cat')!.level).toBe('定着');
  });
  it('間違いが続くと苦手度が上がる', () => {
    const w = computeMastery([mk('a', false, 1), mk('b', false, 2)]).get('v:cat')!.weakness;
    const g = computeMastery([mk('a', true, 1), mk('b', true, 2)]).get('v:cat')!.weakness;
    expect(w).toBeGreaterThan(g);
  });
  it('苦手な語の問題が優先され、新しい問題も混ざる', () => {
    const pool = Q.filter((q) => q.skill === 'reading_writing' && q.examMode === 'paper');
    const bad = pool.find((q) => q.vocabularyTags.includes('apple'))!;
    const at: Attempt[] = [0, 1, 2].map((i) => ({ qid: bad.id + i, sessionId: 's', kind: 'practice', skill: 'reading_writing', mode: 'paper', correct: false, ms: 5000, ts: Date.now() - 1e9 - i, keys: ['v:apple'], answer: '' }));
    const picked = pickPractice(pool, at, 10, 42);
    expect(picked.length).toBe(10);
    expect(picked.filter((q) => q.vocabularyTags.includes('apple')).length).toBeGreaterThan(0);
    expect(new Set(picked.map((q) => q.id)).size).toBe(10);
  });
  it('Shields目安：試験が無ければ推定なし、少数なら信頼度低', () => {
    expect(estimate('listening', []).shields).toBeNull();
    const e = estimate('listening', [{ id: '1', kind: 'exam', mode: 'paper', skill: 'listening', short: false, startedAt: 0, endedAt: 1, total: 20, correct: 19, seconds: 600, qids: [], wrongQids: [] }]);
    expect([e.shields, e.confidence]).toEqual([5, '低']);
  });
});
