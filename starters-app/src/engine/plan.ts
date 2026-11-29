import type { Attempt, ExamMode, Question, Skill } from '../types';
import { allQuestions } from './generate';
import { usable, SKILL_JA, MODE_JA, templateFor } from './exams';
import { computeMastery, pickPractice, weakList } from './mastery';
import type { RunSpec } from '../ui/ctx';

export const pool = (skill: Skill, mode: ExamMode): Question[] =>
  allQuestions().filter((q) => usable(q) && q.skill === skill && (mode === 'both' || q.examMode === mode || q.examMode === 'both'));

export function practiceSpec(title: string, skill: Skill, qs: Question[], mode: ExamMode = 'both'): RunSpec {
  return { title, kind: 'practice', mode, skill, short: false, questions: qs, minutes: null, maxPlays: null };
}
export function practiceFromPool(title: string, skill: Skill, mode: ExamMode, count: number, attempts: Attempt[], p?: Question[], weakKeys?: string[]): RunSpec {
  const qs = pickPractice(p ?? pool(skill, mode), attempts, count, Date.now(), weakKeys);
  return practiceSpec(title, skill, qs, mode);
}
const SPELL = new Set(['spelling', 'clue_write', 'spelling_listening']);
const GRAM = new Set(['grammar_fill', 'preposition', 'interactive_dialogue', 'factual_fill']);
export const spellingPool = () => allQuestions().filter((q) => usable(q) && SPELL.has(q.questionType));
export const grammarPool = () => allQuestions().filter((q) => usable(q) && (GRAM.has(q.questionType) || q.grammarTags.length > 0) && q.skill !== 'speaking');

/** 苦手克服：苦手な単語・文法・問題タイプ（語彙→文法→形式の順）に関わる問題を、新しい問題も混ぜて出す */
export function weakSpec(attempts: Attempt[], count = 10): { spec: RunSpec | null; keys: string[] } {
  const m = computeMastery(attempts);
  const keys = [...weakList(m, 'v:', 4), ...weakList(m, 'g:', 3), ...weakList(m, 'q:', 2)].map((x) => x.key);
  if (!keys.length) return { spec: null, keys };
  const p = allQuestions().filter((q) => usable(q) && q.skill !== 'speaking' && q.format !== 'speaking');
  return { spec: practiceFromPool('苦手克服', 'reading_writing', 'both', count, attempts, p, keys), keys };
}
export const examTitle = (mode: 'paper' | 'digital', skill: Skill) => `${MODE_JA[mode]} ${SKILL_JA[skill]}`;
export const partLabelsOf = (mode: 'paper' | 'digital', skill: Skill) => Object.fromEntries(templateFor(mode, skill).parts.map((p) => [p.part, p.label]));
