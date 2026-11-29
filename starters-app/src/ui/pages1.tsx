import { useMemo, useState } from 'react';
import { useApp, type RunSpec } from './ctx';
import { VOCAB, TOPIC_JA, type Topic } from '../data/vocab';
import { buildExam, MODE_JA, SKILL_JA, templateFor } from '../engine/exams';
import { computeMastery, levelOf } from '../engine/mastery';
import { examTitle, grammarPool, partLabelsOf, practiceFromPool, spellingPool, weakSpec } from '../engine/plan';
import { speak } from '../lib/audio';
import type { ExamMode, Skill } from '../types';

const Big = ({ onClick, children, color = 'bg-white', sub }: { onClick: () => void; children: React.ReactNode; color?: string; sub?: string }) => (
  <button onClick={onClick} className={`btn ${color} flex w-full flex-col items-center py-4 text-xl`}>{children}{sub && <span className="text-sm font-normal opacity-80">{sub}</span>}</button>
);
const dayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

export function Home() {
  const { attempts, sessions, settings, go } = useApp();
  const today = sessions.filter((s) => s.endedAt >= dayStart());
  const secs = today.reduce((a, s) => a + s.seconds, 0);
  const m = useMemo(() => computeMastery(attempts), [attempts]);
  const weak = weakSpec(attempts);
  const run = (spec: RunSpec, again?: () => RunSpec) => go({ p: 'run', run: spec, again });
  const plan: { icon: string; label: string; min: number; done: boolean; start: () => void }[] = [
    { icon: '🔤', label: '単語・スペル', min: settings.minutes.vocab, done: false, start: () => { const f = () => practiceFromPool('単語・スペル', 'reading_writing', 'both', Math.max(3, settings.minutes.vocab), attempts, spellingPool()); run(f(), f); } },
    { icon: '🎧', label: 'Listening', min: settings.minutes.listening, done: today.some((s) => s.skill === 'listening' && s.kind === 'practice'), start: () => { const f = () => practiceFromPool('Listening特訓', 'listening', 'paper', Math.max(3, settings.minutes.listening), attempts); run(f(), f); } },
    { icon: '📖', label: 'Reading & Writing', min: settings.minutes.reading_writing, done: today.some((s) => s.skill === 'reading_writing' && s.kind === 'practice'), start: () => { const f = () => practiceFromPool('R&W特訓', 'reading_writing', 'paper', Math.max(3, settings.minutes.reading_writing), attempts); run(f(), f); } },
    { icon: '🎤', label: 'Speaking', min: settings.minutes.speaking, done: today.some((s) => s.skill === 'speaking' && s.kind === 'practice'), start: () => { const f = () => practiceFromPool('Speaking特訓', 'speaking', 'both', Math.max(3, Math.round(settings.minutes.speaking * 0.8)), attempts); run(f(), f); } },
    { icon: '🔁', label: '間違いの復習', min: settings.minutes.review, done: false, start: () => { if (weak.spec) run(weak.spec, () => weakSpec(attempts).spec!); else alert('復習する間違いはまだありません。まず練習をしてみましょう！'); } },
  ];
  const mastered = [...m.values()].filter((x) => x.key.startsWith('v:') && (x.level === '定着' || x.level === '安定')).length;
  return (
    <div className="space-y-4">
      <div className="card">
        <p className="text-lg font-bold">きょうの学習</p>
        <p className="text-slate-700">学習時間 {Math.round(secs / 60)}分 ／ 練習・模試 {today.length}回 ／ できるようになった単語 {mastered}こ</p>
      </div>
      <div className="card">
        <p className="mb-2 text-lg font-bold">⭐ きょうのおすすめ</p>
        <div className="grid gap-2">
          {plan.map((p) => (
            <button key={p.label} onClick={p.start} className="btn flex items-center justify-between bg-sky-50 text-left text-lg">
              <span>{p.icon} {p.label}</span><span className="text-sm font-normal">{p.done ? '✅ やった' : `${p.min}分`}</span>
            </button>
          ))}
        </div>
      </div>
      <Big color="bg-orange-400 text-white" onClick={() => go({ p: 'exam' })} sub="本番と同じ形式で時間をはかる">📝 模擬試験スタート</Big>
      <div className="grid grid-cols-2 gap-3">
        <Big onClick={() => go({ p: 'study' })}>🎧 Listening</Big>
        <Big onClick={() => go({ p: 'study' })}>📖 Reading &amp; Writing</Big>
        <Big onClick={() => go({ p: 'study' })}>🎤 Speaking</Big>
        <Big onClick={() => go({ p: 'vocab' })}>🔤 単語学習</Big>
        <Big onClick={() => (weak.spec ? run(weak.spec, () => weakSpec(attempts).spec!) : alert('まだ苦手な問題はありません。練習すると、ここに出てきます。'))}>💪 苦手克服</Big>
        <Big onClick={() => go({ p: 'history' })}>📊 学習履歴</Big>
      </div>
      <Big onClick={() => go({ p: 'parent' })}>👪 保護者用レポート</Big>
      <button className="w-full text-center text-sm text-sky-700 underline" onClick={() => go({ p: 'sources' })}>出典・権利・確認事項を見る</button>
    </div>
  );
}

