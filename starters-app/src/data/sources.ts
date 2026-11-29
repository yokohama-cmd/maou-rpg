// 公式資料・教材の登録簿。確認できていない項目は「未確認」と書き、推測で埋めない。
export type Status = '未確認' | string;
export interface SourceRecord {
  title: string;
  publisher: string;
  isbn: Status;
  year: Status;
  tests: Status;
  format: string; // 紙・デジタルのどちらか
  audio: Status;
  answers: Status;
  speaking: Status;
  url: string;
  rights: string;
  inApp: '収録なし（参照のみ）' | '収録不可' | '要許諾確認';
  note?: string;
}

export const SOURCES: SourceRecord[] = [
  { title: 'Cambridge English Young Learners Sample Papers Volume 1', publisher: 'Cambridge English',
    isbn: '該当なし（公式PDF）', year: '未確認', tests: '未確認（この環境からはPDFを開けず、中身は確認できていません）',
    format: '紙（形式の詳細は未確認）', audio: '案内ページで確認予定（未確認）', answers: '未確認', speaking: '未確認',
    url: 'https://www.cambridgeenglish.org/Images/722535-cambridge-english-young-learners-sample-papers-volume-1.pdf',
    rights: '公式の公開資料。アプリへの転載・再配布が許されるかは未確認', inApp: '収録なし（参照のみ）',
    note: '問題の本文・画像・音声はアプリに入っていません。公式サイトで直接ご覧ください。' },
  { title: 'Cambridge English Young Learners Sample Papers Volume 2', publisher: 'Cambridge English',
    isbn: '該当なし（公式PDF）', year: '未確認', tests: '未確認', format: '紙（形式の詳細は未確認）', audio: '未確認', answers: '未確認', speaking: '未確認',
    url: 'https://www.cambridgeenglish.org/Images/722536-cambridge-english-young-learners-sample-papers-volume-2.pdf',
    rights: '転載・再配布の可否は未確認', inApp: '収録なし（参照のみ）' },
  { title: 'Handbook for Teachers: Pre A1 Starters, A1 Movers and A2 Flyers', publisher: 'Cambridge English',
    isbn: '該当なし（公式PDF）', year: '未確認', tests: '該当なし（解説書）', format: '両方（未確認）', audio: '該当なし', answers: '未確認', speaking: '未確認',
    url: 'https://www.cambridgeenglish.org/Images/handbook-for-teachers-pre-a1-starters-a1-movers-and-a2-flyers.pdf',
    rights: '参照のみ', inApp: '収録なし（参照のみ）' },
  { title: 'Cambridge English Starters 1 for Revised Exam from 2018', publisher: 'Cambridge University Press & Assessment（未確認）',
    isbn: '未確認', year: '未確認', tests: '未確認', format: '紙（未確認）', audio: '未確認', answers: '未確認', speaking: '未確認',
    url: '未確認', rights: '購入教材。無断で複製・配布しません', inApp: '収録不可' },
  { title: 'Cambridge English Young Learners 2 / Starters 2', publisher: '未確認', isbn: '未確認', year: '未確認', tests: '未確認',
    format: '未確認', audio: '未確認', answers: '未確認', speaking: '未確認', url: '未確認', rights: '購入教材。無断で複製・配布しません', inApp: '収録不可' },
  { title: 'Pre A1 Starters 3', publisher: '未確認', isbn: '未確認', year: '未確認', tests: '未確認',
    format: '未確認', audio: '未確認', answers: '未確認', speaking: '未確認', url: '未確認', rights: '購入教材。無断で複製・配布しません', inApp: '収録不可' },
  { title: 'Pre A1 Starters 4', publisher: '未確認', isbn: '未確認', year: '未確認', tests: '未確認',
    format: '未確認', audio: '未確認', answers: '未確認', speaking: '未確認', url: '未確認', rights: '購入教材。無断で複製・配布しません', inApp: '収録不可' },
  { title: 'Cambridge Pre A1 Starters Three Practice Tests（公式の新しい練習問題集）', publisher: '未確認', isbn: '未確認', year: '未確認', tests: '3テスト（書名より。未確認）',
    format: '未確認', audio: '未確認', answers: '未確認', speaking: '未確認', url: '未確認', rights: '購入教材。無断で複製・配布しません', inApp: '収録不可' },
  { title: 'Pre A1 Starters Practice Tests（Oxford University Press）', publisher: 'Oxford University Press', isbn: '未確認', year: '未確認', tests: '未確認',
    format: '未確認', audio: '未確認', answers: '未確認', speaking: '未確認', url: '未確認', rights: '他社教材。無断で複製・配布しません', inApp: '収録不可' },
];

export const OFFICIAL_LINKS = [
  { label: '紙試験の形式（公式）', url: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/paper/starters/format/' },
  { label: 'デジタル試験の形式（公式）', url: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/digital/starters/format/' },
  { label: '紙試験の準備資料（公式）', url: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/paper/starters/preparation/' },
  { label: 'デジタル試験の準備資料（公式）', url: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/digital/starters/preparation/' },
];

// 確認事項（推測で埋めず、ここに記録）
export const OPEN_ITEMS: string[] = [
  '公式サンプルペーパー（Volume 1/2）の中身：この開発環境からCambridgeサイトに接続できず、問題・正解・音声を確認できていません。',
  '公式Starters Wordlist：未取込。いまの語彙リストは作成側の暫定リストで、公式との照合は未実施です。',
  '各パート／タスクの細かい出題形式（線で結ぶ・色を塗る等）：公式形式ページを確認できていないため、タップ選択や入力で近似しています。',
  'Listeningの再生回数：本アプリは2回に設定していますが、公式の回数は未確認です。',
  '音声：オリジナル問題の音声は端末の読み上げ機能（TTS）です。録音音源ではありません。',
  'Speaking評価：外部AIには接続していません。端末内の単語照合と保護者の確認による参考評価です。',
  '出版教材のISBN・収録テスト数・年：未確認のため空欄にしています。',
  '過去5年の出題傾向：確認できた公式問題が0件のため、実データに基づく傾向分析はできません。',
];
