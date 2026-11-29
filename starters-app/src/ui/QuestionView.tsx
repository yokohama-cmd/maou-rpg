import { useEffect, useRef, useState } from 'react';
import type { Question, Settings } from '../types';
import { COLOURS } from '../data/vocab';
import { hasEnglishVoice, speak, stopSpeak, ttsAvailable } from '../lib/audio';

export function PlayButton({ text, settings, maxPlays, onPlayed, big }: { text: string; settings: Settings; maxPlays: number | null; onPlayed?: () => void; big?: boolean }) {
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { setPlays(0); setPlaying(false); stopSpeak(); return () => stopSpeak(); }, [text]);
  const left = maxPlays == null ? null : maxPlays - plays;
  const disabled = (left !== null && left <= 0) || playing;
  if (!ttsAvailable()) return <p className="rounded-2xl bg-red-50 p-3 text-red-700">この端末では英語の読み上げが使えません。別のブラウザ（Safari / Chrome）でお試しください。</p>;
  return (
    <div className="flex flex-col items-center gap-1">
      <button className={`btn ${disabled ? 'bg-slate-300 text-slate-500' : 'bg-orange-400 text-white'} ${big ? 'text-2xl px-8' : ''}`} disabled={disabled}
        onClick={() => { setPlaying(true); setPlays((p) => p + 1); onPlayed?.(); speak(text, { volume: settings.volume, rate: settings.rate, onEnd: () => setPlaying(false), onError: () => setPlaying(false) }); }}>
        {playing ? '🔊 きいています…' : '🔊 きく'}
      </button>
      <p className="text-sm text-slate-600">{left === null ? 'なんどでも きけます' : `のこり ${Math.max(left, 0)} 回`}</p>
      {!hasEnglishVoice() && <p className="text-xs text-amber-700">英語の声が見つからないときは、端末の設定で英語の音声を追加してください。</p>}
    </div>
  );
}

export interface Feedback { correct: boolean }
export function QuestionView({ q, settings, maxPlays, locked, picked, onAnswer }: { q: Question; settings: Settings; maxPlays: number | null; locked: boolean; picked?: string; onAnswer: (a: string) => void }) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { setText(''); if (q.format === 'type_answer') setTimeout(() => ref.current?.focus(), 50); }, [q.id]);
  const isListen = q.skill === 'listening';
  return (
    <div className="space-y-4">
      <p className="rounded-2xl bg-sky-100 p-3 text-base font-bold leading-relaxed">{q.instruction}</p>
      {isListen && q.transcript && <PlayButton text={q.transcript} settings={settings} maxPlays={maxPlays} big />}
      {q.passage && !isListen && <p className="card text-lg leading-relaxed">{q.passage}</p>}
      {q.visual && <div className="text-center text-7xl leading-tight" aria-hidden>{q.visual}</div>}
      <p className="whitespace-pre-line text-center text-xl font-bold">{q.questionText}</p>
      {q.format === 'true_false' && (
        <div className="grid grid-cols-2 gap-3">
          {[['true', '○ Yes'], ['false', '× No']].map(([v, l]) => (
            <button key={v} disabled={locked} onClick={() => onAnswer(v)} className={`btn ${picked === v ? 'bg-sky-500 text-white' : 'bg-white'} text-3xl py-6`}>{l}</button>
          ))}
        </div>
      )}
      {q.format === 'pick_picture' && q.choiceStyle === 'picture' && (
        <div className="grid grid-cols-3 gap-3">
          {q.choices!.map((c) => <button key={c} disabled={locked} onClick={() => onAnswer(c)} className={`btn text-6xl py-4 ${picked === c ? 'bg-sky-500' : 'bg-white'}`}>{c}</button>)}
        </div>
      )}
      {q.format === 'pick_picture' && q.choiceStyle === 'colour' && (
        <div className="grid grid-cols-3 gap-3">
          {q.choices!.map((c) => (
            <button key={c} disabled={locked} onClick={() => onAnswer(c)} className={`btn py-3 ${picked === c ? 'ring-4 ring-sky-500' : ''} bg-white`}>
              <span className="mx-auto block h-14 w-14 rounded-full border-2 border-slate-300" style={{ background: COLOURS.find((x) => x.word === c)?.hex }} />
              <span className="mt-1 block text-base">{c}</span>
            </button>
          ))}
        </div>
      )}
      {q.format === 'choice_text' && (
        <div className="grid gap-3">
          {q.choices!.map((c) => <button key={c} disabled={locked} onClick={() => onAnswer(c)} className={`btn text-left ${picked === c ? 'bg-sky-500 text-white' : 'bg-white'}`}>{c}</button>)}
        </div>
      )}
      {q.format === 'type_answer' && (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim() && !locked) onAnswer(text.trim()); }}>
          <input ref={ref} value={text} onChange={(e) => setText(e.target.value)} disabled={locked} autoCapitalize="none" autoCorrect="off" spellCheck={false}
            className="min-w-0 flex-1 rounded-2xl border-2 border-sky-300 px-4 py-3 text-2xl" placeholder="こたえ" />
          <button className="btn bg-sky-500 text-white" disabled={locked || !text.trim()}>決定</button>
        </form>
      )}
    </div>
  );
}
