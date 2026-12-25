// The big choices of the story. See docs/STORY.md.
// A Pact opens one Branch and closes another; it is offered once and stands for the rest of the story.
import type { FolkId, LastingId, Road } from './types';

/** Late Summer: the Forge-master's rebellion. Around Round 4, once you have dug and saved a few Logs. */
export const PACT = {
  hello: [
    'Psst. Over here, little light. Not so bright, he will see us. I am the smith. I make his axes, more fool me.',
    'The Jarl was a good man in the spring. Then someone gave him a blue stone, and now there is frost in his beard. He does not want wood any more. He wants the tree gone.',
    'I am going to stop him. Some of the men are with me. Let me put iron on that trunk, and help me when my lamp is lit. Together we can do it.',
  ],
  worry: 'Iron, in a living tree? She means well, little light. But the smoke... the bees will not stay in smoke.',
  title: 'The Forge-master',
  yes: {
    label: 'Take her iron', road: 'iron' as Road,
    opens: 'Iron on the trunk, paid with Logs. Rebels who fight for you.',
    closes: 'The bees leave for good.',
    does: 'When her lamp is lit at the camp, hold your light there.',
  },
  no: {
    label: 'Stay as you are', road: 'natural' as Road,
    opens: 'The bees build a hive. Foxes, early. Old Wood: Logs go back to the roots.',
    closes: 'No iron, and no help from her.',
    does: 'Every Log you save heals the tree.',
  },
  after: {
    iron: [
      '"Good. You will hear hammers tonight. And watch for my lamp, by the tents: when it burns, my people need cover."',
      'There go the bees, out over the hill. I hope this is worth it, little light. I do hope so.',
    ],
    natural: [
      '"Then I do it alone. I would have liked it better with you."',
      'You heard her. She is brave, and I am afraid for her. But the tree is still a tree. Bring the Logs home to its roots: it remembers its own wood.',
    ],
  } as Record<'iron' | 'natural', string[]>,
};

/** On the natural road: a few Rounds later, the rebellion fails without you. */
export const REBELLION_FAILS = [
  'Did you hear it, in the night? Shouting, down at the camp. And then nothing.',
  'She tried. The Jarl took her great machine, and he has her locked in her own forge. He will bring that thing here, little light. It throws iron.',
];

/** The end of Late Summer: the Jarl is beaten, and the blue Amber lies in the grass. */
export const BLUE_AMBER = {
  intro: (road: Road) => [
    road === 'iron'
      ? 'He is down! Look at her rebels, they are crying. They have known him all their lives.'
      : 'He is down! And his men are only standing there, as if they had just woken up.',
    'Wait. Look at his neck. The stone has come off.',
  ],
  jarl: '"I can feel my hands... How long have I been cold? He said the frost would spare us. All I had to do was cut down one tree. Everyone I love, for one tree."',
  uggla: '"Blue amber. I have not seen that in... Bury it, little light. Please. Do not ask me how I know."',
  options: [
    { id: 'took', label: 'Take the blue amber', sub: 'Frostbite: a strong Spell, ready every Round. Your glow pales a little each time you use it.' },
    { id: 'buried', label: 'Bury it under the roots', sub: 'You get nothing. Uggla can breathe again.' },
  ],
  after: {
    took: 'It is only a stone, you say. Yes. That is what he said, too. The Jarl, I mean.',
    buried: 'Thank you. You do not know what you just did for me. I hope you never have to.',
  } as Record<'took' | 'buried', string>,
  leader: {
    iron: 'The Forge-master has the camp now. "Iron saved us," she says, again and again. She is right. It is how sure she sounds that worries me.',
    natural: 'The men have asked the Jarl to stay and lead them. He said no twice, and then he wept. The Forge-master walked out of her forge without a word, and took her most loyal people up the hill.',
  } as Record<'iron' | 'natural', string>,
  next: [
    'And feel the wind. It should be warm for weeks yet. Someone gave him that stone, little light, and that someone is not done.',
  ],
};

