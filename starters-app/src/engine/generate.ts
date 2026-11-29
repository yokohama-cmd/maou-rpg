import type { ExamMode, Question, QFormat, Skill } from '../types';
import { COLOURS, NAMES, NUMBER_WORDS, PREPS, VOCAB, type Vocab } from '../data/vocab';
import { DIALOGUES, FACTUAL_ITEMS, GRAMMAR_ITEMS, STORIES } from '../data/texts';
import { rngFor, shuffle, sample, hashStr } from './rng';

const DATE = '2026-11-29';
export const FORMAT_VERSION = 'app-sim-1（公式形式の簡易再現・要照合）';
const vmap = new Map(VOCAB.map((v) => [v.word, v]));
export const getVocab = (w: string): Vocab => {
  const v = vmap.get(w);
  if (!v) throw new Error('unknown vocab ' + w);
  return v;
};
const isPlural = (v: Vocab) => v.pos.includes('複数');
export const withArticle = (v: Vocab) => (isPlural(v) ? `some ${v.word}` : /^[aeiou]/.test(v.word) ? `an ${v.word}` : `a ${v.word}`);

function base(p: Partial<Question> & Pick<Question, 'id' | 'skill' | 'examMode' | 'partOrTask' | 'questionType' | 'instruction' | 'questionText' | 'format'>): Question {
  return {
    sourceType: 'original', sourceTitle: 'アプリ内オリジナル問題（公式問題ではありません）',
    examYear: null, examYearVerified: false,
    vocabularyTags: [], grammarTags: [], topicTags: [],
    copyrightStatus: 'original', canRedistribute: true, createdAt: DATE, updatedAt: DATE,
    answerVerified: true, formatVersion: FORMAT_VERSION, difficulty: 1,
    ...p,
  } as Question;
}

/** 絵の選択肢（正解＋同じ話題の別単語を優先して2つ） */
function picChoices(target: Vocab, seed: string): string[] {
  const r = rngFor(seed);
  const same = VOCAB.filter((v) => v.topic === target.topic && v.word !== target.word);
  const other = VOCAB.filter((v) => v.topic !== target.topic);
  const d = [...sample(same, 2, r), ...sample(other, 2, r)].slice(0, 2);
  return shuffle([target.emoji, ...d.map((x) => x.emoji)], r);
}
const WORD_BY_EMOJI = new Map(VOCAB.map((v) => [v.emoji, v.word]));

type Raw = Omit<Question, 'examMode' | 'partOrTask'> & { examMode?: ExamMode };
type Gen = Raw[];

