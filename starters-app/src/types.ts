export type SourceType = 'official_sample' | 'official_published' | 'third_party' | 'original' | 'similar';
export type ExamMode = 'paper' | 'digital' | 'both';
export type Skill = 'listening' | 'reading_writing' | 'speaking';
export type QFormat = 'pick_picture' | 'choice_text' | 'type_answer' | 'true_false' | 'speaking';

export interface Question {
  id: string;
  sourceType: SourceType;
  sourceTitle: string;
  publisher?: string;
  isbn?: string;
  publicationYear?: number;
  examYear?: number | null;
  examYearVerified: boolean;
  examMode: ExamMode;
  skill: Skill;
  partOrTask: number;
  questionType: string; // 例: spelling / preposition / number_listening
  instruction: string;
  questionText: string;
  imageUrl?: string;
  audioUrl?: string;
  transcript?: string;
  choices?: string[];
  correctAnswer?: string | string[];
  explanation?: string;
  vocabularyTags: string[];
  grammarTags: string[];
  topicTags: string[];
  copyrightStatus: 'licensed' | 'publicly_available_reference' | 'original' | 'permission_required';
  canRedistribute: boolean;
  createdAt: string;
  updatedAt: string;
  // --- 追加項目（仕様書の構造に足したもの）---
  format: QFormat;
  choiceStyle?: 'picture' | 'text' | 'colour';
  visual?: string; // 絵文字で表す絵
  passage?: string; // 読み物
  audioSource?: 'tts' | 'file'; // tts=端末の読み上げ音声（オリジナル音声ではなく仮の音源）
  acceptedAnswers?: string[];
  keywords?: string[]; // Speaking：回答に含まれていてほしい語
  answerVerified: boolean; // 正解が確認済みか（false は模試に使わない）
  formatVersion: string; // 試験形式の版（出典：アプリ内の簡易再現）
  difficulty: 1 | 2 | 3;
}

export interface ExamPartDef {
  part: number;
  label: string;
  count: number;
}
export interface ExamTemplate {
  id: string;
  mode: Exclude<ExamMode, 'both'>;
  skill: Skill;
  minutes: number | null;
  maxPlays: number | null;
  parts: ExamPartDef[];
}

export interface Attempt {
  id?: number;
  qid: string;
  sessionId: string;
  kind: 'practice' | 'exam' | 'vocab';
  skill: Skill;
  mode: ExamMode;
  correct: boolean;
  ms: number;
  ts: number;
  keys: string[]; // v:cat g:be_verb t:animals q:spelling
  answer: string;
}

export interface SessionRec {
  id: string;
  kind: 'practice' | 'exam';
  mode: ExamMode;
  skill: Skill;
  short: boolean;
  startedAt: number;
  endedAt: number;
  total: number;
  correct: number;
  seconds: number;
  qids: string[];
  wrongQids: string[];
}

export interface Settings {
  minutes: { vocab: number; listening: number; reading_writing: number; speaking: number; review: number };
  volume: number;
  rate: number;
}