/** The Barrow Folk. Each looks for one piece of Amber: their own last summer. */
export interface FolkDef {
  id: FolkId;
  name: string;
  arrives: string; // Uggla, when they come out of the barrow
  spell: { name: string; text: string }; // what their last summer does if you keep it
  plea: string; // what they say when you hold their Amber
  rest: string[]; // you gave it back: what they remember of that night
  kept: string[]; // you kept it
  uggla: string; // what she says after you laid them to rest
}
export const FOLK: FolkDef[] = [
  {
    id: 'smith', name: 'The Old Smith',
    arrives: 'Someone is coming out of the barrow! That is... the old smith. Leave him, if you can. He is looking for something.',
    spell: { name: 'Hammerfall', text: 'The ground shakes under your light. Frost cracks, and everyone near is struck down.' },
    plea: '"That is mine. That is the summer my girl learned to walk. A hundred years I have been digging for it, and there it is, in your light."',
    rest: [
      '"Warm. Oh, that is warm. I was at my anvil when my heart stopped. Only it did not stop. That one beat went on, and on. Somebody held the night still."',
      '"Later I made a lock, for a gate in the north. The best I ever made. The owl asked me to. She would not say what it was for."',
    ],
    kept: ['He looks at the empty ground a long time. Then he goes back to digging.'],
    uggla: 'A lock? He was old, little light. Old people say all sorts of things. ...He is asleep now. That is what matters.',
  },
  {
    id: 'mourner', name: 'The Mourner',
    arrives: 'Do not look away from her! She only walks when nobody sees her. She has lost someone.',
    spell: { name: 'Stand Still', text: 'Every enemy stops where it stands, for five seconds.' },
    plea: '"Is that...? She had yellow ribbons that summer. I could not remember the colour. Please. I only want to remember the colour."',
    rest: [
      '"Yellow. They were yellow. I had the fever that night, and she sat with me. When morning came at last, I was still here. She grew old. I did not."',
      '"There was a light in the old tree, just like you. We begged it to let morning come. And it said: only one more night. It was crying."',
    ],
    kept: ['She stands there with her hands out. She does not seem to understand. Then she starts to look again.'],
    uggla: 'A light, like you? I... yes. There was one. Before. We will talk about it some other time, Gl— little light. Little light.',
  },
  {
    id: 'lamplighter', name: 'The Lamplighter',
    arrives: 'The old lamplighter! Mind the friends, they always did follow him home.',
    spell: { name: 'The Last Lamp', text: 'Everyone turns and walks towards your light, for six seconds.' },
    plea: '"There you are! My last summer. Every window open, and music in all of them. May I have it? It is so dark where I live."',
    rest: [
      '"Look at them all, dancing. It was dusk, that night, and I lit my lamps. But the dusk never ended. So I lit them again. And again."',
      '"One window I never had to light. High up in the old tree. The owl lay ill up there. Everyone said she would not live to see the snow."',
    ],
    kept: ['He bows, very politely, and turns down his lamp. The barrow is dark when he goes in.'],
    uggla: 'Well. I got better. Owls do. Is it not cold tonight? I think it is cold.',
  },
  {
    id: 'queen', name: 'The Barrow Queen',
    arrives: '',
    spell: { name: 'Lullaby', text: 'Every enemy near your light falls asleep.' },
    plea: '"I was their queen. I could not lie down while one of them still walked. I am so tired, little light. Is that my summer you have there?"',
    rest: [
      '"Ah. There. The whole village at one table, and nobody missing yet."',
      '"There were five of us dying that night, and I had five barrows dug. Count them, little light. Only four of us came."',
    ],
    kept: [
      '"No? Then I will sit up a little longer. I am used to it."',
      '"But count the barrows, while you sit there and shine. There were five of us dying that night. Only four of us came."',
    ],
    uggla: '',
  },
];
export const folkById = (id: FolkId) => FOLK.find((f) => f.id === id)!;

/** The end of Autumn: the fifth barrow. */
export const EMPTY_BARROW = {
  look: [
    'Five barrows. You go from one to the next. A hammer by the first door. Yellow ribbons. A lamp. A crown.',
    'The fifth is small, and high up, and it is empty. Somebody has lined it with feathers.',
  ],
  uggla: [
    'Five? She is very old. She miscounts. ...What are you looking at me like that for?',
    'It is late, little light. The leaves are down, and I am so tired these days. We will talk in the morning.',
  ],
  next: [
    'You wake before she does. The grass is white. It is much too early for snow.',
    'The next Chapter is not ready yet. Until then you can go back to any Chapter, or begin again and choose differently.',
  ],
};

/** Spells that are ready every Round. */
export const LASTING: Record<LastingId, { name: string; icon: string; text: string; again?: number }> = {
  frost: { name: 'Frostbite', icon: '❄', text: 'Everything near your light is slowed and hurts more.', again: 40 },
  smith: { name: 'Hammerfall', icon: '⚒', text: FOLK[0].spell.text },
  mourner: { name: 'Stand Still', icon: '✋', text: FOLK[1].spell.text },
  lamplighter: { name: 'The Last Lamp', icon: '☼', text: FOLK[2].spell.text },
  queen: { name: 'Lullaby', icon: '♪', text: FOLK[3].spell.text },
};
