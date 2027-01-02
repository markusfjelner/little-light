// The big choices of the story. See docs/STORY.md.
// A Pact opens one Branch and closes another; it is offered once and stands for the rest of the story.
import type { FolkId, LastingId, Road } from './types';

/** Late Summer: the Forge-master's rebellion. Around Round 4, once you have dug and saved a few Logs. */
export const PACT = {
  hello: [
    'Psst. Over here, little light. Not so bright, he will see us. I am the smith. I make his axes, more fool me. He is my brother.',
    'He was a good man in the spring. Then he found a blue stone, and now there is frost in his beard. He does not want wood any more. He wants the tree gone.',
    'I am going to stop him. Some of the men are with me. Let me put iron on that trunk, and help me when my lamp is lit. Together we can do it.',
  ],
  worry: 'Iron, in a living tree? She means well, little light. But the smoke... the bees will not stay in smoke.',
  title: 'The Forge-master',
  says: 'You only get to answer once.',
  yes: {
    label: 'Take her iron', road: 'iron' as Road,
    she: '"I will put a band round that trunk that no axe gets through. And my people will come when it matters."',
    uggla: 'The tree will hold. But bees do not like smoke.',
  },
  no: {
    label: 'Stay as you are', road: 'natural' as Road,
    she: '"Then I do it with the people I have."',
    uggla: 'The tree grows its own bark, if it gets its own wood back. And that bee has been asking about a hive.',
  },
  after: {
    iron: [
      '"Good. Ylva. That is my name. If he catches us, you may as well know it."',
      '"You will hear hammers tonight. And watch for my lamp, by the tents: when it burns, my people need cover."',
      'There go the bees, out over the hill.',
    ],
    natural: [
      '"Then I do it alone. I would have liked it better with you."',
      'That is Ylva. She is brave, and I am afraid for her. But the tree is still a tree. Bring the Logs home to its roots: it remembers its own wood.',
    ],
  } as Record<'iron' | 'natural', string[]>,
};

/** On the natural road: a few Rounds later, the rebellion fails without you. */
export const REBELLION_FAILS = [
  'Did you hear it, in the night? Shouting, down at the camp. And then nothing.',
  'Ylva tried. He took her great machine, and he has locked his own sister in her forge. He will bring that thing here, little light. It throws iron.',
];

/** The end of Late Summer: the Jarl is beaten, and the blue Amber lies in the grass. */
export const BLUE_AMBER = {
  intro: (road: Road) => [
    road === 'iron'
      ? 'He said good morning to me. Did you hear that? ...Good morning, Torkel. Look at Ylva. She is holding on to her brother as if he might blow away.'
      : 'He said good morning to me. Did you hear that? ...Good morning, Torkel. And his men are only standing there, as if they had just woken up.',
    'And there it is, in the grass. Do not touch it yet.',
  ],
  jarl: [
    '"It lay under my window, the last night of the winter. We had buried our mother that day. And it knew my name."',
    '"My sister\'s little girl coughs at night. It said that the frost would spare her, and everybody else, if I cut down one tree. I gave each of my men a splinter of it. For luck."',
  ],
  uggla: '"Blue amber. I have not seen that in... Bury it, little light. Please. Do not ask me how I know."',
  options: [
    { id: 'took', label: 'Take the blue amber', sub: 'Frostbite: a Spell that freezes everything near your light. Ready every Round. Your glow pales a little each time.' },
    { id: 'buried', label: 'Bury it under the roots', sub: 'You get nothing for it. Uggla can breathe again.' },
  ],
  after: {
    took: 'It is only a stone, you say. Yes. That is what Torkel said, too.',
    buried: 'Thank you. You do not know what you just did for me. I hope you never have to.',
  } as Record<'took' | 'buried', string>,
  /** Her thanks: not a power, only something that she knows. Who "somebody" was, you find out in Midwinter. */
  hiding: 'Come, I will show you something. Somebody and I used to hide Amber here, when I was young. ...Never mind who. I will point, and you can dig.',
  leader: {
    iron: 'Ylva has the camp now. "Iron saved us," she says, again and again. She is right. It is how sure she sounds that worries me.',
    natural: 'The men have asked Torkel to stay and lead them. He said no twice, and then he wept. Ylva let herself out of her forge. She did not say a word to her brother. She took her most loyal people, and walked up the hill.',
  } as Record<'iron' | 'natural', string>,
  next: [
    'And feel the wind. It should be warm for weeks yet. Somebody put that stone under his window, little light. And I do not think that somebody is done.',
  ],
};

/** The Sleepless. Four people from the village who should have died one night a hundred years ago, and cannot sleep.
 *  Each looks for one piece of Amber: their own last summer. Neither friend nor foe. */
