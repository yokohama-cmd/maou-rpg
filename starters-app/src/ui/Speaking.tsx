import { useEffect, useRef, useState } from 'react';
import type { Question, Settings } from '../types';
import { PlayButton } from './QuestionView';
import { evalSpeaking } from '../engine/grading';
import { micAvailable, recognitionAvailable, startRecording, type Recording } from '../lib/mic';
import { speak } from '../lib/audio';

export interface SpeakResult { score: number; transcript: string }
export function SpeakingView({ q, settings, practice, onDone }: { q: Question; settings: Settings; practice: boolean; onDone: (r: SpeakResult) => void }) {
  const [rec, setRec] = useState<Recording | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [url, setUrl] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [micErr, setMicErr] = useState('');
  const [finished, setFinished] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const urlRef = useRef<string | null>(null);
  useEffect(() => { setRec(null); setRecording(false); setTranscript(''); setUrl(null); setTyped(''); setFinished(false); setShowModel(false); setScore(null); setMicErr(''); }, [q.id]);
  useEffect(() => { urlRef.current = url; return () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }; }, [url]);

  const start = async () => {
    try { setMicErr(''); const r = await startRecording(setTranscript); setRec(r); setRecording(true); }
    catch { setMicErr('マイクが使えませんでした。許可をご確認ください。使えない場合は、下の入力か保護者の確認でも進められます。'); }
  };
  const stop = async () => {
    if (!rec) return; setRecording(false);
    const r = await rec.stop(); setUrl(r.url); if (r.transcript) setTranscript(r.transcript); setFinished(true);
    setScore(evalSpeaking(q, r.transcript, !!r.url).score);
  };
  const submitTyped = () => { setTranscript(typed); setFinished(true); setScore(evalSpeaking(q, typed, false).score); };
  const ev = finished ? evalSpeaking(q, transcript, !!url) : null;
  const ok = (b: boolean) => (b ? '○' : '△');
  return (
    <div className="space-y-4">
      <p className="rounded-2xl bg-sky-100 p-3 font-bold">{q.instruction}</p>
      <div className="text-center text-7xl">{q.visual}</div>
      <p className="text-center text-2xl font-bold">{q.questionText}</p>
      <PlayButton text={q.questionText} settings={settings} maxPlays={null} />
      {!finished && (
        <div className="space-y-3">
          {micAvailable() ? (
            recording ? <button className="btn w-full bg-red-500 text-white" onClick={stop}>⏹ とめる（話しおわったら）</button>
              : <button className="btn w-full bg-green-500 text-white" onClick={start}>🎤 録音して答える</button>
          ) : <p className="text-sm text-amber-700">この端末では録音が使えません。入力か保護者の確認で答えられます。</p>}
          {recording && <p className="text-center text-sm text-slate-600">録音中… {recognitionAvailable() ? transcript : '（文字起こしは この端末では使えません）'}</p>}
          {micErr && <p className="text-sm text-red-600">{micErr}</p>}
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) submitTyped(); }}>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} className="min-w-0 flex-1 rounded-2xl border-2 border-slate-300 px-3 py-2" placeholder="入力で答える（マイクなしの場合）" autoCapitalize="none" />
            <button className="btn bg-slate-200">決定</button>
          </form>
          <button className="btn w-full bg-slate-100 text-base" onClick={() => { setFinished(true); setScore(null); }}>保護者が聞いて確認する（録音なし）</button>
        </div>
      )}
      {finished && ev && (
        <div className="card space-y-2">
          {url && <audio controls src={url} className="w-full" />}
          <p className="text-sm text-slate-600">文字起こし：{transcript || '（なし。対応していない端末では空になります）'}</p>
          <p className="text-sm font-bold">参考評価（公式の採点ではありません）</p>
          <ul className="text-sm">
            <li>{ok(ev.understood)} 質問を理解できたか</li><li>{ok(ev.vocab)} 適切な単語を使えたか</li><li>{ok(ev.answered)} 質問に答えられたか</li>
            <li>{ok(ev.audible)} 発話が聞き取れるか</li><li>{ok(ev.info)} 必要な情報を伝えられたか</li>
          </ul>
          <p className="text-xs text-slate-500">発音の細かい違いだけでは減点しません。端末の文字起こしは子どもの声だと誤りやすいので、保護者の判断を優先してください。</p>
          <p className="font-bold">保護者の確認：</p>
          <div className="grid grid-cols-3 gap-2">
            {[[1, '◎ できた'], [0.5, '△ おしい'], [0, '✕ もう一度']].map(([v, l]) => (
              <button key={String(v)} onClick={() => setScore(v as number)} className={`btn text-base ${score === v ? 'bg-sky-500 text-white' : 'bg-white border'}`}>{l}</button>
            ))}
          </div>
        </div>
      )}
      {finished && !ev && null}
      {(practice || finished) && (
        <div className="space-y-2">
          {practice && <button className="btn w-full bg-white text-base" onClick={() => setShowModel(true)}>💡 回答例を見る</button>}
          {showModel && (
            <div className="card">
              <p className="text-lg font-bold">{q.correctAnswer as string}</p>
              {q.passage && <p className="text-sm text-slate-600">{q.passage}</p>}
              <button className="btn mt-2 bg-orange-400 text-white" onClick={() => speak(String(q.correctAnswer), { volume: settings.volume, rate: settings.rate })}>🔊 お手本を きく（まねして言おう）</button>
            </div>
          )}
        </div>
      )}
      <button className="btn w-full bg-sky-500 text-white disabled:bg-slate-300" disabled={!finished || score === null} onClick={() => onDone({ score: score ?? 0, transcript })}>つぎへ ▶</button>
    </div>
  );
}