// ---------- Listening 素材 ----------
function lHas(): Gen {
  return VOCAB.map((v, i) => {
    const name = NAMES[i % NAMES.length];
    const t = `${name} has ${withArticle(v)}. ${name} likes it very much. What does ${name} have?`;
    return base({ id: `has-${v.word}`, skill: 'listening', examMode: 'both', partOrTask: 0, questionType: 'picture_listening',
      format: 'pick_picture', choiceStyle: 'picture', instruction: 'きいて、あう絵をえらぼう。 Listen and choose.',
      questionText: `What does ${name} have?`, transcript: t, audioSource: 'tts', choices: picChoices(v, 'has' + v.word), correctAnswer: v.emoji,
      explanation: `${v.word}（${v.ja}）＝ ${v.emoji}`, vocabularyTags: [v.word], topicTags: [v.topic, 'picture_listening'] });
  });
}
const TRIPLES: [string, string, string][] = [
  ['cat', 'hat', 'car'], ['bee', 'bed', 'bear'], ['pen', 'pig', 'pencil'], ['duck', 'dog', 'door'], ['fish', 'foot', 'frog'],
  ['boat', 'bus', 'ball'], ['bus', 'bike', 'box'], ['mouth', 'mouse', 'house'], ['shirt', 'shoes', 'sheep'], ['socks', 'sun', 'star'],
  ['book', 'bed', 'bag'], ['train', 'tree', 'rain'], ['cow', 'car', 'cat'],
];
function lMinimal(): Gen {
  const out: Gen = [];
  TRIPLES.forEach((t, ti) => t.forEach((w, k) => {
    const v = getVocab(w);
    out.push(base({ id: `min-${ti}-${w}`, skill: 'listening', examMode: 'both', partOrTask: 0, questionType: 'minimal_pairs', format: 'pick_picture', choiceStyle: 'picture',
      instruction: 'にている音に ちゅうい！ きいて、あう絵をえらぼう。', questionText: 'Which one do you hear?', transcript: `${w}. Listen again. ${w}.`, audioSource: 'tts',
      choices: shuffle(t.map((x) => getVocab(x).emoji), rngFor('min' + ti + k)), correctAnswer: v.emoji, explanation: `${w}（${v.ja}）の音です。`,
      vocabularyTags: t, topicTags: [v.topic, 'minimal_pairs'], difficulty: 2 }));
  }));
  return out;
}
const letters = (s: string) => s.toUpperCase().split('').join(', ');
function lNote(): Gen {
  const out: Gen = [];
  NAMES.forEach((n) => out.push(base({ id: `spellname-${n}`, skill: 'listening', examMode: 'both', partOrTask: 0, questionType: 'spelling_listening', format: 'type_answer',
    instruction: 'なまえをきいて、つづりを書こう。 Listen and write the name.', questionText: 'The name is: ______', transcript: `My name is ${n}. ${n}. That is ${letters(n)}.`, audioSource: 'tts',
    correctAnswer: n, acceptedAnswers: [n.toLowerCase()], explanation: `つづりは ${n.toUpperCase()} です。`, grammarTags: ['alphabet'], topicTags: ['spelling_listening', 'alphabet'], difficulty: 2 })));
  VOCAB.slice(0, 40).filter((_, i) => i % 2 === 0).forEach((v) => out.push(base({ id: `spellword-${v.word}`, skill: 'listening', examMode: 'both', partOrTask: 0, questionType: 'spelling_listening', format: 'type_answer',
    instruction: 'たんごをきいて、つづりを書こう。 Listen and write the word.', questionText: 'The word is: ______', transcript: `The word is ${v.word}. ${v.word}. ${letters(v.word)}.`, audioSource: 'tts',
    correctAnswer: v.word, explanation: `${v.word} のつづりは ${v.word.toUpperCase().split('').join('-')} です。`, vocabularyTags: [v.word], grammarTags: ['alphabet'], topicTags: [v.topic, 'spelling_listening'], difficulty: 2 })));
  const ctx = (n: number, i: number) => [`I am ${n} years old.`, `There are ${n} birds in the tree.`, `My bag is number ${n}.`, `I have ${n} apples.`][i % 4];
  for (let n = 1; n <= 20; n++) out.push(base({ id: `num-${n}`, skill: 'listening', examMode: 'both', partOrTask: 0, questionType: 'number_listening', format: 'type_answer',
    instruction: 'かずをきいて、すうじで書こう。 Listen and write the number.', questionText: 'The number is: ______', transcript: `${ctx(n, n)} ${NUMBER_WORDS[n]}.`, audioSource: 'tts',
    correctAnswer: String(n), acceptedAnswers: [NUMBER_WORDS[n]], explanation: `${NUMBER_WORDS[n]} ＝ ${n}`, grammarTags: ['numbers'], topicTags: ['number_listening', 'numbers'], difficulty: n > 12 ? 2 : 1 }));
  return out;
}
const SCENE_ANIMALS = ['cat', 'dog', 'mouse', 'rabbit', 'bird', 'frog', 'bear', 'duck', 'pig', 'monkey', 'bee', 'snake'];
const SCENE_PLACES = ['box', 'bed', 'bag', 'chair'];
const prepJa: Record<string, string> = { in: '中に', on: 'の上に', under: 'の下に' };
export const SCENES = SCENE_ANIMALS.map((a, i) => ({ a, c: SCENE_PLACES[i % 4], p: PREPS[i % 3] }));
function lPrep(): Gen {
  return SCENES.map(({ a, c, p }) => {
    const va = getVocab(a), vc = getVocab(c);
    return base({ id: `prep-${a}-${c}`, skill: 'listening', examMode: 'both', partOrTask: 0, questionType: 'preposition', format: 'choice_text', choiceStyle: 'text', visual: `${va.emoji} ＋ ${vc.emoji}`,
      instruction: 'きいて、ばしょをえらぼう。 Listen and choose.', questionText: `Where is the ${a}?`, transcript: `The ${a} is ${p} the ${c}. Where is the ${a}?`, audioSource: 'tts',
      choices: [...PREPS], correctAnswer: p, explanation: `${p}（${prepJa[p]}）。${a} は ${c} ${prepJa[p]}います。`, vocabularyTags: [a, c], grammarTags: ['preposition'], topicTags: [va.topic, 'preposition'], difficulty: 2 });
  });
}
function lColour(): Gen {
  return VOCAB.filter((v) => v.colour).map((v) => {
    const cols = shuffle(COLOURS.map((c) => c.word).filter((c) => c !== v.colour), rngFor('col' + v.word)).slice(0, 2);
    return base({ id: `colour-${v.word}`, skill: 'listening', examMode: 'both', partOrTask: 0, questionType: 'colour_listening', format: 'pick_picture', choiceStyle: 'colour', visual: v.emoji,
      instruction: 'きいて、いろをえらぼう。 Listen and choose the colour.', questionText: `What colour is the ${v.word}?`, transcript: `Look at the ${v.word}. The ${v.word} is ${v.colour}. What colour is the ${v.word}?`, audioSource: 'tts',
      choices: shuffle([v.colour!, ...cols], rngFor('colc' + v.word)), correctAnswer: v.colour, explanation: `${v.word} は ${v.colour}（${COLOURS.find((c) => c.word === v.colour)!.ja}）です。`,
      vocabularyTags: [v.word, v.colour!], grammarTags: ['colours'], topicTags: [v.topic, 'colours'] });
  });
}
function lDialogue(): Gen {
  return DIALOGUES.map((d, i) => base({ id: `dlg-${i}`, skill: 'listening', examMode: 'both', partOrTask: 0, questionType: 'interactive_dialogue', format: 'choice_text', choiceStyle: 'text',
    instruction: 'しつもんをきいて、ただしい へんじをえらぼう。', questionText: 'Choose the best answer.', transcript: d.q, audioSource: 'tts',
    choices: shuffle([d.a, ...d.wrong], rngFor('dlg' + i)), correctAnswer: d.a, explanation: `「${d.q}」には「${d.a}」と答えます。`, vocabularyTags: d.vocab, grammarTags: d.grammar, topicTags: ['interactive_dialogue'], difficulty: 2 }));
}
function lStory(): Gen {
  const pool = VOCAB.filter((v) => ['animals', 'food', 'play', 'clothes', 'transport'].includes(v.topic));
  return pool.map((target, i) => {
    const r = rngFor('story' + i);
    const others = sample(pool.filter((x) => x.word !== target.word), 2, r);
    const name = NAMES[(i + 3) % NAMES.length];
    const list = shuffle([target, ...others], r);
    return base({ id: `story-${target.word}`, skill: 'listening', examMode: 'both', partOrTask: 0, questionType: 'story_scene', format: 'pick_picture', choiceStyle: 'picture',
      instruction: 'おはなしをきいて、あう絵をえらぼう。 Listen to the story.', questionText: `Which one does ${name} like?`,
      transcript: `${name} is at the park. ${name} sees ${list.map(withArticle).join(', ')}. ${name} likes the ${target.word}. Which one does ${name} like?`, audioSource: 'tts',
      choices: list.map((x) => x.emoji), correctAnswer: target.emoji, explanation: `${name} は ${target.word}（${target.ja}）が すきです。`, vocabularyTags: list.map((x) => x.word), topicTags: [target.topic, 'story_scene'], difficulty: 2 });
  });
}