export interface FolkDef {
  id: FolkId;
  name: string;
  who: string; // for the Book
  arrives: string; // Uggla, when they come out of the hill
  move: string; // the big move that hits everyone near, whoever they are (the Book)
  spell: { name: string; text: string }; // what their last summer does if you keep it
  plea: string; // what they say when you hold their Amber
  rest: string[]; // you gave it back: what they remember of that night
  kept: string[]; // you kept it: what they say about you is true about somebody else, too
  back: string; // Uggla, when they come to get it
  late: string[]; // you give it back after all, from the Book
  uggla: string; // what she says after you laid them to rest
  nervous?: string; // and if you did not, but they said too much
  learned: { rest: string; kept: string }; // the Book: what you know about that night. Those you keep from tell you something else
}
export const FOLK: FolkDef[] = [
  {
    id: 'halvar', name: 'Old Halvar', who: 'The smith. He is looking for the summer his girl learned to walk.',
    arrives: 'Someone is coming out of the hill! That is... Halvar. The old smith. Let him be. He is only looking for something.',
    move: 'He strikes the ground, and everyone near him is thrown back. Your friends too.',
    spell: { name: 'Hammerfall', text: 'The ground shakes. Frost cracks on everybody in the Grove, and whoever is near your light is struck down.' },
    plea: '"That is mine. That is the summer my girl learned to walk. She held on to my thumb, all the way down to the river."',
    rest: [
      '"She let go just there, by the river. Three steps. Ha! ...And then the nights stopped ending, and I never got to see the fourth."',
      '"I had a hundred years to make one lock. The best I ever made. For a gate in the north. The owl never told me what it was for."',
    ],
    kept: ['He looks at the empty ground a long time. Then he picks up his hammer.', '"I made a lock once, for one who would not let go of things. ...I will come and get it."'],
    back: 'It is Halvar. He has not come for a walk. Do not let him near the trunk!',
    late: ['"Hm. Well. It takes a while to come to your senses. I should know."', 'He lies down with his boots on. The hammer stays by the door.'],
    uggla: 'A lock? He was old, little light. Old people say all sorts of things. ...He is asleep now. That is what matters.',
    nervous: 'A lock? I never heard of any lock. ...Look how late it is.',
    learned: { rest: 'Halvar made a lock for a gate in the north. It took him a hundred years. An owl asked him to.', kept: 'Halvar made a lock once. It was meant for somebody who would not let go of things.' },
  },
  {
    id: 'signe', name: 'Signe', who: 'She sings so that she will not forget her daughter. She has lost the colour of the ribbons.',
    arrives: 'Hush. Do you hear that? It is Signe. She has lost someone. When she sings, you cannot help but listen.',
    move: 'When she sings, everyone near her stops and listens. Your friends too.',
    spell: { name: 'Stand Still', text: 'Every enemy stops where it stands, for seven seconds.' },
    plea: '"Is that...? My girl had ribbons that summer. I have sung about them every night, and I do not know the colour any more. Please. I only want to see the colour."',
    rest: [
      '"Yellow. They were yellow. I had the fever, and she sat with me and held my hand. When morning came at last I was still here. She grew old, my girl. I did not."',
      '"There was a light in the old tree, just like you. We begged it to let the morning come. And it said: only one more night. It was crying."',
    ],
    kept: ['She stands there with her hands out. She stops singing.', '"There was a light in the old tree, too. We begged it for the morning, and it cried, and it would not give it to us. ...I will come and get it."'],
    back: 'Signe is back. She is not singing for her daughter this time. Your light goes quiet when she sings!',
    late: ['"Yellow," she says. She says it several times, to be sure.', 'You hear her singing in the hill for a while. Then you do not.'],
    uggla: 'A light, like you? I... yes. There was one. Before. We will talk about it some other time, Gl— little light. Little light.',
    learned: { rest: 'There was a light in the old tree, before you. It held the morning back. It was crying.', kept: 'There was a light in the old tree, before you. It had something that belonged to everybody, and it would not give it back.' },
  },
  {
    id: 'lykt', name: 'Master Lykt', who: 'The lamplighter. He promised that no child would ever have to walk home in the dark.',
    arrives: 'Master Lykt, with his lamp! He thinks everyone is a lost child. Mind the friends, they always did follow him.',
    move: 'He lifts his lamp, and everyone near follows him home. Your friends too.',
    spell: { name: 'The Last Lamp', text: 'Everyone turns and walks towards your light, for eight seconds.' },
    plea: '"Good evening! Are you lost? No, no, I see, you are a light yourself. And that is my summer you have there. Every window open, and music in all of them. May I?"',
    rest: [
      '"Look at them, dancing! I had lit all my lamps, that night. And the dusk never ended. So I lit them again. And again. There are always children out, you see."',
      '"One window I never had to light. High up in the old tree. An owl lay ill up there. Everyone said she would not live to see the snow."',
    ],
    kept: ['He bows, very politely, and turns up his lamp.', '"Then I will come and get it. Do wrap up warm, it is late."', 'When he has gone, you look into it. Every window open. And high up in an old, old tree, an owl and a light, laughing so that the branches shake.'],
    back: 'Master Lykt again. He is still polite, but he is not asking any more. Keep the friends close!',
    late: ['"How kind. How very kind. Has everyone got home, then?"', 'You say yes. He turns down his lamp.'],
    uggla: 'Well. I got better. Owls do. Is it not cold tonight? I think it is cold.',
    learned: { rest: 'That night, an owl lay dying in the old tree. She did not die.', kept: 'An owl and a light lived in the old tree. They laughed a great deal.' },
  },
  {
    id: 'hild', name: 'Grandmother Hild', who: 'She delivered every child in the village, and made up all the beds in the hill. Nobody leaves the table until everyone is home.',
    arrives: '',
    move: 'She sings everyone near her to sleep, as she sang for all the children.',
    spell: { name: 'The Long Table', text: 'For thirteen seconds, what your light takes from the enemies it gives to the tree, and to every friend inside it.' },
    plea: '"Thank you, dear. Is that my summer you have there? You see, I cannot go to bed yet. There is one chair empty."',
    rest: [
      '"There. The whole village at one table, and nobody missing. Somebody has spilt the milk."',
      '"Five of us were dying that night, so I made up five beds. Count them, little light. Only four of us came."',
      'She looks up into the tree for a long time.',
      '"Tell her I left the door open."',
    ],
    kept: [
      '"No? Well. I have sat up this long. I can sit up a little longer."',
      '"But count the beds in the hill, while you sit there and shine. Five of us were dying that night. Only four of us came."',
    ],
    back: '',
    late: ['"There you are. I knew somebody had brought you up properly."', 'She blows out the candle. She leaves the door open.'],
    uggla: '',
    learned: { rest: 'Five people were dying that night. Five beds were made up. Only four of them came.', kept: 'Five people were dying that night. Five beds were made up. Only four of them came.' },
  },
];
export const folkById = (id: FolkId) => FOLK.find((f) => f.id === id)!;

