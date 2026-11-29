import { useCallback, useEffect, useState } from 'react';
import { Ctx, useApp as useCtx, type Route, type RunSpec } from './ctx';
import { Home, Study, ExamMenu, Vocab } from './pages1';
import { History, Parent, Sources } from './pages2';
import { Runner, type RunResult } from './Runner';
import { ResultView } from './Result';
import { DEFAULT_SETTINGS, getAttempts, getSessions, getSettings } from '../lib/db';
import type { Attempt, SessionRec, Settings } from '../types';

function RunPage({ spec, again }: { spec: RunSpec; again?: () => RunSpec }) {
  const { go } = useCtx();
  const [cur, setCur] = useState(spec);
  const [res, setRes] = useState<RunResult | null>(null);
  if (res) return <ResultView r={res} onHome={() => go({ p: 'home' })} onAgain={again ? () => { setCur(again()); setRes(null); } : undefined} />;
  return <Runner key={cur.questions.map((q) => q.id).join()} spec={cur} onDone={setRes} onQuit={() => go({ p: 'home' })} />;
}
function ExamFlow({ runs }: { runs: RunSpec[] }) {
  const { go } = useCtx();
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<RunResult[]>([]);
  const [ready, setReady] = useState(false);
  if (idx >= runs.length) {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-bold">模擬試験の結果</h2>
        {results.map((r) => <ResultView key={r.session.id} r={r} onHome={() => go({ p: 'home' })} />)}
      </div>
    );
  }
  if (!ready) {
    const s = runs[idx];
    return (
      <div className="card space-y-3 text-center">
        <p className="text-sm text-slate-500">{idx + 1} / {runs.length}</p>
        <p className="text-2xl font-bold">{s.title}</p>
        <p>{s.questions.length}問{s.minutes ? `　制限時間 ${s.minutes}分` : '　時間は自分のペース'}{s.maxPlays ? `　音声は${s.maxPlays}回まで` : ''}</p>
        <p className="text-sm text-slate-600">試験中は正解を表示しません。終わってから採点します。{s.skill === 'listening' ? '音が出る場所で、音量を確かめてからはじめましょう。' : ''}{s.skill === 'speaking' ? 'マイクの許可が必要です。保護者の方がそばで確認してください。' : ''}</p>
        <button className="btn w-full bg-orange-400 text-white" onClick={() => setReady(true)}>スタート</button>
        <button className="text-sm underline" onClick={() => go({ p: 'exam' })}>もどる</button>
      </div>
    );
  }
  return <Runner key={idx} spec={runs[idx]} onDone={(r) => { setResults((x) => [...x, r]); setIdx(idx + 1); setReady(false); }} onQuit={() => go({ p: 'home' })} />;
}

export default function App() {
  const [route, setRoute] = useState<Route>({ p: 'home' });
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [sessions, setSessions] = useState<SessionRec[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const reload = useCallback(async () => { setAttempts(await getAttempts()); setSessions(await getSessions()); }, []);
  useEffect(() => { (async () => { setSettings(await getSettings()); await reload(); setLoaded(true); })(); }, [reload]);
  useEffect(() => { window.scrollTo(0, 0); }, [route]);
  const go = useCallback((r: Route) => setRoute(r), []);
  const online = typeof navigator === 'undefined' ? true : navigator.onLine;
  const running = route.p === 'run' || route.p === 'examflow';
  const nav: [Route['p'], string, string][] = [['home', '🏠', 'ホーム'], ['study', '📚', '学習'], ['exam', '📝', '模試'], ['history', '📊', 'きろく'], ['parent', '👪', '保護者']];
  return (
    <Ctx.Provider value={{ attempts, sessions, settings, reload, setSettings, go }}>
      <div className="mx-auto min-h-screen max-w-xl px-4 pb-28 pt-4">
        <header className="mb-3 flex items-center justify-between"><h1 className="text-2xl font-bold text-sky-700">Starters ドリル</h1>
          {!online && <span className="rounded-full bg-amber-100 px-2 py-1 text-xs">オフライン</span>}</header>
        {!loaded ? <p>よみこみ中…</p> : (
          <main>
            {route.p === 'home' && <Home />}{route.p === 'study' && <Study />}{route.p === 'exam' && <ExamMenu />}{route.p === 'vocab' && <Vocab />}
            {route.p === 'history' && <History />}{route.p === 'parent' && <Parent />}{route.p === 'sources' && <Sources />}
            {route.p === 'run' && <RunPage spec={route.run} again={route.again} />}{route.p === 'examflow' && <ExamFlow runs={route.runs} />}
          </main>
        )}
      </div>
      {!running && (
        <nav className="fixed inset-x-0 bottom-0 border-t bg-white pb-[env(safe-area-inset-bottom)]">
          <ul className="mx-auto grid max-w-xl grid-cols-5">
            {nav.map(([p, i, l]) => (
              <li key={p}><button onClick={() => go({ p } as Route)} className={`flex w-full flex-col items-center py-2 text-xs ${route.p === p ? 'font-bold text-sky-600' : 'text-slate-600'}`}><span className="text-2xl">{i}</span>{l}</button></li>
            ))}
          </ul>
        </nav>
      )}
    </Ctx.Provider>
  );
}
