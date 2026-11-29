import { useEffect, useMemo, useRef, useState } from 'react';
import type { Attempt, Question, SessionRec } from '../types';
import { isCorrect } from '../engine/grading';
import { keysOf } from '../engine/mastery';
import { addAttempts, putSession } from '../lib/db';
import { QuestionView } from './QuestionView';
import { SpeakingView, type SpeakResult } from './Speaking';
import { useApp, type RunSpec } from './ctx';

export interface Item { q: Question; answer: string; correct: boolean; score: number; ms: number }
export interface RunResult { session: SessionRec; items: Item[]; spec: RunSpec; timedOut: boolean }

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function Runner({ spec, onDone, onQuit }: { spec: RunSpec; onDone: (r: RunResult) => void; onQuit: () => void }) {
  const { settings, reload } = useApp();
  const exam = spec.kind === 'exam';
  const [i, setI] = useState(0);
  const [items, setItems] = useState<Item[]>([]);
  const [fb, setFb] = useState<{ correct: boolean; answer: string } | null>(null);
  const t0 = useRef(Date.now());
  const qStart = useRef(Date.now());
  const sid = useMemo(() => `${spec.kind}-${Date.now()}`, [spec]);
  const startedAt = useRef(Date.now());
  const [left, setLeft] = useState(spec.minutes ? spec.minutes * 60 : null);
  const finishing = useRef(false);
  const itemsRef = useRef<Item[]>([]);
  itemsRef.current = items;

  const finish = async (list: Item[], timedOut: boolean) => {
    if (finishing.current) return; finishing.current = true;
    const done = new Set(list.map((x) => x.q.id));
    const full = [...list, ...spec.questions.filter((q) => !done.has(q.id)).map((q) => ({ q, answer: '', correct: false, score: 0, ms: 0 }))]; // 時間切れの未回答は不正解
    const now = Date.now();
    const session: SessionRec = { id: sid, kind: spec.kind, mode: spec.mode, skill: spec.skill, short: spec.short, startedAt: startedAt.current, endedAt: now, total: full.length,
      correct: full.reduce((s, x) => s + x.score, 0), seconds: Math.round((now - t0.current) / 1000), qids: full.map((x) => x.q.id), wrongQids: full.filter((x) => x.score < 1).map((x) => x.q.id) };
    const attempts: Attempt[] = list.map((x) => ({ qid: x.q.id, sessionId: sid, kind: spec.kind, skill: x.q.skill, mode: spec.mode, correct: x.score >= 1, ms: x.ms, ts: now, keys: keysOf(x.q), answer: x.answer }));
    await addAttempts(attempts); await putSession(session); await reload();
    onDone({ session, items: full, spec, timedOut });
  };

  useEffect(() => {
    if (left === null) return;
    if (left <= 0) { finish(itemsRef.current, true); return; }
    const id = setTimeout(() => setLeft((l) => (l === null ? l : l - 1)), 1000);
    return () => clearTimeout(id);
  }, [left]);

  const q = spec.questions[i];
  useEffect(() => { qStart.current = Date.now(); setFb(null); }, [i]);
  if (!q) return null;

  const next = (it: Item) => {
    const list = [...items, it]; setItems(list); setFb(null);
    if (i + 1 >= spec.questions.length) finish(list, false); else setI(i + 1);
  };
  const answer = (a: string) => {
    const ms = Date.now() - qStart.current;
    const correct = isCorrect(q, a);
    const it: Item = { q, answer: a, correct, score: correct ? 1 : 0, ms };
    if (exam) next(it); else { setItems([...items, it]); setFb({ correct, answer: a }); }
  };
  const advancePractice = () => {
    if (i + 1 >= spec.questions.length) finish(items, false); else { setFb(null); setI(i + 1); }
  };
  const speakDone = (r: SpeakResult) => next({ q, answer: r.transcript, correct: r.score >= 1, score: r.score, ms: Date.now() - qStart.current });
  const partLabel = spec.partLabels?.[q.partOrTask];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <button className="rounded-xl bg-white px-3 py-2 shadow" onClick={() => { if (confirm('やめますか？ここまでの結果は保存されません。')) onQuit(); }}>✕ やめる</button>
        <span className="font-bold">{spec.title}</span>
        {left !== null ? <span className={`rounded-xl px-3 py-2 font-bold ${left < 60 ? 'bg-red-100 text-red-700' : 'bg-white'}`}>⏱ {fmt(left)}</span> : <span />}
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white"><div className="h-full bg-sky-400 transition-all" style={{ width: `${(i / spec.questions.length) * 100}%` }} /></div>
      <p className="text-center text-sm text-slate-600">{i + 1} / {spec.questions.length}{partLabel ? `　${partLabel}` : ''}{exam ? '　（試験中は正解を表示しません）' : ''}</p>
      <div className="card">
        {q.format === 'speaking'
          ? <SpeakingView q={q} settings={settings} practice={!exam} onDone={speakDone} />
          : <QuestionView q={q} settings={settings} maxPlays={exam ? spec.maxPlays : null} locked={!!fb} picked={fb?.answer} onAnswer={answer} />}
      </div>
      {fb && (
        <div className={`card border-4 ${fb.correct ? 'border-green-400' : 'border-orange-300'}`}>
          <p className="text-2xl font-bold">{fb.correct ? '🎉 せいかい！' : '💪 おしい！'}</p>
          {!fb.correct && <p className="mt-1 text-lg">こたえ：<b>{q.correctAnswer as string}</b></p>}
          {q.explanation && <p className="mt-1 text-slate-700">{q.explanation}</p>}
          {q.skill === 'listening' && q.transcript && <p className="mt-2 rounded-xl bg-slate-50 p-2 text-sm">きいた英語：{q.transcript}</p>}
          <button className="btn mt-3 w-full bg-sky-500 text-white" onClick={advancePractice}>{i + 1 >= spec.questions.length ? '結果を見る' : 'つぎへ ▶'}</button>
        </div>
      )}
    </div>
  );
}
