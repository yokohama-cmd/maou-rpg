// 手書きのオリジナル文章問題データ（すべて本アプリ用に作成）
export interface GrammarItem { s: string; choices: string[]; a: string; tags: string[]; vocab?: string[]; why: string }
export const GRAMMAR_ITEMS: GrammarItem[] = [
  { s: 'I ___ a girl.', choices: ['am', 'is', 'are'], a: 'am', tags: ['be_verb'], why: 'I のときは am を使います。' },
  { s: 'He ___ my brother.', choices: ['is', 'am', 'are'], a: 'is', tags: ['be_verb'], why: 'He のときは is を使います。' },
  { s: 'They ___ my friends.', choices: ['are', 'is', 'am'], a: 'are', tags: ['be_verb'], why: 'They のときは are を使います。' },
  { s: 'My mother ___ a teacher.', choices: ['is', 'are', 'am'], a: 'is', tags: ['be_verb'], vocab: ['mother'], why: '1人のときは is を使います。' },
  { s: 'Where ___ my bag? It is on the chair.', choices: ['is', 'are', 'am'], a: 'is', tags: ['be_verb', 'question_words'], vocab: ['bag', 'chair'], why: 'bag は1つなので is です。' },
  { s: 'She ___ two cats.', choices: ['has', 'have', 'is'], a: 'has', tags: ['have_has'], vocab: ['cat'], why: 'She のときは has を使います。' },
  { s: 'I ___ a red bag.', choices: ['have', 'has', 'are'], a: 'have', tags: ['have_has'], vocab: ['bag'], why: 'I のときは have を使います。' },
  { s: 'A fish can ___, but it can not fly.', choices: ['swim', 'read', 'write'], a: 'swim', tags: ['can_cant'], vocab: ['fish'], why: '魚が できるのは swim（泳ぐ）です。' },
  { s: 'Look at ___ dog! It is big.', choices: ['that', 'those', 'these'], a: 'that', tags: ['this_that'], vocab: ['dog'], why: '1ぴきなので that です。' },
  { s: '___ are my shoes.', choices: ['These', 'This', 'That'], a: 'These', tags: ['these_those', 'plural'], vocab: ['shoes'], why: 'shoes は複数なので These です。' },
  { s: 'I have ___ apple.', choices: ['an', 'a', 'two'], a: 'an', tags: ['a_an'], vocab: ['apple'], why: 'apple は母音の音で始まるので an です。' },
  { s: 'She has ___ cat.', choices: ['a', 'an', 'two'], a: 'a', tags: ['a_an'], vocab: ['cat'], why: 'cat は子音の音で始まるので a です。' },
  { s: 'There ___ three birds in the tree.', choices: ['are', 'is', 'am'], a: 'are', tags: ['there_is_are', 'plural'], vocab: ['bird', 'tree'], why: '3羽（複数）なので There are です。' },
  { s: 'There ___ a ball under the bed.', choices: ['is', 'are', 'am'], a: 'is', tags: ['there_is_are'], vocab: ['ball', 'bed'], why: '1つなので There is です。' },
  { s: 'Mia puts her book in her bag. The book is ___ the bag.', choices: ['in', 'on', 'under'], a: 'in', tags: ['preposition'], vocab: ['book', 'bag'], why: 'put ... in で「中に」入れたので in です。' },
  { s: 'The cat is sleeping on the bed. The cat is ___ the bed.', choices: ['on', 'in', 'under'], a: 'on', tags: ['preposition'], vocab: ['cat', 'bed'], why: 'sleeping on ... なので on です。' },
  { s: 'The ball is not on the table. It is ___ the table.', choices: ['under', 'on', 'am'], a: 'under', tags: ['preposition'], vocab: ['ball'], why: 'on ではない、の次なので under が合います。' },
  { s: 'What ___ is it? It is red.', choices: ['colour', 'time', 'name'], a: 'colour', tags: ['question_words'], why: 'red は色です。What colour ... ? で色をたずねます。' },
  { s: 'How ___ dogs can you see? Three.', choices: ['many', 'old', 'are'], a: 'many', tags: ['question_words', 'numbers'], vocab: ['dog'], why: '数をたずねるときは How many です。' },
  { s: '___ is your name? My name is Ben.', choices: ['What', 'Where', 'How'], a: 'What', tags: ['question_words'], why: '名前は What でたずねます。' },
  { s: '___ old are you? I am seven.', choices: ['How', 'What', 'Who'], a: 'How', tags: ['question_words', 'numbers'], why: '年れいは How old でたずねます。' },
  { s: 'Open the door, ___.', choices: ['please', 'yes', 'two'], a: 'please', tags: ['imperative'], vocab: ['door'], why: 'おねがいするときは please をつけます。' },
  { s: 'We ___ to school by bus.', choices: ['go', 'goes', 'going'], a: 'go', tags: ['present_simple'], vocab: ['school', 'bus'], why: 'We のときは go です。' },
  { s: 'This is my bag. It is ___ bag.', choices: ['my', 'I', 'me'], a: 'my', tags: ['possessive', 'pronoun'], vocab: ['bag'], why: '「わたしの」は my です。' },
];

