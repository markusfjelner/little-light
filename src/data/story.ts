// What Uggla the owl says. She fades a little with every Season (see docs/CHARACTERS.md):
// in Late Summer she is quick and fussy; in Autumn she repeats herself and loses her thread.

export const STORY = {
  /** Before you put your finger on the light, and after. */
  wake: 'Hoo! Wake up, little light. Wake up!',
  touch: 'Put your finger on the light',
  intro: [
    'There you are. I am Uggla. I have waited a long time for you.',
    'You are this tree\'s little light: sunlight caught in its leaves. As long as the tree stands, the year keeps turning.',
    'And somebody wants it down. Here come the Iron Jarl\'s woodcutters! Drag yourself onto them, and they will run.',
  ],
  afterFirst: [
    'Oh. It fell. No, do not be sad, little light. You do not know this tree yet. Watch.',
    'Nobody has ever kept it down. It gets up, with a new ring in it. Every ring is strength. Spend them, and you will hold longer next time.',
  ],
  /** After the second Round: the Jarl, whom you have just heard shouting from the camp. */
  jarlShouts: [
    'Did you hear him shouting? That is the Iron Jarl. Torkel, he is called. He used to say good morning to me. Every single day, with his hat in his hand.',
    'Something has got into him this summer. Something cold.',
  ],
  /** Somebody is watching, already in Late Summer. */
  flake: 'There was a snowflake on the bark this morning. In August. ...Blow on it, will you? Quickly.',
  /** A taste of bees, before anyone asks you to give them up. */
  beeArrives: 'Oh, look! A bee has moved into our crown. She has only the one sting in her, but she means every bit of it.',
  /** Said once, the first time you play on with somebody's last summer in your light. */
  angry: 'You kept what was theirs. If you think better of it, their page in my book is still open.',
  warmTip: 'Did you see them wander off? There is a warm bud at the very top of the crown. Friends inside your light do not wander.',
  helped: 'They got out of bed. For us. I did not think that anyone remembered how to do that.',
  loss: [
    'Down again. Up again. That is how trees grow.',
    'Another ring. The roots go deeper each time.',
    'They have more men than sense. We have time.',
    'Let them bring bigger axes. You cannot keep a tree like that down.',
  ],
  lossAutumn: [
    'Down again. Up again. That is how... I have said that before, have I not?',
    'Another ring. I have lost count of them. I never used to lose count.',
    'Rest, little light. I think I will rest a little too.',
    'Did I tell you about the roots? They go deeper each time. Did I tell you that?',
    'That? That is only a feather. I have plenty.',
    'It got up. It always gets up. But have you noticed how fast the year is going? It is dark already.',
  ],
  won: ['And they are gone. Listen to how quiet it is.'],
  /** You cut a branch yourself: the first time, and after that. */
  cutFirst: 'You cut it? ...You? No, no. I am sure that you had a reason.',
  cutAgain: ['Another one. Well. It is your tree, too.', 'It does not say anything. It never does.'],
  better: ['Longer than ever before! The tree is learning.', 'That was your best defence yet. Hoo!'],
  /** Said during a Round, so short: one glance. Longer explanations wait for the Tree screen. */
  first: {
    summer: 'Oh. Do you smell that? It is July. ...It is somebody\'s July.',
    tooLate: 'They are going home. There was nothing left of it to come for.',
    putDown: 'Look! He put his axe down. He is only warming his hands.',
    song: 'Hush. Do you hear that? It comes from the hill. They hear it, too.',
    lampLeft: 'The hearth lit itself again! ...Good old Lykt.',
    table: 'He is going home to eat something. Let him. He will be back.',
    hiding: 'There, under the moss! We thought that nobody would ever find that one.',
    dent: 'Clang, and then you! Those two go rather well together. I never said that.',
    pale: 'They go so quiet when you touch them. Is that supposed to happen?',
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
    burst: 'He got it! It broke! Pick up the Shards.',
    amberDrop: 'He dropped it! Hold your light over the amber.',
    amberAway: 'That got north. And look what it turned into.',
    shardTaken: 'He is running off with a Shard!',
    shardAway: 'A Shard got north. Three make one for them, too.',
    folkWaits: 'The ground is frozen. They cannot open it. You can.',
    astray: 'Our friends have forgotten where they are!',
    woken: 'Oh! You woke a hedgehog. Good morning.',
    logger: 'A log crew. They only want the wood. Catch them on the way home!',
    shardAmber: 'Three Shards make one amber!',
    folkSpot: 'There, the red glow! That is what they are looking for.',
    folkLost: 'The diggers took it. Go after him!',
    rot: 'Rot on the trunk! Come home and burn it off!',
    motes: 'She is pouring our amber into the cups! Catch it!',
    kin: 'She has called them to the table. And you know what you owe them.',
    thrower: 'He stays out there and throws. You will have to go to him.',
    snuffer: 'Little ones! They are after the hearths!',
    hearthLit: 'It caught! Look, the snow draws back.',
    hearthLow: 'That hearth is burning low. Give it some light!',
    hearthOut: 'A hearth went out! The ice is creeping from there to the tree!',
    cold: 'The cold is creeping closer. Our friends get slow in it.',
    iceTree: 'Ice, all the way in to the trunk! The tree is freezing! Light that hearth!',
    pile: 'Dry wood! It caught again by itself.',
    heavy: 'He has picked up another one on the way! Two Logs, if you catch him now!',
    villager: 'He has a sled and no axe. He is only cold.',
    villagerWarm: 'He is going home. Listen, he is humming.',
    villagerWood: 'He put our Log on the fire. It will burn longer now.',
    shields: 'Shields of ice, all the way round him! Melt them!',
    fallen: 'They lie still in the snow. Warm them, before he calls!',
    raise: 'He raised them again! They never get to rest.',
    snuffAll: 'He has put out every light! He freezes over in the dark. Light the hearths!',
    owlScreech: 'That was me. I am not THAT old.',
    giftNight: 'It stopped snowing. Did you feel that?',
    giftFriends: 'He got up. He should not have been able to get up.',
    giftSpells: 'It came back. All by itself.',
    fog: 'Fog. I never liked the fog.',
  } as Record<string, string>,
  /** After a Boss is beaten: what you do then is not a blow. `who` and what is said, step by step. */
  mercy: {
    ironJarl: { beaten: ['', 'He is down! ...Wait. He is still in there. Shine on him!'], start: ['ironJarl0', 'Cold. It is so cold in here.'], step1: ['ironJarl0', 'Somebody has to... the little one coughs... somebody has to...'], step2: ['ironJarl0', 'Is it morning?'], done: ['jarl_free', '...Good morning, Uggla.'] },
    hild: { beaten: ['', 'She has put down the ladle. Go on, little light. Go to her.'], start: ['hild0', 'Is that you, dear? I cannot see the path any more. Would you walk me home?'], wait: ['hild0', 'Not so fast, dear.'], step1: ['hild0', 'There is somebody up in that tree who is holding her breath.'], step2: ['hild0', 'I delivered every one of them, you know. And then I sat up, and waited for them to come home.'], done: ['hild0', 'Here we are. Mind the step.'] },
    vide: { beaten: ['', 'He has stopped. Look behind him, little light. His men.'], start: ['vide0', 'Attention. ...Attention? Where is everybody?'], step1: ['vide0', 'One.'], step2: ['vide0', 'Two.'], step3: ['vide0', 'Three.'], step4: ['vide0', 'Four. ...And the boy? Has anybody seen the boy?'], done: ['vide0', 'Five. ...That is all of them. That is all of them.'] },
  } as Record<string, Record<string, [string, string]>>,
  bossArrives: { ironJarl: 'Sunset. The Iron Jarl himself!', hild: 'Sunset. ...Do not let her see me.', vide: '"Close ranks!" That voice. It is the Captain.' } as Record<string, string>,
  bossCalls: { ironJarl: 'He blows his horn! More are coming.', hild: 'She sang that for all the children. Now, while she stands still!', vide: 'He is calling out the watch!' } as Record<string, string>,
  bossStagger: { ironJarl: 'He staggers! Not beaten yet.', hild: 'She has to hold on to the table. Not yet.', vide: 'He stumbles. There is somebody in there, under all that frost.' } as Record<string, string>,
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
  /** You spend other summers to make one of them last. She has heard it before: so did Glim, every night. */
  onceMore: ['Only once more? ...I have heard somebody say that before.', 'And once more after that. Yes. That is how it went, that time, too.'],
  /** The fox: what opens his den is that you have driven off the foremen. */
  fox: 'There is a fox by the edge of the trees. The foremen felled the fir he lived under, and you sent them home. He wonders if there is room here.',
  paler: {
    1: 'You used it. Of course you did, it works. It is only... you are a little paler this morning. It is probably the weather.',
    4: 'You are cold to sit next to, do you know that? You did not use to be.',
    10: 'I knew someone who shone like that, once. Pale, and very beautiful. Please be careful.',
  } as Record<number, string>,
  arrive: {
    autumn: [
      'Smell that? Wet leaves. Autumn already, and the tree is turning gold.',
      'The men from the camp are back. They kept those splinters of the stone in their pockets, for luck. And look what has come out of them: frost, all over. They do not hear me when I shout. They only dig for amber.',
      'And there was a light in the hill last night. I am sure it was nothing. Come, Glim— come, little light. Here they are!',
    ],
  } as Record<string, string[]>,
};