export function Study() {
  const { attempts, go } = useApp();
  const [mode, setMode] = useState<ExamMode>('paper');
  const run = (f: () => RunSpec) => go({ p: 'run', run: f(), again: f });
  const n = 10;
  const items: { icon: string; t: string; d: string; f: () => RunSpec }[] = [
    { icon: '🎧', t: 'Listening特訓', d: '音声を聞いて答える（何度でも聞けます）', f: () => practiceFromPool('Listening特訓', 'listening', mode, n, attempts) },
    { icon: '📖', t: 'Reading & Writing特訓', d: '読む・書く問題', f: () => practiceFromPool('R&W特訓', 'reading_writing', mode, n, attempts) },
    { icon: '🎤', t: 'Speaking特訓', d: 'マイクで話す練習', f: () => practiceFromPool('Speaking特訓', 'speaking', 'both', 6, attempts) },
    { icon: '🔤', t: '単語・スペル特訓', d: '絵を見て単語を書く', f: () => practiceFromPool('単語・スペル特訓', 'reading_writing', 'both', n, attempts, spellingPool()) },
    { icon: '✏️', t: '文法・表現特訓', d: 'be動詞・前置詞・疑問詞など', f: () => practiceFromPool('文法・表現特訓', 'reading_writing', 'both', n, attempts, grammarPool()) },
  ];
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">学習</h2>
      <div className="card">
        <p className="mb-2 text-sm">形式をえらぶ（Listening・R&Wの練習）</p>
        <div className="grid grid-cols-2 gap-2">
          {(['paper', 'digital'] as const).map((m) => <button key={m} onClick={() => setMode(m)} className={`btn ${mode === m ? 'bg-sky-500 text-white' : 'bg-slate-100'}`}>{MODE_JA[m]}</button>)}
        </div>
      </div>
      {items.map((i) => (
        <button key={i.t} onClick={() => run(i.f)} className="btn flex w-full items-center gap-3 bg-white text-left">
          <span className="text-3xl">{i.icon}</span><span><span className="block text-lg">{i.t}</span><span className="block text-sm font-normal text-slate-600">{i.d}</span></span>
        </button>
      ))}
      <p className="text-xs text-slate-500">問題は、苦手な内容を優先しつつ、新しい問題も混ぜて出します。すべてアプリ作成のオリジナル問題です（公式問題ではありません）。</p>
    </div>
  );
}