export interface FactualItem { s: string; choices: string[]; a: string; vocab: string[]; why: string }
export const FACTUAL_ITEMS: FactualItem[] = [
  { s: 'Elephants are very ___. They have long noses.', choices: ['big', 'small', 'blue'], a: 'big', vocab: ['elephant'], why: 'elephant（ぞう）は とても big（大きい）です。' },
  { s: 'Fish live in the ___. They can swim.', choices: ['water', 'tree', 'bed'], a: 'water', vocab: ['fish'], why: '魚は water（水）の中にすみます。' },
  { s: 'Birds have two wings. Many birds can ___.', choices: ['fly', 'drive', 'read'], a: 'fly', vocab: ['bird'], why: '鳥は fly（飛ぶ）ことができます。' },
  { s: 'Cows give us ___. We drink it every day.', choices: ['milk', 'shoes', 'cars'], a: 'milk', vocab: ['cow', 'milk'], why: '牛は milk（牛乳）をくれます。' },
  { s: 'A bee makes ___. It is sweet.', choices: ['honey', 'bread', 'rice'], a: 'honey', vocab: ['bee'], why: 'みつばちは honey（はちみつ）を作ります。' },
  { s: 'The sun is in the ___. It is hot.', choices: ['sky', 'box', 'bag'], a: 'sky', vocab: ['sun'], why: '太陽は sky（空）にあります。' },
  { s: 'We use our ___ to see. We have two.', choices: ['eyes', 'ears', 'hands'], a: 'eyes', vocab: ['eye'], why: '見るのは eyes（目）です。' },
  { s: 'A bike has two ___. You can ride it.', choices: ['wheels', 'wings', 'ears'], a: 'wheels', vocab: ['bike'], why: '自転車には2つの wheels（車輪）があります。' },
];

