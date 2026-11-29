import { useMemo, useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from './ctx';
import { computeMastery, keyLabel, weakList, LEVELS, QTYPE_JA, GRAMMAR_JA } from '../engine/mastery';
import { estimate } from '../engine/shields';
import { MODE_JA, SKILL_JA } from '../engine/exams';
import { allQuestions } from '../engine/generate';
import { OFFICIAL_LINKS, OPEN_ITEMS, SOURCES } from '../data/sources';
import { TOPIC_JA } from '../data/vocab';
import { clearAll, saveSettings, storageMode } from '../lib/db';
import type { Skill } from '../types';

const pct = (c: number, t: number) => (t ? Math.round((c / t) * 100) : 0);
const dstr = (t: number) => new Date(t).toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' });
const SKILLS: Skill[] = ['listening', 'reading_writing', 'speaking'];
const COLORS: Record<Skill, string> = { listening: '#f97316', reading_writing: '#0ea5e9', speaking: '#22c55e' };

function ScoreChart() {
  const { sessions } = useApp();
  const ex = sessions.filter((s) => s.kind === 'exam' && s.total > 0 && !s.short).sort((a, b) => a.endedAt - b.endedAt);
  const data = ex.map((s) => ({ d: dstr(s.endedAt), [s.skill]: pct(s.correct, s.total) }));
  if (!ex.length) return <p className="text-sm text-slate-600">模擬試験をすると、ここに成績のグラフが出ます。</p>;
  return (
    <div className="h-56">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="d" /><YAxis domain={[0, 100]} /><Tooltip /><Legend formatter={(v) => SKILL_JA[v as Skill]} />
          {SKILLS.map((s) => <Line key={s} type="monotone" dataKey={s} stroke={COLORS[s]} strokeWidth={3} connectNulls dot />)}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function History() {
  const { sessions, go } = useApp();
  const list = sessions.slice().sort((a, b) => b.endedAt - a.endedAt).slice(0, 40);
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">学習履歴</h2>
      <div className="card"><p className="mb-2 font-bold">模擬試験の正答率の推移</p><ScoreChart /></div>
      <div className="card">
        <p className="mb-2 font-bold">さいきんの学習</p>
        {list.length === 0 ? <p className="text-slate-600">まだ記録がありません。</p> : (
          <ul className="divide-y">
            {list.map((s) => (
              <li key={s.id} className="flex justify-between py-2 text-sm">
                <span>{new Date(s.endedAt).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}　{s.kind === 'exam' ? '模試' : '練習'}・{SKILL_JA[s.skill]}{s.kind === 'exam' ? `（${MODE_JA[s.mode]}${s.short ? '・短縮' : ''}）` : ''}</span>
                <b>{Number.isInteger(s.correct) ? s.correct : s.correct.toFixed(1)}/{s.total}（{pct(s.correct, s.total)}%）</b>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button className="btn w-full bg-sky-500 text-white" onClick={() => go({ p: 'home' })}>ホームへ</button>
    </div>
  );
}

export function Parent() {
  const { attempts, sessions, settings, setSettings, reload } = useApp();
  const m = useMemo(() => computeMastery(attempts), [attempts]);
  const now = Date.now(); const ds = new Date(); ds.setHours(0, 0, 0, 0);
  const today = sessions.filter((s) => s.endedAt >= ds.getTime()).reduce((a, s) => a + s.seconds, 0);
  const week = sessions.filter((s) => s.endedAt >= now - 7 * 86400000).reduce((a, s) => a + s.seconds, 0);
  const est = SKILLS.map((s) => estimate(s, sessions));
  const weakV = weakList(m, 'v:'); const weakG = weakList(m, 'g:');
  const lisAtt = useMemo(() => computeMastery(attempts.filter((a) => a.skill === 'listening')), [attempts]);
  const weakL = weakList(lisAtt, 'q:', 5);
  const spSessions = sessions.filter((s) => s.skill === 'speaking').sort((a, b) => b.endedAt - a.endedAt).slice(0, 5);
  const levelCount = LEVELS.map((l) => [l, [...m.values()].filter((x) => x.key.startsWith('v:') && x.level === l).length] as const);
  const good = [...m.values()].filter((x) => (x.level === '定着' || x.level === '安定') && !x.key.startsWith('q:')).sort((a, b) => b.streakCorrect - a.streakCorrect).slice(0, 10);
  const next = weakV[0] ? `「${keyLabel(weakV[0].key)}」の単語に関わる問題をやってみましょう。` : weakG[0] ? `「${keyLabel(weakG[0].key)}」の練習がおすすめです。` : '毎日の模擬試験を続けましょう。';
  const up = (k: keyof typeof settings.minutes, v: number) => { const s = { ...settings, minutes: { ...settings.minutes, [k]: Math.max(1, Math.min(30, v)) } }; setSettings(s); saveSettings(s); };
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">保護者用レポート</h2>
      <div className="card">
        <p>きょうの学習時間：<b>{Math.round(today / 60)}分</b>　／　今週：<b>{Math.round(week / 60)}分</b></p>
        <p className="text-sm text-slate-600">記録は この端末の中だけに保存されています（{storageMode === 'indexeddb' ? '端末に保存' : '一時保存・閉じると消える状態'}）。</p>
      </div>
      <div className="card">
        <p className="font-bold">Shields相当の目安（アプリ独自の推定）</p>
        <ul className="mt-1 space-y-1 text-sm">
          {est.map((e) => (
            <li key={e.skill}>{SKILL_JA[e.skill]}：{e.shields ? <b>目安 {e.shields} / 5</b> : '推定なし'}　{e.pct != null && `正答率 ${Math.round(e.pct)}%`}　根拠：直近の模試 {e.n}回　信頼度：{e.confidence}</li>
          ))}
        </ul>
        <p className="mt-2 rounded-xl bg-amber-50 p-2 text-xs">これはCambridge公式のShieldsではありません。アプリ内の模試の正答率からの目安で、模試が少ないほど不確かです。公式の成績とは別物としてご覧ください。</p>
      </div>
      <div className="card"><p className="mb-2 font-bold">技能別の成績の推移（模試）</p><ScoreChart /></div>
      <div className="card">
        <p className="font-bold">できるようになったこと 🌟</p>
        {good.length === 0 ? <p className="text-sm text-slate-600">練習を続けると、ここに増えていきます。</p> : <p className="text-sm">{good.map((g) => keyLabel(g.key)).join('、')}</p>}
        <p className="mt-2 text-sm">単語の習熟：{levelCount.map(([l, n]) => `${l} ${n}`).join(' ／ ')}</p>
      </div>
      <div className="card text-sm">
        <p className="font-bold">これから伸ばすところ</p>
        <p>苦手な単語：{weakV.length ? weakV.map((x) => keyLabel(x.key)).join('、') : 'いまのところ特にありません'}</p>
        <p>苦手な文法：{weakG.length ? weakG.map((x) => keyLabel(x.key)).join('、') : 'いまのところ特にありません'}</p>
        <p>Listeningの弱点：{weakL.length ? weakL.map((x) => keyLabel(x.key)).join('、') : 'いまのところ特にありません'}</p>
        <p className="mt-1">次のおすすめ：{next}</p>
      </div>
      <div className="card text-sm">
        <p className="font-bold">Speakingの練習履歴</p>
        {spSessions.length === 0 ? <p>まだありません。</p> : <ul>{spSessions.map((s) => <li key={s.id}>{dstr(s.endedAt)}　{s.kind === 'exam' ? '模試' : '練習'}　{s.correct.toFixed(1)}/{s.total}</li>)}</ul>}
        <p className="mt-1 text-xs text-slate-500">Speakingは保護者の確認で最終的な点がつきます。</p>
      </div>
      <div className="card space-y-2 text-sm">
        <p className="font-bold">設定（1日の学習時間の目安・音声）</p>
        {(['vocab', 'listening', 'reading_writing', 'speaking', 'review'] as const).map((k) => (
          <label key={k} className="flex items-center justify-between">{{ vocab: '単語・スペル', listening: 'Listening', reading_writing: 'Reading & Writing', speaking: 'Speaking', review: '復習' }[k]}（分）
            <input type="number" min={1} max={30} value={settings.minutes[k]} onChange={(e) => up(k, Number(e.target.value))} className="w-20 rounded-lg border px-2 py-1" /></label>
        ))}
        <label className="flex items-center justify-between">音量<input type="range" min={0.2} max={1} step={0.1} value={settings.volume} onChange={(e) => { const s = { ...settings, volume: Number(e.target.value) }; setSettings(s); saveSettings(s); }} /></label>
        <label className="flex items-center justify-between">読み上げの速さ<input type="range" min={0.5} max={1.1} step={0.05} value={settings.rate} onChange={(e) => { const s = { ...settings, rate: Number(e.target.value) }; setSettings(s); saveSettings(s); }} /></label>
        <button className="btn w-full bg-red-100 text-base text-red-700" onClick={async () => { if (confirm('学習記録をすべて消します。元に戻せません。よろしいですか？')) { await clearAll(); await reload(); } }}>学習記録をすべて消す</button>
      </div>
    </div>
  );
}

export function Sources() {
  const Q = allQuestions();
  const cnt = (f: (q: (typeof Q)[number]) => boolean) => Q.filter(f).length;
  const bySrc = ['official_sample', 'official_published', 'third_party', 'original', 'similar'].map((s) => [s, cnt((q) => q.sourceType === s)] as const);
  const SJ: Record<string, string> = { official_sample: '公式サンプル', official_published: '公式出版教材', third_party: '他社教材', original: 'オリジナル', similar: '類似問題' };
  const trend = [...Object.entries(TOPIC_JA).map(([k, v]) => [v, cnt((q) => q.topicTags.includes(k))] as const)];
  const gtrend = Object.entries(GRAMMAR_JA).slice(0, 14).map(([k, v]) => [v, cnt((q) => q.grammarTags.includes(k))] as const);
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">出典・権利・確認事項</h2>
      <div className="card text-sm">
        <p className="font-bold">アプリ内の問題の出典区分</p>
        <p>{bySrc.map(([s, n]) => `${SJ[s]} ${n}問`).join('　')}</p>
        <p className="mt-1 rounded-xl bg-amber-50 p-2">いま入っている問題はすべて<b>アプリ作成のオリジナル</b>です。公式サンプル・公式出版教材の問題は<b>0問</b>です（この環境からCambridge公式サイトに接続できず、内容を確認できていないため。架空の「過去問」は作っていません）。</p>
      </div>
      <div className="card text-sm">
        <p className="font-bold">公式ページ（外部サイト）</p>
        <ul className="list-disc pl-5">{OFFICIAL_LINKS.map((l) => <li key={l.url}><a className="text-sky-700 underline" href={l.url} target="_blank" rel="noreferrer">{l.label}</a></li>)}</ul>
      </div>
      <div className="card text-sm">
        <p className="mb-1 font-bold">公式資料・教材の登録簿（確認できない項目は「未確認」）</p>
        <ul className="space-y-3">
          {SOURCES.map((s) => (
            <li key={s.title} className="rounded-xl bg-slate-50 p-2">
              <p className="font-bold">{s.title}</p>
              <p>出版社：{s.publisher}／ISBN：{s.isbn}／出版年：{s.year}</p>
              <p>収録テスト数：{s.tests}／形式：{s.format}</p>
              <p>音声：{s.audio}／解答：{s.answers}／Speaking資料：{s.speaking}</p>
              <p>権利：{s.rights}／アプリ収録：<b>{s.inApp}</b></p>
              {s.url.startsWith('http') && <a className="break-all text-sky-700 underline" href={s.url} target="_blank" rel="noreferrer">出典URL</a>}
              {s.note && <p className="text-slate-600">{s.note}</p>}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-slate-500">出版年は試験実施年ではありません。購入教材の問題・音声・画像は、許諾を確認できるまでアプリに取り込みません。</p>
      </div>
      <div className="card text-sm">
        <p className="font-bold">出題傾向の分析（公式資料ベース）</p>
        <p className="rounded-xl bg-amber-50 p-2">確認できた公式資料の問題数：<b>0問</b>。参考データが無いため、「よく出る」「今年は出る」などの傾向は<b>表示できません</b>。年度別の比較もしていません。</p>
        <p className="mt-2 text-xs text-slate-500">参考：アプリ内のオリジナル問題の内訳（出題傾向ではなく、このアプリの問題の分布です）</p>
        <p>話題：{trend.map(([k, n]) => `${k} ${n}`).join('／')}</p>
        <p>文法・表現：{gtrend.map(([k, n]) => `${k} ${n}`).join('／')}</p>
        <p>問題タイプ：{Object.entries(QTYPE_JA).filter(([k]) => cnt((q) => q.questionType === k) > 0).map(([k, v]) => `${v} ${cnt((q) => q.questionType === k)}`).join('／')}</p>
      </div>
      <div className="card text-sm">
        <p className="font-bold">確認事項・未対応（推測で埋めていません）</p>
        <ul className="list-disc pl-5">{OPEN_ITEMS.map((o) => <li key={o}>{o}</li>)}</ul>
      </div>
    </div>
  );
}
