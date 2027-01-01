// Early Winter: what is said. See docs/STORY.md, chapter III. A line without a name is told by nobody.
import type { Fire, FolkId, GiftId, Road } from './types';

export interface Voice { who: string; art: string; text: string }
export type Line = string | Voice; // a plain string is Uggla
const tova = (text: string): Voice => ({ who: 'Tova', art: 'tova0', text });
const forge = (text: string): Voice => ({ who: 'Ylva', art: 'forgemaster', text });
const jarl = (text: string): Voice => ({ who: 'Torkel', art: 'jarl_free', text });
const king = (text: string): Voice => ({ who: 'A voice in the snow', art: 'voice', text });
const vide = (text: string): Voice => ({ who: 'The Captain', art: 'vide0', text });
const rime = (text: string): Voice => ({ who: 'An old woman', art: 'mother0', text });
const told = (text: string, art = 'hearth1'): Voice => ({ who: '', art, text });

export const WINTER = {
  arrive: (road: Road): Line[] => [
    'Snow! In... what month is it? Never mind. Look, little light. Look who is coming up the path.',
    told('The whole village. Blankets, pots, and one goat. An old man with a red sled takes off his hat to you.'),
    road === 'natural' ? jarl('"We have nowhere else to go. I know what I have done to that tree. May we sit under it?"'.replace(/"/g, '')) : forge('It is warmer under the tree than in our own beds. You do not mind, do you? We brought soup.'),
    tova('Are you the light? Mama said you were bigger. I am Tova. We live here now. The goat does, too.'),
    'They have built hearths. As long as those burn, the cold keeps its distance. And I think the frozen men know it.',
  ],
  /** After the first Round. */
  names: [
    tova('I have given the hedgehogs names. That one is Button. And that one is Button too. I cannot tell them apart.'),
    'They have names already, child. Nobody ever asks.',
  ] as Line[],
  /** The first time the Winter King speaks: after a fall, while Uggla sleeps. */
  voice: (falls: string): Line[] => [
    told('Uggla is asleep. It is snowing, and the flakes are falling very slowly.', 'voice'),
    king('There you are.'),
    king(`That was the ${falls} time it fell. I have been counting. Did she tell you that you can stop?`),
    king('You need not answer. I only wanted to see if you were cold.'),
    'Hm? Who are you talking to? ...Nobody? It smells of snow in here.',
  ],
  /** Before the Forge-master asks. */
  cough: (road: Road): Line[] => [
    tova('I do not sleep in my coat because I am cold. I sleep in it because it is mine.'),
    told('She coughs. It takes a while before she is done.', 'tova0'),
    jarl('I can hear that through two walls. I heard it all last winter.'),
    // On the natural road the two of them have not spoken since the summer.
    road === 'natural' ? told('Ylva has come down from the hill. She does not look at her brother. But she hands him the cup, and he holds it.', 'forgemaster') : 'I do not like that cough.',
  ],
  ask: (road: Road, kept: FolkId[]): Line[] => [
    forge(road === 'natural' ? 'You said no to me once, and you may have been right. I am asking again. It is Tova now.' : 'You kept my lamp lit all summer, so I will ask you straight. We are not going to last until spring.'),
    forge('There was smoke from twelve chimneys last week. This morning there were nine. I can build a fire on the hill that burns right through the winter. But wood only burns. Nothing burns as long as a last summer.'),
    forge(kept.length ? 'You have ' + (kept.length > 1 ? 'some' : 'one') + ' in your light. I have seen the glow. I know whose it is, and I am asking all the same.' : 'You gave yours back. I would have, too. Then I need a branch from the tree. A living one, as thick as I am.'),
  ],
  fire: {
    kicker: 'Early Winter', title: 'The great fire',
    says: 'Winter takes somebody every year. We call it the turning of the year, as if it was nobody\'s fault.',
    fed: {
      label: 'Feed the fire',
      sub: (kept: number) => (kept ? 'The summers you kept will burn, and their Spells with them.' : 'The tree gives up a living branch. It will not stand as firmly.'),
      she: 'Then Tova can take her coat off.', uggla: 'Then it will be warm. Yes. I will just sit down for a bit.',
    },
    refused: {
      label: 'Keep the tree whole', sub: () => 'Nothing burns. The tree draws its warmth in, down to the roots.',
      she: 'Then I hope that tree remembers our names.', uggla: 'There is room under it for a good many people. Not for everyone.',
    },
  },
  burns: {
    halvar: [told('A small girl lets go of a thumb. Three steps, down by the river. Then the picture curls at the edges.', 'halvar0'), forge('I know that river. It runs below our house. ...That is my great-grandmother. No. Put it in. Quickly, before I think.')],
    signe: [told('Yellow ribbons. They are the last thing to burn.', 'signe0')],
    lykt: [told('Every window open, and music in all of them. Then they go dark, one by one.', 'lykt0')],
    hild: [told('A long table. Somebody has spilt the milk, and nobody minds.', 'hild0')],
  } as Record<FolkId, Line[]>,
  branch: [told('The tree does not make a sound. That is the worst of it.')] as Line[],
  afterFed: [
    tova('It is so WARM! Look! I can feel my toes! All of them!'),
    'Lovely. Lovely. I will just rest my eyes a bit. I can keep a lookout with my eyes shut. I have done it for years.',
  ] as Line[],
  afterRefused: [
    forge('I understand you. I do. I only cannot forgive it yet.'),
    told('She walks back up the hill. Down in the village, a window goes dark.'),
    'Feel the bark, little light. It is warm. It has not done that since I was young.',
    tova('Can I bring my pillow?'),
  ] as Line[],
  /** A little later: what the choice has turned into. */
  later: {
    fed: [
      forge('Listen to them. They are laughing. The old man with the red sled is giving rides. When did you last hear that?'),
      forge('I have been thinking. When spring comes... why ever let it go out?'),
      '...Hm? Yes. Very warm.',
    ],
    refused: [
      tova('The old man with the red sled has not lit his lamp. Mama says that he has gone to sleep. But it is only afternoon.'),
      told('She coughs. Ylva looks at you, and then she looks away.', 'tova0'),
      'Come and sit here, child. Under the wing. No, the other one, that one is draughty.',
    ],
  } as Record<Exclude<Fire, ''>, Line[]>,
  /** Uggla says the first half of it. */
  truth: (falls: number): Line[] => [
    tova(`I have found ${falls} feathers under the tree. Grey ones. I counted them twice. How many times has it fallen down?`),
    told('You know how many. It is the same number.', 'feather'),
    'Owls moult, child. Run along, and see to Button.',
    'Do not make that face, little light. I have been old once before. There was a night when I was supposed to die, and somebody held on to me. It was meant so very kindly.',
    'So I am late, you see. Very, very late. And lately it has begun to catch up with me, a little at a time. I do not mind. ...That is all. Go to sleep.',
  ],

  // ── The Winter King's gifts ──
  gifts: {
    night: {
      name: 'One More Night', icon: '☾', text: 'Once every Round, when the tree is about to fall, everything stops, and it gets a third of its strength back.',
      offer: (f: Fire) => [
        f === 'fed' ? king('She is worse, is she not? It is the fire. Warmth takes her, a little at a time. I never could bear to watch it.') : king('Another window went dark tonight. You did that for the tree. I am not saying it was wrong. I am saying it must be heavy.'),
        king('Let me give you one thing. When the tree is about to fall, I will hold the night still. Only for a moment. Only until you have your breath back.'),
      ],
      noticed: ['There is frost on the bark this morning. On the inside.'],
    },
    friends: {
      name: 'Nobody Is Gone', icon: '♡', text: 'Friends who fall get up again after eight seconds, with frost in their fur.',
      offer: () => [king('Your little ones fall down, and they do not get up. You pretend that you do not count them.'), king('Why should anybody have to be gone?')],
      noticed: [tova('Button is cold. He does not shiver, though. Is that good?')],
    },
    spells: {
      name: 'Nothing Runs Out', icon: '∞', text: 'The first Spell you use in every Round comes back at once.',
      offer: () => [king('You save the best until it is almost too late, and then it is over. I used to do that.'), king('It need not be over.')],
      noticed: ['You did not look up when I called you. I called you twice.'],
    },
  } as Record<GiftId, { name: string; icon: string; text: string; offer: (f: Fire) => Line[]; noticed: Line[] }>,
  /** You said no to something, and he asks once more. Only once. */
  giftAgain: [king('Down again. I saw it. And tomorrow you will get up and do it all over, and she will tell you that this is how trees grow.'), king('It is still here, if you want it.')] as Line[],
  giftSays: 'It costs a little warmth. You have so much.',
  giftYes: [king('There. That was not so hard.'), king('You see? Nobody was hurt.'), king('Now nothing has to end. You are very nearly there.')] as Line[],
  giftNo: [king('As you like. I am not going anywhere.'), king('She taught you to say that, I suppose. Never mind.'), king('You are very sure. So was I, once.'), king('I will not ask again. But I will be here.')] as Line[],
  giftNoAfter: [tova('You are nice and warm today. I am going to sit exactly here.')] as Line[],
  /** Torkel is the only other one who has heard that voice. He said yes. */
  torkel: {
    took: [
      jarl('The snow went slow last night. I know what that is. ...It knew my name, too.'),
      jarl('It was never unkind. It was the kindest thing anybody said to me all that winter. I had the axe in my hand before it had finished talking.'),
    ],
    refused: [
      told('Torkel is sitting on the chopping block. He is not chopping.', 'jarl_free'),
      jarl('It talks to you, at night. I can tell. The snow goes slow.'),
      jarl('And you say no. How do you do that? It was the kindest thing anybody said to me all that winter. I had the axe in my hand before it had finished talking.'),
      tova('Uncle Torkel? The soup is boiling over.'),
    ],
  } as Record<'took' | 'refused', Line[]>,
  /** You took a gift, and somebody you laid to rest feels it. */
  stirs: [told('Up in the hill, a door that was closed stands open a crack.', 'mound_open')] as Line[],

  // ── The end ──
  thawed: (fire: Fire): Line[] => [
    vide('I promised their mothers that I would bring them all home. He said that he could keep them. And he did. He kept them.'),
    told('They stand there and look at their hands. Not one of them is missing.', 'woodcutter0'),
    fire === 'fed' ? tova('You can sit by our fire. It is big enough for everybody.') : tova('There is room under the tree. But you have to take your boots off.'),
    'Well. That is that. Listen how quiet it...',
    forge(fire === 'fed' ? 'With a fire like that I can melt amber by the bucket. I could grind a glass as big as a cartwheel. ...I am only saying that I could.'
      : 'With a proper fire I could melt amber by the bucket. I could grind a glass as big as a cartwheel. ...I have not got one. I am only saying that I could.'),
  ],
  mother: [
    told('Nobody sees where she comes from. An old woman, walking through the snow. She leaves no tracks.', 'mother0'),
    told('The tree is not afraid of her. It is smiling.', 'mother0'),
    'You are late.',
    rime('I was kept.'),
    'I know. I am sorry about that. I have grown fat and talkative.',
    rime('You always talked.'),
    'Give me a moment, will you? There is something I ought to have said a long time ago.',
    'Little light. If he ever asks you, say—',
  ] as Line[],
  stopped: [
    told('The snow stops in the air.', 'voice'),
    king('One more night. I can do that for you.'),
    king('I did not ask. I knew what you would say.'),
    told('The old woman is gone. Uggla is breathing. She does not wake.', 'owl_sleep'),
    tova('Is she sleeping? ...I will put my scarf on her.'),
  ] as Line[],
  next: [told('Outside, somebody has begun to roll a very large snowball.', 'owl_sleep')] as Line[],

  /** Uggla sleeps. Tova keeps you company. */
  asleep: [tova('She is still asleep. I have told her everything that happened. I think she liked the part with the soup.'), tova('Shh. Down again, up again. That is what she would say.')] as Line[],
  loss: {
    '': ['Down again. Up again. The roots do not mind the snow.', 'Another ring. A thin one. Winter rings always are.', 'Somebody has made soup. Be brave.'],
    refused: ['Down again. Up again. And still warm, down in the roots.', 'Torkel has made soup. Be brave.', 'They slept through it, down there. Can you believe it? Children sleep through anything.'],
  } as Record<string, string[]>,
  /** She is too warm to be quite awake. Now and then you can hear it. */
  sleepy: ['Hm? What? ', '...Yes. Yes, I saw it. ', 'I was not asleep. '],
  lossFed: [tova('It fell on nobody! I checked.'), tova('Uggla said "down again, up again" in her sleep. I think that was for you.'), tova('Uncle Torkel has made soup. You are lucky that you do not eat.')] as Line[],
};

/** "third", "23rd": how he counts. */
export const nth = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