/** The end of Autumn: the fifth bed. */
export const FIFTH_BED = {
  look: [
    'The door in the hill stands open. Five beds. A hammer by the first. Yellow ribbons on the second. A lamp. A candle.',
    'The fifth is small, and high up by the window. It has never been slept in. Somebody has lined it with feathers.',
  ],
  uggla: [
    'Five? She is very old. She miscounts. ...What are you looking at me like that for?',
    'It is late, little light. The leaves are down, and I am so tired these days. Funny. I should like a warm evening. We will talk in the morning.',
  ],
  next: [
    'You wake before she does. The grass is white. It is much too early for snow. And up on the hill, behind the village, somebody has lit a fire.',
  ],
};

/** Late in Autumn: the Forge-master looks in, whichever road you took. */
/** Autumn: she has seen what golden Amber does, and she cannot leave it alone. */
export const LENS_VISIT = {
  iron: '"Hold still. I want to look at one of those golden ones of yours. ...There. Ground thin enough, it bends the light. Look what happens to the grass!"',
  natural: '"I am not here to talk you into anything. I want to look at one of those golden ones of yours. ...There. Ground thin enough, it bends the light. Look what happens to the grass!"',
  uggla: 'It is on fire. That is what happens to the grass.',
  she: '"It is a very SMALL fire. Bring me Logs, and I will make you a better one. I can do the green ones, too."',
};
export const FORGE_VISIT = {
  iron: ['"The band is holding. Good. It gets cold early up at the camp, that is all. My girl does not take her coat off indoors."', '"That red one there, in your light. How long does a thing like that burn?"'],
  natural: ['"I said I would do it alone. I did not say I would not look in. It gets cold early this year. My girl does not take her coat off indoors."', '"That red one there, in your light. How long does a thing like that burn?"'],
  uggla: 'She was only asking. People ask things.',
};

/** Spells that are ready every Round. */
export const LASTING: Record<LastingId, { name: string; icon: string; text: string; again?: number }> = {
  frost: { name: 'Frostbite', icon: '❄', text: 'Everything near your light freezes solid for a moment. After that it is slow, and hurts more.', again: 40 },
  halvar: { name: 'Hammerfall', icon: '⚒', text: FOLK[0].spell.text },
  signe: { name: 'Stand Still', icon: '♪', text: FOLK[1].spell.text },
  lykt: { name: 'The Last Lamp', icon: '☼', text: FOLK[2].spell.text },
  hild: { name: 'The Long Table', icon: '♨', text: FOLK[3].spell.text },
};
