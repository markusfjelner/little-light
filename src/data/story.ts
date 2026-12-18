// What Uggla the owl says.

export const STORY = {
  intro: [
    'Hoo! Wake up, little light. Wake up!',
    'I am Uggla. I have lived in this guardian tree longer than the village below has had a name. I have waited a long time for you.',
    'You are the tree\'s little light: sunlight caught in its leaves. As long as this tree stands, the year keeps turning.',
    'And it is in trouble. The Iron Jarl has made camp at the edge of the grove, and he wants its wood. Here come his woodcutters!',
    'Put your finger on the light, drag it onto them, and they will run. Quickly now!',
  ],
  afterFirst: [
    'Oh... the tree fell.',
    'But listen: the roots are still alive. A guardian tree does not die so easily. Every time it falls, it grows back with a new ring.',
    'Every ring is strength. Spend them, and you will hold longer next time.',
  ],
  loss: [
    'Down again. Up again. That is how trees grow.',
    'Another ring. The roots go deeper each time.',
    'They have more men than sense. We have time.',
    'Rest, little light. The tree is already growing back.',
  ],
  better: ['Longer than ever before! The tree is learning.', 'That was your best defence yet. Hoo!'],
  /** Said during a Round, so short: one glance. Longer explanations wait for the Tree screen. */
  first: {
    logCut: 'He cut a Log out of the tree! Stop him before he reaches the camp!',
    logPick: 'The tree\'s own wood. Keep it safe.',
    logAway: 'He got it home. The camp grows from our wood.',
    hound: 'Hounds! They jump out of your light.',
    foreman: 'A foreman. Your light barely warms that iron.',
    thrower: 'He throws from far out. Go and get him!',
    helmet: 'An iron hat! Your light slides off it.',
    wisp: 'Frost wisps! Only light hurts them.',
    walker: 'A Barrow-walker! He is after the amber, not the tree.',
    barrowLight: 'Barrow lights! Do not let the friends follow them.',
    risen: 'Woodcutters... risen from the barrows. Hoo.',
    amberDrop: 'He dropped it! Hold your light over the amber.',
    amberAway: 'The amber got home. The barrows drink it like summer.',
  } as Record<string, string>,
  bossArrives: { ironJarl: 'Sunset. The Iron Jarl himself!', rimeHag: 'Sunset. The Rime Hag rises out of the ice!', barrowQueen: 'Sunset. The Barrow Queen comes up out of the earth.' } as Record<string, string>,
  bossCalls: { ironJarl: 'He blows his horn! More are coming.', rimeHag: 'She wails! The marsh answers.', barrowQueen: 'Her lullaby! Now, while she stands still!' } as Record<string, string>,
  bossStagger: { ironJarl: 'He staggers! Not beaten yet.', rimeHag: 'She shrieks! Not beaten yet.', barrowQueen: 'She sways! Not yet.' } as Record<string, string>,
  amberFirst: 'Amber! Tap it below to release the sunlight.',
  amberNew: 'A new kind of amber!',
  /** After the Round, on the Tree screen: what a new kind of Amber does. */
  amberLearn: (name: string, text: string) => `That ${name} amber you found: ${text.charAt(0).toLowerCase()}${text.slice(1)}`,
  /** When the barrows wake further (index = how far). */
  barrowsWoke: [
    '',
    'One of the barrows has opened. A cold light inside. Every piece of amber that goes in there wakes them more.',
    'Three barrows open now. More of them will come, and stronger.',
    'All the barrows stand open. Down there it is summer, and it never ends.',
  ],
  /** When the Ironworks camp reaches a new size (index = the new size). */
  campGrew: [
    '',
    'Look at the edge of the grove: the camp has a log yard now, piled with our wood. More of them will come.',
    'They have built a sawmill out of the tree\'s own wood. Hear it? More woodcutters, and tougher ones.',
    'A chimney. That camp is a works now. It will not stop growing on its own, little light.',
  ],
  win: {
    grove: [
      'The Jarl runs! But look: his camp still stands at the edge of the grove. He will be back.',
      'And feel the wind. Summer is ending. The marsh below us is already freezing, earlier than it should.',
      'Something is pushing the year towards winter, little light. When you are ready, the next Chapter begins.',
    ],
  } as Record<string, string[]>,
  arrive: {
    autumn: [
      'Smell that? Wet leaves. Autumn has come to the grove, little light, and the tree is turning gold.',
      'And listen, down by the old barrows. Something is digging. The Barrow Folk are waking, and they want amber.',
      'Watch the slow ones: they go for the glowing spots. And mind the little lights in the fog. Here they come!',
    ],
  } as Record<string, string[]>,
};
