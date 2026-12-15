// What Uggla the owl says.

export const STORY = {
  intro: [
    'Hoo! Wake up, little light. Wake up!',
    'I am Uggla. I have lived in this guardian tree longer than the village below has had a name.',
    'You are the tree\'s spirit: sunlight caught in its leaves. And the tree is in trouble. The Iron Jarl wants its wood for the Winter King\'s ships.',
    'Here come his woodcutters. Put your finger on the light, drag it onto them, and they will run. Quickly now!',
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
  first: {
    hound: 'Hounds! Skittish things. They jump out of your light.',
    foreman: 'An armoured foreman. Your light barely warms that iron.',
    thrower: 'That one stops far out and throws. Go and get him!',
    helmet: 'An iron hat! Your light slides right off it. Let your friends handle him.',
    wisp: 'Frost wisps. Claws pass through them, and they freeze whatever they touch. Only light hurts them.',
  } as Record<string, string>,
  bossArrives: { ironJarl: 'Sunset. The Iron Jarl himself!', rimeHag: 'Sunset. The Rime Hag rises out of the ice!' } as Record<string, string>,
  bossCalls: { ironJarl: 'He blows his horn! More are coming.', rimeHag: 'She wails! The marsh answers.' } as Record<string, string>,
  bossStagger: { ironJarl: 'He staggers! Not beaten yet.', rimeHag: 'She shrieks! Not beaten yet.' } as Record<string, string>,
  amberFirst: 'Sun-amber! Tap it below to release the sunlight.',
  amberNew: 'A new kind of amber!',
  win: {
    grove: [
      'The Jarl runs! He dropped his map in the moss, and look where it points: north, into the Frostmarsh.',
      'That is where the Winter King\'s frost begins. The tree gives you a seed of itself. Plant it there, and everything the tree has learned goes with it.',
      'Whenever you are ready, little light. The road north is on the map.',
    ],
    frostmarsh: [
      'The Rime Hag is gone, and the ice is cracking. Listen: frogs!',
      'The tree has grown here too. But the wind from the mountains is colder still. Trollheim Pass, where the Mountain King lives.',
      'That road is still snowed in. Rest now. The marsh is safe.',
    ],
  } as Record<string, string[]>,
  arrive: {
    frostmarsh: [
      'Brr. The Frostmarsh. You planted the seed in the only dry spot, and look: the same tree, with every ring it ever grew.',
      'Out here the fog hides them until they are close, and the ice carries them fast. Watch the frozen channels.',
      'Here they come. Hoo, it is cold!',
    ],
  } as Record<string, string[]>,
};
