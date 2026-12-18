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
  } as Record<string, string>,
  bossArrives: { ironJarl: 'Sunset. The Iron Jarl himself!', rimeHag: 'Sunset. The Rime Hag rises out of the ice!' } as Record<string, string>,
  bossCalls: { ironJarl: 'He blows his horn! More are coming.', rimeHag: 'She wails! The marsh answers.' } as Record<string, string>,
  bossStagger: { ironJarl: 'He staggers! Not beaten yet.', rimeHag: 'She shrieks! Not beaten yet.' } as Record<string, string>,
  amberFirst: 'Amber! Tap it below to release the sunlight.',
  amberNew: 'A new kind of amber!',
  /** After the Round, on the Tree screen: what a new kind of Amber does. */
  amberLearn: (name: string, text: string) => `That ${name} amber you found: ${text.charAt(0).toLowerCase()}${text.slice(1)}`,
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
      'Something is pushing the year towards winter, little light. When you are ready, the next chapter is in my book of chapters.',
    ],
    frostmarsh: [
      'The Rime Hag is gone, and the ice is cracking. Listen: frogs!',
      'The tree has grown here too. But the wind from the mountains is colder still. Trollheim Pass, where the Mountain King lives.',
      'That road is still snowed in. Rest now. The marsh is safe.',
    ],
  } as Record<string, string[]>,
  arrive: {
    frostmarsh: [
      'Brr. The marsh below the grove has frozen, and the frost has crept all the way up to the tree. The same tree, with every ring it ever grew.',
      'Out here the fog hides them until they are close, and the ice carries them fast. Watch the frozen channels.',
      'Here they come. Hoo, it is cold!',
    ],
  } as Record<string, string[]>,
};