// ---------- Reading & Writing 素材 ----------
function rwTrueFalse(): Gen {
  return VOCAB.map((v, i) => {
    const isTrue = hashStr('tf' + v.word) % 2 === 0;
    const wrong = sample(VOCAB.filter((x) => x.word !== v.word && x.topic === v.topic), 1, rngFor('tfw' + i))[0] ?? getVocab('cat');
    const shown = isTrue ? v : wrong;
    const sentence = isPlural(shown) ? `These are ${shown.word}.` : `This is ${withArticle(shown)}.`;
    return base({ id: `tf-${v.word}`, skill: 'reading_writing', examMode: 'both', partOrTask: 0, questionType: 'picture_true_false', format: 'true_false',
      instruction: 'えを見て、ぶんを読もう。あっていれば ○、ちがえば ×。 Look and read.', questionText: sentence, visual: v.emoji,
      choices: ['true', 'false'], correctAnswer: isTrue ? 'true' : 'false', explanation: isTrue ? `絵は ${v.word}（${v.ja}）。あっています。` : `絵は ${v.word}（${v.ja}）です。${shown.word} ではありません。`,
      vocabularyTags: [v.word, shown.word], grammarTags: [isPlural(shown) ? 'these_those' : 'this_that'], topicTags: [v.topic, 'picture_true_false'] });
  });
}
function rwClueWrite(): Gen {
  return VOCAB.filter((v) => v.clue).map((v) => base({ id: `clue-${v.word}`, skill: 'reading_writing', examMode: 'both', partOrTask: 0, questionType: 'clue_write', format: 'type_answer',
    instruction: 'ヒントを読んで、たんごを書こう。 Read and write the word.', questionText: `${v.clue}\nWrite the word: ______`, visual: v.emoji, correctAnswer: v.word,
    explanation: `答えは ${v.word}（${v.ja}）。`, vocabularyTags: [v.word], topicTags: [v.topic, 'spelling'], grammarTags: [], difficulty: 2 }));
}
function missing(w: string, r: () => number): string {
  const idx = w.split('').map((_, i) => i).filter((i) => i > 0);
  const vowelIdx = idx.filter((i) => 'aeiou'.includes(w[i]));
  const pick = (vowelIdx.length ? vowelIdx : idx)[Math.floor(r() * (vowelIdx.length ? vowelIdx.length : idx.length))];
  return w.split('').map((c, i) => (i === pick ? '_' : c)).join(' ');
}
function rwMissing(): Gen {
  return VOCAB.filter((v) => v.word.length >= 3).map((v) => base({ id: `miss-${v.word}`, skill: 'reading_writing', examMode: 'both', partOrTask: 0, questionType: 'spelling', format: 'type_answer',
    instruction: 'えを見て、ぬけている文字をおぎなって、たんごを書こう。', questionText: `${missing(v.word, rngFor('m' + v.word))}`, visual: v.emoji, correctAnswer: v.word,
    explanation: `${v.word} のつづりは ${v.word.toUpperCase().split('').join('-')} です。`, vocabularyTags: [v.word], topicTags: [v.topic, 'spelling'], grammarTags: ['alphabet'] }));
}
function rwScramble(): Gen {
  return VOCAB.filter((v) => v.word.length >= 3 && !v.word.includes(' ')).map((v) => {
    const r = rngFor('sc' + v.word);
    let arr = shuffle(v.word.split(''), r);
    for (let k = 0; k < 10 && arr.join('') === v.word; k++) arr = shuffle(v.word.split(''), r);
    return base({ id: `scr-${v.word}`, skill: 'reading_writing', examMode: 'both', partOrTask: 0, questionType: 'spelling', format: 'type_answer',
      instruction: 'ならびかえて、ただしい たんごを書こう。 Put the letters in order.', questionText: arr.join(' '), visual: v.emoji, correctAnswer: v.word,
      explanation: `ただしくは ${v.word}（${v.ja}）。`, vocabularyTags: [v.word], topicTags: [v.topic, 'spelling'], grammarTags: ['alphabet'], difficulty: 2 });
  });
}
function rwGrammar(): Gen {
  return GRAMMAR_ITEMS.map((g, i) => base({ id: `gr-${i}`, skill: 'reading_writing', examMode: 'both', partOrTask: 0, questionType: 'grammar_fill', format: 'choice_text', choiceStyle: 'text',
    instruction: 'あてはまる ことばをえらぼう。 Choose the best word.', questionText: g.s, choices: shuffle(g.choices, rngFor('gr' + i)), correctAnswer: g.a, explanation: g.why,
    vocabularyTags: g.vocab ?? [], grammarTags: g.tags, topicTags: ['grammar_fill'], difficulty: 2 }));
}
function rwFactual(): Gen {
  return FACTUAL_ITEMS.map((g, i) => base({ id: `fact-${i}`, skill: 'reading_writing', examMode: 'both', partOrTask: 0, questionType: 'factual_fill', format: 'choice_text', choiceStyle: 'text',
    instruction: 'ぶんしょうを読んで、あてはまる ことばをえらぼう。', questionText: g.s, choices: shuffle(g.choices, rngFor('fa' + i)), correctAnswer: g.a, explanation: g.why,
    vocabularyTags: g.vocab, topicTags: ['factual_fill'], difficulty: 2 }));
}
function rwStories(typed: boolean): Gen {
  const out: Gen = [];
  STORIES.forEach((s) => s.qs.forEach((q, i) => out.push(base({ id: `story-${typed ? 't' : 'c'}-${s.id}-${i}`, skill: 'reading_writing', examMode: 'both', partOrTask: 0, questionType: typed ? 'story_one_word' : 'story_choice',
    format: typed ? 'type_answer' : 'choice_text', choiceStyle: 'text', instruction: typed ? 'おはなしを読んで、1つのたんごで答えよう。 Answer with one word.' : 'おはなしを読んで、こたえをえらぼう。',
    passage: s.text, questionText: q.q, choices: typed ? undefined : shuffle(q.choices, rngFor('sq' + s.id + i)), correctAnswer: q.a, acceptedAnswers: q.accept,
    explanation: `本文より、答えは ${q.a} です。`, vocabularyTags: q.vocab, grammarTags: q.grammar, topicTags: [s.topic, 'reading_story'], difficulty: 2 }))));
  return out;
}
function rwPoster(): Gen {
  return VOCAB.filter((v) => v.clue).map((v) => base({ id: `poster-${v.word}`, skill: 'reading_writing', examMode: 'both', partOrTask: 0, questionType: 'text_to_picture', format: 'pick_picture', choiceStyle: 'picture',
    instruction: 'せつめいを読んで、あう絵をえらぼう。 Read and choose the picture.', questionText: v.clue!, choices: picChoices(v, 'po' + v.word), correctAnswer: v.emoji,
    explanation: `「${v.clue}」は ${v.word}（${v.ja}）です。`, vocabularyTags: [v.word], topicTags: [v.topic, 'text_to_picture'], difficulty: 2 }));
}
function rwMessage(): Gen {
  const msg = (v: Vocab): string => {
    switch (v.topic) {
      case 'food': return `Hi Mum! I am hungry. Can I have ${withArticle(v)}, please?`;
      case 'clothes': return `It is cold today. Please give me my ${v.word}!`;
      case 'play': return `I want to play with ${withArticle(v)} today. See you at the park!`;
      case 'animals': return `Guess what! I have a new pet. It is ${withArticle(v)}. Come and see!`;
      case 'transport': return `Hello! Today we go to the beach by ${v.word}. Do you want to come?`;
      default: return '';
    }
  };
  return VOCAB.filter((v) => msg(v)).map((v) => base({ id: `msg-${v.word}`, skill: 'reading_writing', examMode: 'both', partOrTask: 0, questionType: 'message_to_picture', format: 'pick_picture', choiceStyle: 'picture',
    instruction: 'メッセージを読んで、あう絵をえらぼう。 Read the message.', questionText: msg(v), choices: picChoices(v, 'ms' + v.word), correctAnswer: v.emoji,
    explanation: `メッセージの中の ${v.word}（${v.ja}）の絵です。`, vocabularyTags: [v.word], topicTags: [v.topic, 'message_to_picture'], difficulty: 2 }));
}

