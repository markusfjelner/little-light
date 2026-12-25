// What Uggla the owl says. She fades a little with every Season (see docs/CHARACTERS.md):
// in Late Summer she is quick and fussy; in Autumn she repeats herself and loses her thread.

export const STORY = {
  intro: [
    'Hoo! Wake up, little light. Wake up!',
    'I am Uggla. I have lived in this tree longer than the village below has had a name. I have waited a long time for you.',
    'You are the tree\'s little light: sunlight caught in its leaves. As long as this tree stands, the year keeps turning.',
    'And it is in trouble. The Iron Jarl has made camp at the edge of the grove, and he wants it down. Here come his woodcutters!',
    'Put your finger on the light, drag it onto them, and they will run. Quickly now!',
  ],
  afterFirst: [
    'Oh... the tree fell.',
    'But listen: the roots are still alive. A guardian tree does not die so easily. Every time it falls, it grows back with a new ring.',
    'Every ring is strength. Spend them, and you will hold longer next time.',
  ],
  /** After the second Round: the Jarl, whom you have just heard shouting from the camp. */
  jarlShouts: [
    'Did you hear him shouting? That is the Iron Jarl. He used to say good morning to me.',
    'Something has got into him this summer. Something cold.',
  ],
  /** A taste of bees, before anyone asks you to give them up. */
  beeArrives: 'Oh, look! A bee has moved into our crown. She has only the one sting in her, but she means every bit of it.',
  loss: [
    'Down again. Up again. That is how trees grow.',
    'Another ring. The roots go deeper each time.',
    'They have more men than sense. We have time.',
    'Rest, little light. The tree is already growing back.',
  ],
  lossAutumn: [
    'Down again. Up again. That is how... I have said that before, have I not?',
    'Another ring. I have lost count of them. I never used to lose count.',
    'Rest, little light. I think I will rest a little too.',
    'Did I tell you about the roots? They go deeper each time. Did I tell you that?',
  ],
  better: ['Longer than ever before! The tree is learning.', 'That was your best defence yet. Hoo!'],
  /** Said during a Round, so short: one glance. Longer explanations wait for the Tree screen. */
  first: {
    logCut: 'He cut a Log out of the tree! Stop him before he gets home!',
    logPick: 'The tree\'s own wood. Keep it safe.',
    logAway: 'He got it home. The camp grows from our wood.',
    hound: 'Hounds! They jump out of your light.',
    foreman: 'A foreman. Your light barely warms that iron.',
    machine: 'Her machine! It throws iron. Get to it!',
    lampLit: 'Her lamp is lit! Hold your light there!',
    lampDone: 'Done! And one of hers is coming to help.',
    lampOut: 'The lamp went out. She managed without us.',
    frost: 'They are covered in frost! Thaw them first!',
    digger: 'He is digging for our amber!',
    burst: 'He got it! Sweep up the Shards!',
    amberDrop: 'He dropped it! Hold your light over the amber.',
    amberAway: 'It got north. Hoo. What is that coming back?',
    glow: 'That one swallowed a Shard. Look at him glow!',
    shardAmber: 'Three Shards make one amber!',
    folkSpot: 'There, the red glow! That is what they are looking for.',
    folkLost: 'The diggers took it. Poor soul.',
    rot: 'Rot on the trunk! Come home and burn it off!',
    motes: 'She is drinking amber! Catch it before it reaches her!',
    kin: 'She called, and they came. They cannot rest either.',
    fog: 'Fog. I never liked the fog.',
  } as Record<string, string>,
  bossArrives: { ironJarl: 'Sunset. The Iron Jarl himself!', barrowQueen: 'Sunset. The Barrow Queen comes up out of the earth.' } as Record<string, string>,
  bossCalls: { ironJarl: 'He blows his horn! More are coming.', barrowQueen: 'Her lullaby! Now, while she stands still!' } as Record<string, string>,
  bossStagger: { ironJarl: 'He staggers! Not beaten yet.', barrowQueen: 'She sways! Not yet.' } as Record<string, string>,
  amberFirst: 'Amber! Tap it below, or keep it for later.',
  amberNew: 'A new kind of amber!',
  /** After the Round, on the Tree screen: what a new kind of Amber does. */
  amberLearn: (name: string, text: string) => `That ${name} amber you found: ${text.charAt(0).toLowerCase()}${text.slice(1)}`,
  banked: 'You did not use all your amber, so I put it by the roots. Look for the buds marked ◆: that is what it can wake.',
  /** When the Ironworks camp reaches a new size (index = the new size). */
  campGrew: [
    '',
    'Look at the edge of the grove: the camp has a log yard now, piled with our wood. More of them will come.',
    'They have built a sawmill out of the tree\'s own wood. Hear it? More woodcutters, and tougher ones.',
    'A chimney. That camp is a works now. It will not stop growing on its own, little light.',
  ],
  /** Frostbite: Uggla sees what it does to you (at the first, fourth and tenth use). */
  paler: {
    1: 'You used it. Of course you did, it works. It is only... you are a little paler this morning. It is probably the weather.',
    4: 'You are cold to sit next to, do you know that? You did not use to be.',
    10: 'I knew someone who shone like that, once. Pale, and very beautiful. Please be careful.',
  } as Record<number, string>,
  arrive: {
    autumn: [
      'Smell that? Wet leaves. Autumn already, and the tree is turning gold.',
      'The men from the camp are back. But look at them: frost on their backs, and they do not hear me when I shout. They are digging. Every one of them wants amber.',
      'And down by the old barrows there was a light last night. I am sure it was nothing. Come, Gl... come, little light. Here they are!',
    ],
  } as Record<string, string[]>,
};
