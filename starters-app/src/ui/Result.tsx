import { useMemo } from 'react';
import { useApp } from './ctx';
import type { RunResult } from './Runner';
import { SKILL_JA, MODE_JA } from '../engine/exams';
import { keyLabel, keysOf, QTYPE_JA } from '../engine/mastery';

const pct = (c: number, t: number) => (t ? Math.round((c / t) * 100) : 0);
const fmtSec = (s: number) => `${Math.floor(s / 60)}分${s % 60}秒`;

export function ResultView({ r, onHome, onAgain }: { r: RunResult; onHome: () => void; onAgain?: () => void }) {
  const { sessions } = useApp();
  const s = r.session;
  const prev = useMemo(() => sessions.filter((x) => x.id !== s.id && x.kind === s.kind && x.skill === s.skill && x.mode === s.mode && !x.short && x.endedAt < s.endedAt).sort((a, b) => b.endedAt - a.endedAt)[0], [sessions, s]);
  const wrong = r.items.filter((x) => x.score < 1);
  const weak = useMemo(() => {
    const c = new Map<string, number>();
    wrong.forEach((w) => keysOf(w.q).filter((k) => !k.startsWith('t:')).forEach((k) => c.set(k, (c.get(k) ?? 0) + 1)));
    return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [wrong]);
  const p = pct(s.correct, s.total);
  const speaking = s.skill === 'speaking';
  return (
    <div className="space-y-3">
      <div className="card text-center">
        <p className="text-sm text-slate-500">{MODE_JA[s.mode]}／{SKILL_JA[s.skill]}{s.short ? '（短縮）' : ''}{s.kind === 'practice' ? '（練習）' : ''}</p>
        <p className="text-5xl font-bold text-sky-600">{Number.isInteger(s.correct) ? s.correct : s.correct.toFixed(1)} <span className="text-2xl text-slate-500">/ {s.total}</span></p>
        <p className="text-xl">{speaking ? 'できた点' : '正答率'} {p}%</p>
        <p className="text-sm text-slate-600">所要時間 {fmtSec(s.seconds)}{r.timedOut ? '（時間切れ）' : ''}</p>
        {prev && <p className="mt-1 text-sm">前回（{prev.total ? pct(prev.correct, prev.total) : 0}%）との差：<b className={p >= pct(prev.correct, prev.total) ? 'text-green-600' : 'text-orange-600'}>{p - pct(prev.correct, prev.total) >= 0 ? '+' : ''}{p - pct(prev.correct, prev.total)} ポイント</b></p>}
        {!prev && <p className="mt-1 text-sm text-slate-500">同じ形式の前回の記録はまだありません。</p>}
        {p >= 80 && <p className="mt-2 text-lg">🌟 よくできました！</p>}
      </div>
      {speaking && <p className="rounded-2xl bg-amber-50 p-3 text-sm">Speakingの点数は、保護者の確認と端末内の簡易判定による参考値です。公式のShieldsとは別物です。</p>}
      <div className="card">
        <p className="font-bold">苦手なところ（まちがいから）</p>
        {weak.length === 0 ? <p className="text-slate-600">まちがいは ありませんでした。すばらしい！</p> : (
          <ul className="mt-1 list-disc pl-5">{weak.map(([k, n]) => <li key={k}>{keyLabel(k)}（{n}回）</li>)}</ul>
        )}
        <p className="mt-2 font-bold">つぎにやること</p>
        <p className="text-slate-700">{weak.length ? 'ホームの「苦手克服」で、まちがえた内容にかかわる問題をやってみましょう。きょうの まちがいは自動で記録されています。' : 'このちょうしで、あしたも 1回やってみましょう。'}</p>
      </div>
      {wrong.length > 0 && (
        <div className="card">
          <p className="mb-2 font-bold">まちがえた問題（{wrong.length}）</p>
          <ul className="space-y-3">
            {wrong.map((w) => (
              <li key={w.q.id} className="rounded-2xl bg-slate-50 p-3 text-sm">
                <p className="text-xs text-slate-500">{QTYPE_JA[w.q.questionType] ?? w.q.questionType}</p>
                {w.q.visual && <p className="text-3xl">{w.q.visual}</p>}
                <p className="font-bold">{w.q.passage && w.q.skill === 'reading_writing' ? w.q.passage + '　' : ''}{w.q.questionText}</p>
                <p>あなたの答え：{w.answer || '（未回答）'}</p>
                <p>正解・お手本：<b>{String(w.q.correctAnswer)}</b></p>
                {w.q.explanation && <p className="text-slate-600">{w.q.explanation}</p>}
                {w.q.skill === 'listening' && w.q.transcript && <p className="mt-1 rounded bg-white p-1">スクリプト：{w.q.transcript}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid gap-2">
        {onAgain && <button className="btn bg-orange-400 text-white" onClick={onAgain}>もういちど（新しい問題）</button>}
        <button className="btn bg-sky-500 text-white" onClick={onHome}>ホームへ</button>
      </div>
    </div>
  );
}