export interface StoryQ { q: string; a: string; choices: string[]; accept?: string[]; vocab: string[]; grammar: string[] }
export interface Story { id: string; text: string; qs: StoryQ[]; topic: string }
export const STORIES: Story[] = [
  { id: 's1', topic: 'animals', text: 'Tom has a dog. The dog is brown. Tom and his dog go to the park. They play with a ball.', qs: [
    { q: 'What colour is the dog?', a: 'brown', choices: ['brown', 'black', 'white'], vocab: ['dog'], grammar: ['question_words'] },
    { q: 'Where do they go?', a: 'park', choices: ['park', 'school', 'beach'], vocab: ['park'], grammar: ['question_words'] },
    { q: 'What do they play with?', a: 'ball', choices: ['ball', 'kite', 'bike'], vocab: ['ball'], grammar: ['question_words'] } ] },
  { id: 's2', topic: 'places', text: 'Lucy is at the beach. It is sunny. She sees a boat and two birds. She eats an apple.', qs: [
    { q: 'What does Lucy eat?', a: 'apple', choices: ['apple', 'cake', 'egg'], vocab: ['apple', 'beach'], grammar: ['question_words'] },
    { q: 'How many birds does Lucy see?', a: 'two', choices: ['two', 'three', 'five'], accept: ['2'], vocab: ['bird'], grammar: ['numbers', 'question_words'] },
    { q: 'What is the weather like?', a: 'sunny', choices: ['sunny', 'rainy', 'cold'], vocab: ['sun'], grammar: ['question_words'] } ] },
  { id: 's3', topic: 'family', text: 'It is Sam\'s birthday. His mother gives him a red bike. His father makes a cake. Sam is very happy.', qs: [
    { q: 'What colour is the bike?', a: 'red', choices: ['red', 'blue', 'green'], vocab: ['bike'], grammar: ['question_words'] },
    { q: 'Who makes the cake?', a: 'father', choices: ['father', 'mother', 'baby'], accept: ['dad'], vocab: ['father', 'cake'], grammar: ['question_words'] },
    { q: 'What does Sam get from his mother?', a: 'bike', choices: ['bike', 'ball', 'hat'], vocab: ['bike', 'mother'], grammar: ['question_words'] } ] },
  { id: 's4', topic: 'home', text: 'Anna is in her room. There is a bed, a chair and a box. A cat is under the bed. Anna has a blue bag on the chair.', qs: [
    { q: 'Where is the cat?', a: 'under', choices: ['under', 'on', 'in'], vocab: ['cat', 'bed'], grammar: ['preposition', 'question_words'] },
    { q: 'What colour is the bag?', a: 'blue', choices: ['blue', 'pink', 'black'], vocab: ['bag'], grammar: ['question_words'] },
    { q: 'What is on the chair?', a: 'bag', choices: ['bag', 'cat', 'box'], vocab: ['bag', 'chair'], grammar: ['preposition', 'question_words'] } ] },
];

export interface DialogueItem { q: string; a: string; wrong: [string, string]; vocab: string[]; grammar: string[] }
export const DIALOGUES: DialogueItem[] = [
  { q: 'What is your name?', a: 'My name is Lucy.', wrong: ['I am seven.', 'It is a cat.'], vocab: [], grammar: ['question_words'] },
  { q: 'How old are you?', a: 'I am eight.', wrong: ['I am fine, thanks.', 'It is red.'], vocab: [], grammar: ['question_words', 'numbers'] },
  { q: 'What colour is your bag?', a: 'It is blue.', wrong: ['It is a dog.', 'I have two.'], vocab: ['bag'], grammar: ['question_words'] },
  { q: 'Can you swim?', a: 'Yes, I can.', wrong: ['Yes, it is.', 'It is a fish.'], vocab: [], grammar: ['can_cant'] },
  { q: 'Do you like pizza?', a: 'Yes, I do.', wrong: ['Yes, it is.', 'I am nine.'], vocab: ['pizza'], grammar: ['present_simple'] },
  { q: 'Where is the ball?', a: 'It is under the bed.', wrong: ['It is red.', 'I like it.'], vocab: ['ball', 'bed'], grammar: ['preposition', 'question_words'] },
  { q: 'How many cats can you see?', a: 'I can see three.', wrong: ['I am three.', 'They are red.'], vocab: ['cat'], grammar: ['numbers', 'question_words'] },
  { q: 'Is this your book?', a: 'Yes, it is.', wrong: ['Yes, I can.', 'It is Tuesday.'], vocab: ['book'], grammar: ['this_that'] },
  { q: 'Have you got a pen?', a: 'Yes, I have.', wrong: ['Yes, I am.', 'It is on the desk.'], vocab: ['pen'], grammar: ['have_has'] },
  { q: 'What is this?', a: 'It is a kite.', wrong: ['I am a kite.', 'Yes, it is.'], vocab: ['kite'], grammar: ['this_that', 'question_words'] },
  { q: 'Who is that girl?', a: 'She is my sister.', wrong: ['He is my brother.', 'It is my bag.'], vocab: ['girl'], grammar: ['pronoun', 'question_words'] },
  { q: 'Where is your mother?', a: 'She is in the house.', wrong: ['It is in the house.', 'He is a teacher.'], vocab: ['mother', 'house'], grammar: ['preposition', 'pronoun'] },
];