export function ExamMenu() {
  const { attempts, go } = useApp();
  const [mode, setMode] = useState<'paper' | 'digital'>('paper');
  const [skill, setSkill] = useState<Skill | 'all'>('all');
  const [short, setShort] = useState(false);
  const [msg, setMsg] = useState('');
  const skills: Skill[] = skill === 'all' ? ['listening', 'reading_writing', 'speaking'] : [skill];
  const start = () => {
    const last = new Map<string, number>(); attempts.forEach((a) => last.set(a.qid, Math.max(last.get(a.qid) ?? 0, a.ts)));
    const runs: RunSpec[] = []; const lack: string[] = [];
    for (const s of skills) {
      const t = templateFor(mode, s); const e = buildExam(t, last, short);
      lack.push(...e.shortage);
      runs.push({ title: examTitle(mode, s) + (short ? '（短縮）' : ''), kind: 'exam', mode, skill: s, short, questions: e.questions, minutes: t.minutes ? (short ? Math.ceil(t.minutes / 2) : t.minutes) : null, maxPlays: t.maxPlays, partLabels: partLabelsOf(mode, s) });
    }
    if (lack.length) { setMsg('問題が足りません：' + lack.join(' / ')); return; }
    go({ p: 'examflow', runs });
  };
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">模擬試験</h2>
      <div className="grid grid-cols-2 gap-2">
        {(['paper', 'digital'] as const).map((m) => <button key={m} onClick={() => setMode(m)} className={`btn ${mode === m ? 'bg-sky-500 text-white' : 'bg-white'}`}>{MODE_JA[m]}</button>)}
      </div>
      <div className="grid gap-2">
        {([['all', '3技能セット'], ['listening', 'Listening'], ['reading_writing', 'Reading & Writing'], ['speaking', 'Speaking']] as [Skill | 'all', string][]).map(([k, l]) => (
          <button key={k} onClick={() => setSkill(k)} className={`btn ${skill === k ? 'bg-sky-500 text-white' : 'bg-white'}`}>{l}</button>
        ))}
      </div>
      <label className="card flex items-center gap-3 text-lg"><input type="checkbox" className="h-6 w-6" checked={short} onChange={(e) => setShort(e.target.checked)} />短縮版（問題数・時間が半分）</label>
      <div className="card text-sm leading-relaxed">
        {skills.map((s) => { const t = templateFor(mode, s); return (
          <p key={s}><b>{SKILL_JA[s]}</b>：{t.parts.length}{mode === 'paper' ? 'パート' : 'タスク'}・{short ? t.parts.reduce((a, p) => a + Math.max(2, Math.ceil(p.count / 2)), 0) : t.parts.reduce((a, p) => a + p.count, 0)}問
            {t.minutes ? `・${short ? Math.ceil(t.minutes / 2) : t.minutes}分` : '・時間は自分のペース（本番は3〜5分）'}{t.maxPlays ? `・音声は${t.maxPlays}回まで` : ''}</p>
        ); })}
      </div>
      <p className="rounded-2xl bg-amber-50 p-3 text-sm">この模試は<b>アプリ作成のオリジナル問題</b>です。Cambridgeの公式問題ではありません。本番の問題数・パート数・時間に合わせた簡易再現で、試験中は正解を表示せず、終了後に採点します。</p>
      {msg && <p className="rounded-2xl bg-red-50 p-3 text-red-700">{msg}</p>}
      <button className="btn w-full bg-orange-400 text-xl text-white" onClick={start}>はじめる</button>
    </div>
  );
}

export function Vocab() {
  const { attempts, settings, go } = useApp();
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const m = useMemo(() => computeMastery(attempts), [attempts]);
  const list = VOCAB.filter((v) => topic === 'all' || v.topic === topic);
  const wordPool = (ws: string[]) => spellingPool().filter((q) => q.vocabularyTags.some((t) => ws.includes(t)));
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">単語学習</h2>
      <p className="rounded-2xl bg-amber-50 p-3 text-xs">語彙リストは作成側の暫定版です。Cambridge公式Wordlistとの照合は未実施です。発音記号も暫定です。</p>
      <div className="flex flex-wrap gap-2">
        <button className={`rounded-full px-3 py-2 ${topic === 'all' ? 'bg-sky-500 text-white' : 'bg-white'}`} onClick={() => setTopic('all')}>ぜんぶ</button>
        {(Object.keys(TOPIC_JA) as Topic[]).map((t) => <button key={t} className={`rounded-full px-3 py-2 ${topic === t ? 'bg-sky-500 text-white' : 'bg-white'}`} onClick={() => setTopic(t)}>{TOPIC_JA[t]}</button>)}
      </div>
      <button className="btn w-full bg-orange-400 text-white" onClick={() => { const ws = list.map((v) => v.word); const f = () => practiceFromPool('単語ミニテスト', 'reading_writing', 'both', 8, attempts, wordPool(ws)); go({ p: 'run', run: f(), again: f }); }}>この話題でミニテスト（8問）</button>
      <div className="grid gap-2">
        {list.map((v) => {
          const lv = levelOf(m, 'v:' + v.word);
          return (
            <div key={v.word} className="card flex items-center gap-3 py-3">
              <span className="text-4xl">{v.emoji}</span>
              <div className="min-w-0 flex-1"><p className="text-xl font-bold">{v.word} <span className="text-sm font-normal text-slate-500">{v.ipa}</span></p><p className="text-sm text-slate-600">{v.ja}・{v.pos}・{TOPIC_JA[v.topic]}</p></div>
              <span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{lv}</span>
              <button className="btn bg-orange-400 px-3 py-2 text-white" aria-label={`${v.word}を聞く`} onClick={() => speak(v.word, { volume: settings.volume, rate: settings.rate })}>🔊</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