// ---------- Speaking ----------
const speak = (id: string, part: number, mode: ExamMode, type: string, q: string, model: string, keywords: string[], extra: Partial<Question>): Question =>
  base({ id, skill: 'speaking', examMode: mode, partOrTask: part, questionType: type, format: 'speaking', instruction: 'ききながら、えいごで答えよう。 Listen and answer.', questionText: q,
    transcript: q, audioSource: 'tts', correctAnswer: model, keywords, explanation: `れい: ${model}`, ...extra });
const COUNT_WORDS = ['cat', 'dog', 'bird', 'duck', 'frog', 'rabbit', 'pig', 'apple', 'banana', 'egg', 'ball', 'kite', 'star', 'flower', 'tree', 'book', 'bag', 'hat'];
function speaking(): Question[] {
  const out: Question[] = [];
  SCENES.forEach(({ a, c, p }) => {
    const va = getVocab(a), vc = getVocab(c);
    out.push(speak(`sp1-${a}-${c}`, 1, 'both', 'scene_where', `Where is the ${a}?`, `It is ${p} the ${c}.`, [p, c],
      { visual: `${va.emoji} ＋ ${vc.emoji}`, passage: `（見本の絵：${a} は ${c} ${prepJa[p]}います）`, vocabularyTags: [a, c], grammarTags: ['preposition', 'question_words'], topicTags: ['speaking_scene'] }));
  });
  VOCAB.slice(0, 40).forEach((v) => out.push(speak(`sp2-what-${v.word}`, 2, 'both', 'object_what', 'What is this?', `It is ${withArticle(v)}.`, [v.word],
    { visual: v.emoji, vocabularyTags: [v.word], grammarTags: ['this_that', 'question_words'], topicTags: [v.topic, 'speaking_object'] })));
  VOCAB.filter((v) => v.colour).forEach((v) => out.push(speak(`sp2-colour-${v.word}`, 2, 'both', 'object_colour', 'What colour is it?', `It is ${v.colour}.`, [v.colour!],
    { visual: v.emoji, passage: `（絵：${v.word}）`, vocabularyTags: [v.word, v.colour!], grammarTags: ['colours', 'question_words'], topicTags: [v.topic, 'speaking_object'] })));
  COUNT_WORDS.forEach((w, i) => {
    const v = getVocab(w);
    const n = (i % 5) + 1;
    out.push(speak(`sp3-count-${w}`, 3, 'both', 'picture_count', `How many ${w}s can you see?`, `I can see ${NUMBER_WORDS[n]}.`, [NUMBER_WORDS[n], String(n)],
      { visual: Array(n).fill(v.emoji).join(' '), vocabularyTags: [w], grammarTags: ['numbers', 'question_words', 'plural'], topicTags: [v.topic, 'speaking_count'] }));
  });
  const trios: string[][] = [['cat', 'dog', 'ball'], ['bird', 'tree', 'sun'], ['apple', 'banana', 'cake'], ['boy', 'bike', 'park'], ['girl', 'kite', 'flower'], ['fish', 'boat', 'star']];
  trios.forEach((t, i) => out.push(speak(`sp3-tell-${i}`, 3, 'both', 'picture_tell', 'Tell me about the picture.', `I can see ${t.map((w) => withArticle(getVocab(w))).join(', ')}.`, t,
    { visual: t.map((w) => getVocab(w).emoji).join(' '), vocabularyTags: t, grammarTags: ['there_is_are'], topicTags: ['speaking_tell'], difficulty: 2 })));
  const personal: [string, string, string[], string[]][] = [
    ['What is your name?', 'My name is Yuki.', [], ['question_words']],
    ['How old are you?', 'I am seven.', [...NUMBER_WORDS.slice(3, 13), ...Array.from({ length: 10 }, (_, i) => String(i + 3))], ['numbers', 'question_words']],
    ['What do you like?', 'I like cats.', ['like'], ['present_simple', 'question_words']],
    ['What is your favourite colour?', 'My favourite colour is blue.', COLOURS.map((c) => c.word), ['colours', 'question_words']],
    ['Do you have a pet?', 'Yes, I do. I have a dog.', ['yes', 'no', 'have'], ['have_has']],
    ['What is your favourite animal?', 'My favourite animal is the rabbit.', VOCAB.filter((v) => v.topic === 'animals').map((v) => v.word), ['question_words']],
    ['How are you today?', 'I am fine, thank you.', ['fine', 'good', 'happy', 'great', 'ok'], ['be_verb']],
    ['Can you swim?', 'Yes, I can.', ['yes', 'no', 'can'], ['can_cant']],
  ];
  personal.forEach(([q, m, k, g], i) => out.push(speak(`sp4-${i}`, 4, 'both', 'personal', q, m, k, { grammarTags: g, topicTags: ['speaking_personal'] })));
  return out;
}

