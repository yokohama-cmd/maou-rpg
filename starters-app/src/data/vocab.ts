export type Topic =
  | 'animals' | 'food' | 'family' | 'school' | 'home' | 'body' | 'clothes'
  | 'transport' | 'play' | 'nature' | 'places';

export const TOPIC_JA: Record<Topic, string> = {
  animals: '動物', food: '食べ物', family: '家族・人', school: '学校', home: '家の中', body: '体',
  clothes: '衣服', transport: '乗り物', play: '遊び', nature: '天気・自然', places: '場所',
};

export interface Vocab {
  word: string;
  ja: string;
  pos: string;
  ipa: string; // 英国式の発音記号（暫定・要照合）
  emoji: string;
  topic: Topic;
  colour?: string; // 典型的に1色と言えるものだけ
  clue?: string; // 英語のヒント文（絵と文の対応問題用）
}

// 注意：これは「公式Wordlist」ではありません。公式Wordlistを取り込むまでの、
// アプリ作成側が選んだ暫定の語彙リストです（公式との照合は未実施）。
export const VOCAB: Vocab[] = [
  { word: 'cat', ja: 'ねこ', pos: '名詞', ipa: '/kæt/', emoji: '🐱', topic: 'animals', clue: 'It says meow.' },
  { word: 'dog', ja: 'いぬ', pos: '名詞', ipa: '/dɒɡ/', emoji: '🐶', topic: 'animals', clue: 'It says woof.' },
  { word: 'bird', ja: 'とり', pos: '名詞', ipa: '/bɜːd/', emoji: '🐦', topic: 'animals', clue: 'It has wings. It can fly.' },
  { word: 'fish', ja: 'さかな', pos: '名詞', ipa: '/fɪʃ/', emoji: '🐟', topic: 'animals', clue: 'It lives in water. It can swim.' },
  { word: 'horse', ja: 'うま', pos: '名詞', ipa: '/hɔːs/', emoji: '🐴', topic: 'animals', clue: 'You can ride it.' },
  { word: 'cow', ja: 'うし', pos: '名詞', ipa: '/kaʊ/', emoji: '🐮', topic: 'animals', clue: 'It gives us milk.' },
  { word: 'duck', ja: 'あひる', pos: '名詞', ipa: '/dʌk/', emoji: '🦆', topic: 'animals', clue: 'It says quack.' },
  { word: 'frog', ja: 'かえる', pos: '名詞', ipa: '/frɒɡ/', emoji: '🐸', topic: 'animals', colour: 'green', clue: 'It is green. It can jump.' },
  { word: 'monkey', ja: 'さる', pos: '名詞', ipa: '/ˈmʌŋki/', emoji: '🐵', topic: 'animals', clue: 'It likes bananas.' },
  { word: 'elephant', ja: 'ぞう', pos: '名詞', ipa: '/ˈelɪfənt/', emoji: '🐘', topic: 'animals', clue: 'It is very big. It has a long nose.' },
  { word: 'rabbit', ja: 'うさぎ', pos: '名詞', ipa: '/ˈræbɪt/', emoji: '🐰', topic: 'animals', clue: 'It has long ears.' },
  { word: 'bear', ja: 'くま', pos: '名詞', ipa: '/beə/', emoji: '🐻', topic: 'animals', clue: 'It is big and brown.' },
  { word: 'mouse', ja: 'ねずみ', pos: '名詞', ipa: '/maʊs/', emoji: '🐭', topic: 'animals', clue: 'It is small. It likes cheese.' },
  { word: 'pig', ja: 'ぶた', pos: '名詞', ipa: '/pɪɡ/', emoji: '🐷', topic: 'animals', colour: 'pink' },
  { word: 'sheep', ja: 'ひつじ', pos: '名詞', ipa: '/ʃiːp/', emoji: '🐑', topic: 'animals' },
  { word: 'snake', ja: 'へび', pos: '名詞', ipa: '/sneɪk/', emoji: '🐍', topic: 'animals', clue: 'It is long. It has no legs.' },
  { word: 'bee', ja: 'みつばち', pos: '名詞', ipa: '/biː/', emoji: '🐝', topic: 'animals', clue: 'It makes honey.' },
  { word: 'apple', ja: 'りんご', pos: '名詞', ipa: '/ˈæpl/', emoji: '🍎', topic: 'food', colour: 'red', clue: 'It is a red fruit.' },
  { word: 'banana', ja: 'バナナ', pos: '名詞', ipa: '/bəˈnɑːnə/', emoji: '🍌', topic: 'food', colour: 'yellow', clue: 'It is a long yellow fruit.' },
  { word: 'milk', ja: 'ぎゅうにゅう', pos: '名詞', ipa: '/mɪlk/', emoji: '🥛', topic: 'food', colour: 'white', clue: 'You drink it. It is white.' },
  { word: 'bread', ja: 'パン', pos: '名詞', ipa: '/bred/', emoji: '🍞', topic: 'food', clue: 'You eat it with butter.' },
  { word: 'egg', ja: 'たまご', pos: '名詞', ipa: '/eɡ/', emoji: '🥚', topic: 'food', colour: 'white' },
  { word: 'cake', ja: 'ケーキ', pos: '名詞', ipa: '/keɪk/', emoji: '🍰', topic: 'food', clue: 'You eat it on your birthday.' },
  { word: 'pizza', ja: 'ピザ', pos: '名詞', ipa: '/ˈpiːtsə/', emoji: '🍕', topic: 'food' },
  { word: 'orange', ja: 'オレンジ', pos: '名詞', ipa: '/ˈɒrɪndʒ/', emoji: '🍊', topic: 'food', colour: 'orange', clue: 'It is a round orange fruit.' },
  { word: 'rice', ja: 'ごはん・米', pos: '名詞', ipa: '/raɪs/', emoji: '🍚', topic: 'food' },
  { word: 'cheese', ja: 'チーズ', pos: '名詞', ipa: '/tʃiːz/', emoji: '🧀', topic: 'food' },
  { word: 'grapes', ja: 'ぶどう', pos: '名詞（複数）', ipa: '/ɡreɪps/', emoji: '🍇', topic: 'food', colour: 'purple' },
  { word: 'tomato', ja: 'トマト', pos: '名詞', ipa: '/təˈmɑːtəʊ/', emoji: '🍅', topic: 'food', colour: 'red' },
  { word: 'carrot', ja: 'にんじん', pos: '名詞', ipa: '/ˈkærət/', emoji: '🥕', topic: 'food', colour: 'orange' },
  { word: 'mother', ja: 'お母さん', pos: '名詞', ipa: '/ˈmʌðə/', emoji: '👩', topic: 'family' },
  { word: 'father', ja: 'お父さん', pos: '名詞', ipa: '/ˈfɑːðə/', emoji: '👨', topic: 'family' },
  { word: 'baby', ja: '赤ちゃん', pos: '名詞', ipa: '/ˈbeɪbi/', emoji: '👶', topic: 'family' },
  { word: 'girl', ja: '女の子', pos: '名詞', ipa: '/ɡɜːl/', emoji: '👧', topic: 'family' },
  { word: 'boy', ja: '男の子', pos: '名詞', ipa: '/bɔɪ/', emoji: '👦', topic: 'family' },
  { word: 'book', ja: '本', pos: '名詞', ipa: '/bʊk/', emoji: '📖', topic: 'school', clue: 'You read it.' },
  { word: 'pen', ja: 'ペン', pos: '名詞', ipa: '/pen/', emoji: '🖊️', topic: 'school', clue: 'You write with it.' },
  { word: 'pencil', ja: 'えんぴつ', pos: '名詞', ipa: '/ˈpensl/', emoji: '✏️', topic: 'school' },
  { word: 'bag', ja: 'かばん', pos: '名詞', ipa: '/bæɡ/', emoji: '🎒', topic: 'school', clue: 'You carry your books in it.' },
  { word: 'chair', ja: 'いす', pos: '名詞', ipa: '/tʃeə/', emoji: '🪑', topic: 'school', clue: 'You sit on it.' },
  { word: 'clock', ja: 'とけい', pos: '名詞', ipa: '/klɒk/', emoji: '🕐', topic: 'school', clue: 'It tells you the time.' },
  { word: 'bed', ja: 'ベッド', pos: '名詞', ipa: '/bed/', emoji: '🛏️', topic: 'home', clue: 'You sleep in it.' },
  { word: 'door', ja: 'ドア', pos: '名詞', ipa: '/dɔː/', emoji: '🚪', topic: 'home' },
  { word: 'box', ja: '箱', pos: '名詞', ipa: '/bɒks/', emoji: '📦', topic: 'home' },
  { word: 'hand', ja: '手', pos: '名詞', ipa: '/hænd/', emoji: '✋', topic: 'body' },
  { word: 'eye', ja: '目', pos: '名詞', ipa: '/aɪ/', emoji: '👁️', topic: 'body', clue: 'You see with it.' },
  { word: 'ear', ja: '耳', pos: '名詞', ipa: '/ɪə/', emoji: '👂', topic: 'body', clue: 'You hear with it.' },
  { word: 'nose', ja: '鼻', pos: '名詞', ipa: '/nəʊz/', emoji: '👃', topic: 'body', clue: 'You smell with it.' },
  { word: 'mouth', ja: '口', pos: '名詞', ipa: '/maʊθ/', emoji: '👄', topic: 'body' },
  { word: 'foot', ja: '足（足首から先）', pos: '名詞', ipa: '/fʊt/', emoji: '🦶', topic: 'body' },
  { word: 'hat', ja: 'ぼうし', pos: '名詞', ipa: '/hæt/', emoji: '🎩', topic: 'clothes', clue: 'You wear it on your head.' },
  { word: 'shirt', ja: 'シャツ', pos: '名詞', ipa: '/ʃɜːt/', emoji: '👕', topic: 'clothes' },
  { word: 'shoes', ja: 'くつ', pos: '名詞（複数）', ipa: '/ʃuːz/', emoji: '👟', topic: 'clothes', clue: 'You wear them on your feet.' },
  { word: 'dress', ja: 'ワンピース', pos: '名詞', ipa: '/dres/', emoji: '👗', topic: 'clothes' },
  { word: 'socks', ja: 'くつした', pos: '名詞（複数）', ipa: '/sɒks/', emoji: '🧦', topic: 'clothes' },
  { word: 'car', ja: '車', pos: '名詞', ipa: '/kɑː/', emoji: '🚗', topic: 'transport' },
  { word: 'bus', ja: 'バス', pos: '名詞', ipa: '/bʌs/', emoji: '🚌', topic: 'transport', clue: 'Many people go to school on it.' },
  { word: 'bike', ja: '自転車', pos: '名詞', ipa: '/baɪk/', emoji: '🚲', topic: 'transport', clue: 'It has two wheels.' },
  { word: 'boat', ja: 'ボート・船', pos: '名詞', ipa: '/bəʊt/', emoji: '⛵', topic: 'transport', clue: 'It goes on the water.' },
  { word: 'train', ja: '電車', pos: '名詞', ipa: '/treɪn/', emoji: '🚆', topic: 'transport' },
  { word: 'plane', ja: '飛行機', pos: '名詞', ipa: '/pleɪn/', emoji: '✈️', topic: 'transport', clue: 'It flies in the sky.' },
  { word: 'ball', ja: 'ボール', pos: '名詞', ipa: '/bɔːl/', emoji: '⚽', topic: 'play', clue: 'You kick it.' },
  { word: 'kite', ja: 'たこ', pos: '名詞', ipa: '/kaɪt/', emoji: '🪁', topic: 'play', clue: 'It flies in the wind.' },
  { word: 'sun', ja: '太陽', pos: '名詞', ipa: '/sʌn/', emoji: '☀️', topic: 'nature', colour: 'yellow' },
  { word: 'tree', ja: '木', pos: '名詞', ipa: '/triː/', emoji: '🌳', topic: 'nature' },
  { word: 'flower', ja: '花', pos: '名詞', ipa: '/ˈflaʊə/', emoji: '🌸', topic: 'nature' },
  { word: 'star', ja: '星', pos: '名詞', ipa: '/stɑː/', emoji: '⭐', topic: 'nature', clue: 'You can see it in the sky at night.' },
  { word: 'moon', ja: '月', pos: '名詞', ipa: '/muːn/', emoji: '🌙', topic: 'nature' },
  { word: 'rain', ja: '雨', pos: '名詞', ipa: '/reɪn/', emoji: '🌧️', topic: 'nature' },
  { word: 'park', ja: '公園', pos: '名詞', ipa: '/pɑːk/', emoji: '🏞️', topic: 'places' },
  { word: 'beach', ja: 'ビーチ', pos: '名詞', ipa: '/biːtʃ/', emoji: '🏖️', topic: 'places' },
  { word: 'house', ja: '家', pos: '名詞', ipa: '/haʊs/', emoji: '🏠', topic: 'places' },
  { word: 'school', ja: '学校', pos: '名詞', ipa: '/skuːl/', emoji: '🏫', topic: 'places' },
];

export interface ColourDef { word: string; ja: string; hex: string }
export const COLOURS: ColourDef[] = [
  { word: 'red', ja: '赤', hex: '#ef4444' }, { word: 'blue', ja: '青', hex: '#3b82f6' },
  { word: 'green', ja: '緑', hex: '#22c55e' }, { word: 'yellow', ja: '黄', hex: '#facc15' },
  { word: 'pink', ja: 'ピンク', hex: '#f472b6' }, { word: 'orange', ja: 'オレンジ', hex: '#fb923c' },
  { word: 'purple', ja: '紫', hex: '#a855f7' }, { word: 'brown', ja: '茶', hex: '#92400e' },
  { word: 'black', ja: '黒', hex: '#111827' }, { word: 'white', ja: '白', hex: '#f8fafc' },
];
export const NUMBER_WORDS = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
export const NAMES = ['Anna', 'Ben', 'Tom', 'Lucy', 'Sam', 'Kate', 'Dan', 'Mia', 'Jack', 'Emma', 'Ella', 'Max'];
export const PREPS = ['in', 'on', 'under'] as const;