// ---------- 組み立て ----------
function tag(list: Gen, mode: 'paper' | 'digital', skill: Skill, part: number, prefix: string): Question[] {
  return list.map((q) => ({ ...q, id: `${prefix}${part}-${q.id}`, examMode: mode, skill, partOrTask: part }));
}

let cache: Question[] | null = null;
export function allQuestions(): Question[] {
  if (cache) return cache;
  const L = { has: lHas(), min: lMinimal(), note: lNote(), prep: lPrep(), colour: lColour(), dlg: lDialogue(), story: lStory() };
  const R = { tf: rwTrueFalse(), clue: rwClueWrite(), miss: rwMissing(), scr: rwScramble(), gr: rwGrammar(), fact: rwFactual(), stC: rwStories(false), stT: rwStories(true), poster: rwPoster(), msg: rwMessage() };
  const out: Question[] = [
    // 紙：Listening 4パート
    ...tag(L.has, 'paper', 'listening', 1, 'P-L'), ...tag(L.note, 'paper', 'listening', 2, 'P-L'),
    ...tag(L.prep, 'paper', 'listening', 3, 'P-L'), ...tag(L.colour, 'paper', 'listening', 4, 'P-L'),
    // デジタル：Listening 5タスク
    ...tag(L.min, 'digital', 'listening', 1, 'D-L'), ...tag(L.story, 'digital', 'listening', 2, 'D-L'),
    ...tag(L.note, 'digital', 'listening', 3, 'D-L'), ...tag(L.dlg, 'digital', 'listening', 4, 'D-L'),
    ...tag([...L.colour, ...L.prep], 'digital', 'listening', 5, 'D-L'),
    // 紙：R&W 5パート
    ...tag(R.tf, 'paper', 'reading_writing', 1, 'P-R'), ...tag(R.clue, 'paper', 'reading_writing', 2, 'P-R'),
    ...tag(R.miss, 'paper', 'reading_writing', 3, 'P-R'), ...tag(R.gr, 'paper', 'reading_writing', 4, 'P-R'), ...tag(R.stC, 'paper', 'reading_writing', 5, 'P-R'),
    // デジタル：R&W 5タスク
    ...tag(R.poster, 'digital', 'reading_writing', 1, 'D-R'), ...tag(R.msg, 'digital', 'reading_writing', 2, 'D-R'),
    ...tag(R.scr, 'digital', 'reading_writing', 3, 'D-R'), ...tag(R.fact, 'digital', 'reading_writing', 4, 'D-R'), ...tag(R.stT, 'digital', 'reading_writing', 5, 'D-R'),
    ...speaking(),
  ];
  cache = out;
  return out;
}
export const FORMAT_LABEL: Record<QFormat, string> = { pick_picture: '絵をえらぶ', choice_text: 'ことばをえらぶ', type_answer: '書く', true_false: '○×', speaking: '話す' };
export { WORD_BY_EMOJI };
