// Midwinter: what is said, what is remembered, and how it ends. See docs/STORY.md, chapter IV.
// A line without a name is told by nobody. A plain string is Uggla.
import type { EndingId } from './types';
import type { Line, Voice } from './winter';

const tova = (text: string): Voice => ({ who: 'Tova', art: 'tova0', text });
const forge = (text: string): Voice => ({ who: 'The Forge-master', art: 'forgemaster', text });
const jarl = (text: string): Voice => ({ who: 'The Iron Jarl', art: 'jarl_free', text });
const vide = (text: string): Voice => ({ who: 'Captain Vide', art: 'vide0', text });
const king = (text: string): Voice => ({ who: 'The Winter King', art: 'voice', text });
const glim = (text: string): Voice => ({ who: 'Glim', art: 'glim', text });
const rime = (text: string): Voice => ({ who: 'An old woman', art: 'mother0', text });
const told = (text: string, art = 'memory'): Voice => ({ who: '', art, text });
/** Her bubble, while she sleeps. */
const bubble = (text: string): Voice => ({ who: 'Uggla', art: 'owl_sleep', text });
/** Uggla as she was, a hundred years ago. */
const then = (text: string): Voice => ({ who: 'An owl, long ago', art: 'owl0', text });
const light = (text: string): Voice => ({ who: 'A light, long ago', art: 'glim', text });

export const NIGHT = {
  arrive: [
    told('Fog. And where the camp was, there is only a heap of snow with a chimney in it. It all came down in one night, without a sound.', 'camp_snow'),
    forge('Everybody got out. The fires did not. I have one ember left, in Tova\'s lamp.'),
    told('Uggla is still asleep on her branch, in a yellow scarf.', 'owl_sleep'),
    bubble('...'),
    bubble('Good evening.'),
    told('That was not her voice.', 'owl_sleep'),
    king('Forgive me. I know that it is hers. Nobody was using it.'),
    king('She has dropped things, out there in the fog. Old evenings. She never could throw anything away. Go and look. I want you to know what she was like.'),
    tova('Who built all the snowmen? ...Why are they looking at us?'),
  ] as Line[],

  /** One for each memory, in order: told after the Round in which you found it. */
  memories: [
    [
      told('A branch in an old, old tree. An owl and a light are playing a game with acorns.'),
      then('You moved that one.'),
      light('I did not.'),
      then('Glim. I am an owl. I can see in the dark.'),
      told('The light laughs until the whole tree flickers.', 'glim'),
      king('I had moved it.'),
    ],
    [
      told('Autumn. The owl has fallen off her branch. She says that she meant to.'),
      then('They have been good wings. ...How many leaves are left up there?'),
      light('Lots! Hundreds!'),
      then('And how many, really?'),
      told('The light goes out for a moment, so that she cannot count them.', 'glim'),
    ],
    [
      told('Night. The owl lies very still. And the light in the tree takes hold of the dark, and will not let the morning in.'),
      light('One more night. That is all. Only one more.'),
      told('In the morning that does not come, she sits up and eats a whole breakfast. Neither of them says anything about the window.', 'owl0'),
      king('She was so hungry. You should have seen her.'),
      tova('Who are you talking to? You have gone all pale.'),
    ],
    [
      told('Snow up to the window sills. Down in the village somebody is rocking a baby. It ought to have learned to walk by now.'),
      then('Let go now, Glim.'),
      light('Then you die.'),
      then('Yes. That is how it works.'),
      light('No.'),
      told('She asked him every night. He gave her the same answer every night.', 'glim'),
    ],
    [
      told('The owl is standing in the doorway, with her best feathers on.'),
      then('Glim? Come out and look at the snow with me. We have never done that.'),
      told('He comes at once. He is so happy that he does not ask why. They walk a long way north, past the last of the trees.', 'glim'),
      then('Look there. Straight ahead. No, do not turn round.'),
      told('Behind him, a gate closes. Old Halvar was good at locks.', 'frostgate'),
      told('She walks home alone. Under the dead tree she finds one acorn. She plants it, and says that she is sorry. She has said it every evening since. You always thought that she was talking to you.', 'owl0'),
    ],
  ] as Line[][],
  /** What he says after some of them. */
  afterMemory: {
    1: [king('We were happy. People leave that out, when they tell it.')],
    2: [tova('Is she dreaming? Her feet are moving.'), told('One claw has got hold of the scarf.', 'owl_sleep')],
    4: [forge('My great-great-grandmother used to say that her boy was a baby for a hundred years. We thought that he had been a lot of work.')],
  } as Record<number, Line[]>,

  still: { title: 'The night stands still', sub: 'The tree was about to fall. And everything stopped.' },
  /** Why he stops them: said after the first nights, in order. */
  stops: [
    [tova('They were all over it! And then they just... stood there.'), king('Not like that. Not by them. They are only snow.')],
    [king('Every night they get so close. And every night I find that I cannot watch.')],
    [tova('He did it again. I do not think that he wants it to fall.'), king('Clever child.')],
  ] as Line[][],
  /** You have looked for long enough. */
  rest: [
    king('Sit down. You have been out there every night, and you are worn thin. I will tell you the rest of it. It is mine as well, after all.'),
  ] as Line[],
  /** After a Round in the fog without a memory. */
  nothing: [
    tova('I held the lamp up as high as I could. Did you see it?'),
    king('They are easy to walk past. She did it for years.'),
    tova('Down again. Up again. Somebody has to say it.'),
  ] as Line[],

  offer: [
    king('So now you know. She never told you, because she thought that it would hurt.'),
    king('I was angry with her for fifty years. After that I was only cold.'),
    king('I held on to the night, and that was my mistake. It is the tree that turns the Year. As long as it stands, it takes them, one after the other. It is going to take her.'),
    king('End the tree, and the Year stops. She opens her eyes, and nobody ever has to close theirs again.'),
    king('I cannot do it. I have tried, you have seen me try. It has to be its own light.'),
    tova('Are you talking to him again? ...If the Year stops, will I still be eight?'),
    king('For ever.'),
    tova('But I was going to be nine.'),
  ] as Line[],
  choice: {
    kicker: 'You choose once. There is no way back tonight.', title: 'One more night', says: 'She would wake up. You would never have to say goodbye.',
    stand: { label: 'Stand by the tree', sub: 'The Year goes on. Uggla will not be with you much longer.', who: 'Tova', voice: 'I was going to be nine.' },
    turned: { label: 'End the tree', sub: 'The Year stops, tonight and for good. Uggla lives. You lead the snow against the tree yourself.', who: 'The Winter King', voice: 'Nobody will ever be lost again.' },
  },
  stand: (o: { fed: boolean; iron: boolean }): Line[] => [
    king('I see.'),
    king('Then I am coming in to fetch her myself. I lived in the one that it grew from. The branches creak in the same places.'),
    told('For the first time in a hundred years, the frost gate opens from the inside.', 'frostgate'),
    ...(o.fed ? [
      forge('The snow took my fire. It did not take my glass. The biggest one I ever ground is up on the hill, and I have one ember. Say the word, once, and it will be midsummer in the middle of the night.'),
      forge('It will end this. I do not know what else it will end.'),
    ] : [
      forge(o.iron ? 'Has anybody tried hitting him with a hammer? No? Good.' : 'You said no to me twice, and both times you were a pain in the neck. Move over. I am standing here tonight.'),
      vide('The watch is at its post, all of it. He kept us a hundred years. We should like a word with him.'),
    ]),
    tova('I am staying too. Somebody has to hold the lamp.'),
  ],
  turned: [
    king('Thank you.'),
    told('It gets quiet, and then somebody yawns.', 'owl_sleep'),
    'Hoo! ...Oh, I have slept so well. Is there breakfast? Whose scarf is this?',
    tova('UGGLA!'),
    told('Everybody hugs everybody, and somebody hugs the goat. For a moment, everything is good.', 'tova0'),
    'And you, little light? You are so pale. What are you doing over there, with all those snowmen?',
    'Little light. What did you promise him?',
  ] as Line[],
  /** The next time, on that road: morning almost came. */
  almost: [
    [king('Morning almost came. Never mind. We have all the night there is.'), 'You could come and sit up here with me instead. It is only a thought.'],
    [king('It is stubborn. She raised it herself.'), 'You could not find your way round the trunk, when you were new. Look at you now. ...Look at you.'],
    [king('Again.'), 'Again, then.'],
  ] as Line[][],
  fell: [
    tova('Down again. Up again! I said it right, did I not?'),
    forge('He is tired, too. I know what that looks like.'),
    tova('Uggla turned over in her sleep. I think she heard us.'),
    king('You could stop. We could go home, all three of us.'),
  ] as Line[],

  /** Said during a Round: who says it, and what. */
  first: {
    snowman: ['tova0', 'He is only made of snow! Shine on him!'],
    wisp: ['voice', 'Small lights that nobody lit. They only want company.'],
    giant: ['tova0', 'That one is TOO big. That is not fair.'],
    topsy: ['tova0', 'That one is upside down. ...Why is it smiling?'],
    gather: ['voice', 'It is calling the sun. You know that one. Put your light on it, before it is ready.'],
    countered: ['', 'That was mine! I taught you that one!'],
    stands1: ['', 'Up! Up, all of you! Once more round the tree!'],
    stands2: ['', 'Hoo! We are not done! Who said that we were done?'],
    memory: ['voice', 'Something glimmers in the fog. Follow the gold on your rim.'],
    memoryUp: ['voice', 'That one is hers. Keep it safe.'],
    still: ['tova0', 'He stopped everything! Get out of the circle next time!'],
    kingLight: ['forgemaster', 'He is a light, the same as you! Put yours on top of his!'],
    showHim: ['tova0', 'There, in the snow! One of her evenings! Show it to him!'],
    owlScreech: ['', 'HOO! Get away from it! All of you!'],
  } as Record<string, [string, string]>,
  king: {
    spawn: ['voice', 'I am only here to take her home.'], call: ['voice', 'Get up, little ones.'],
    phase1: ['forgemaster', 'The crown is off! There is a light under it!'], phase2: ['tova0', 'He is sitting on the tree! He will not let go!'],
    beaten: ['tova0', 'Look. He is so small.'], midsummer: ['forgemaster', 'NOW! Everybody down!'],
  } as Record<string, [string, string]>,
  /** On the road against the tree, Uggla helps it. By how much of the tree is left. */
  against: [
    [0.97, 'Hedgehogs, to the left! He always comes from the left!'],
    [0.8, 'Bees! Up! Do not mind who it is!'],
    [0.62, 'Hold on, old friend. You have done this so many times.'],
    [0.45, 'I am not angry with you, little light.'],
    [0.28, 'I am not angry. I would only like to go to bed.'],
    [0.16, 'That will do, everybody. Thank you. That will do.'],
  ] as [number, string][],
  last: [
    [0, 'There. Nobody is going to stop you now.'],
    [0.05, 'You can still move your light away. Only a little to the side. Then it stops, and nobody has to say anything about it.'],
    [0.3, 'Come over here instead. There is room on the branch.'],
    [0.55, 'I told you to put your finger on the light. Do you remember? The very first evening. You were so quick.'],
    [0.82, 'Oh, little light.'],
  ] as [number, string][],

  // ── Letting go ──
  broken: [
    told('The crown breaks. The ice falls off him, piece after piece, and then there is nothing left but a light. It is no bigger than you are.', 'glim'),
    told('He flies up into the tree, and sits down close beside her. He is shaking. He puts everything he has round her, so that she will not go.', 'glim'),
  ] as Line[],
  hold: 'Put your light beside his',
  away: 'Move your light away, when you are ready',
  notYet: 'Not yet. Sit with us a little.',
  /** Said while your light is there: it stays where you put it. She goes on by herself. `n` is how many times the tree has fallen. */
  goodbye: (o: { n: number; fed: boolean; rest: boolean; gifts: number; cuts: number; iron: boolean }): Line[] => [
    '...Hoo?',
    'Oh. Both of you.',
    'Glim. You have snow on you.',
    glim('You asked me out to look at it.'),
    'I did. It was the worst thing I have ever done, and I would do it again, and I have been sorry every single evening.',
    glim('I only wanted one more night.'),
    'I got thirty-six thousand of them. They were good ones. In the last one I met this little one, here.',
    `You fell down ${o.n} times, little light. And up again ${o.n} times. I told you that I had lost count. I had not.`,
    o.rest ? 'You let them go to bed, up in the hill. I never said so, but I saw what it cost you.' : o.gifts ? 'You were getting so cold, there for a while. And here you are. Look at you shine.' : o.iron ? 'You put iron on my tree. I have never told you, but I like the sound it makes in the wind.' : 'Nobody could ever talk you into anything. I cannot think where you get it from.',
    'I have had a hundred summers too many. This last one was the best. Do not tell the others.',
    'And now you have to go, the two of you. Not far. Only away from me.',
    glim('What happens then?'),
    'Morning, I should think.',
    'Whenever you are ready. There is no hurry. I am very comfortable.',
  ],
  letGoAt: 10, // from this line on, moving your light away is letting go
  waiting: ['Is that Button, down there? Good night, Button.', 'I can hear the ice on the river. It is moving.', 'You are so warm. The both of you.', 'Take your time.', '...'],
  let: 'There.',
};

export interface EndingDef { title: string; sub: string; short: string }
export const ENDINGS: Record<EndingId, EndingDef> = {
  spring: { title: 'Spring', sub: 'You let go.', short: 'You let go, and the Year turned.' },
  summer: { title: 'The Long Summer', sub: 'You burned everything to win.', short: 'You burned everything to win.' },
  winter: { title: 'The Long Winter', sub: 'You saved her.', short: 'You saved her, at any cost.' },
};

/** What your choices were, for the last pages. */
export interface Epilogue { fed: boolean; iron: boolean; rest: number; kept: number; burnt: number; gifts: number; cuts: number }
export function endingLines(id: EndingId, o: Epilogue): Line[] {
  if (id === 'spring') return [
    told('The sun comes up. It is a little slow about it. It has not done this properly for a hundred years.', 'sunrise'),
    rime('There you are.'),
    'I was talking.',
    rime('You always are.'),
    told('They walk away together across the snow. One of them leaves no tracks. After a while, neither does the other.', 'mother0'),
    told('Glim goes up with the morning, the way dew does. He turns round once. He looks glad.', 'glim'),
    told('In April, Tova turns nine. She does not cough any more. She has given each of the hedgehogs a name of its own, and every one of them is Button.', 'tova0'),
    o.fed ? told('One evening in March, somebody lets the great fire go out. It is the Forge-master. She sits there until the last ember is grey, and then she sleeps for two days.', 'forgemaster')
      : told('Down in the village, the windows light up again, one by one. Not all of them. The Forge-master knows which ones, and so do you.', 'house1'),
    jarl('Good morning, Uggla. ...No. I forgot. Good morning, tree.'),
    o.burnt ? told('Up in the hill there are people who no longer know what they have lost. You go and sit with them in the evenings, and shine a little.', 'mound_open')
      : o.kept ? told('What you kept, you give back. It was never yours. Door after door closes in the hill, very quietly.', 'mound_rest')
      : told('Grass has grown over four of the doors in the hill. The fifth is only a small hollow now, lined with feathers. The hedgehogs use it when it rains.', 'mound_rest'),
    ...(o.cuts ? [told('There is a mark on the trunk where you once cut a branch yourself. Nobody else knows about it. The tree has grown round it.', 'trunk')] : o.iron ? [told('The tree has grown round its iron bands. It will always be a little crooked. It says something in the wind that no other tree does.', 'trunk')] : []),
    ...(o.gifts ? [told('It takes you a whole summer to get properly warm again.', 'glim')] : []),
    told('And at night the watch calls out the hours, down by the river. "Twelve o\'clock, and all is well." And then the Captain goes and checks.', 'vide0'),
    told('One evening in May, something falls out of a nest. It sits there on the moss, and is very surprised.', 'owlet'),
    { who: 'Somebody small', art: 'owlet', text: 'Hoo?' },
    { who: 'You', art: 'lightling', text: 'Hoo! Wake up, little one. Wake up!' },
  ];
  if (id === 'summer') return [
    told('It is as bright as noon. There is no smoke. There is not even any sound.', 'lens'),
    king('Oh. ...It is warm.'),
    told('Then there is no Winter King any more.', 'lens'),
    forge('It worked. ...Did it work?'),
    tova('Where is the tree?'),
    told('Where it stood there is a ring of ash, as soft as flour. In the middle of it lies a yellow scarf, and it is not even singed.', 'lens'),
    told('Uggla never woke up. She was warm, at least. Everybody tells you so, one after the other.', 'lens'),
    told('That evening it does not get dark. The next evening it does not get dark either. The children love it, for about a week.', 'house0'),
    tova('I cannot sleep. Could somebody turn it down?'),
    told('No leaves fall. No buds come. Everything is finished.', 'lens'),
    forge('"Why ever let it go out." I said that. Did you hear me say that?'),
    told('She holds her hand up against the sun. It is always just past twelve.', 'forgemaster'),
  ];
  return [
    told('It does not make a sound. It is more as if a sound stops: one that has always been there, and that you never noticed.', 'voice'),
    told('The snow stays where it is, in the air. You can walk between the flakes.', 'voice'),
    king('There. Now nobody is lost.'),
    told('Uggla is sitting on the stump. There is nothing the matter with her. Her eyes are clear, and there is not a grey feather on her.', 'owl0'),
    told('You shine on her a little. She moves further along.', 'owl_back'),
    king('She will come round. We have all the time there is.'),
    told('Tova is eight. The next day she is eight. She has stopped asking what day it is.', 'tova0'),
    told('You say good evening to Uggla every evening. She sits with her back to you, and looks at the place where the sun used to come up.', 'owl_back'),
    told('She never says anything to you again.', 'owl_back'),
  ];
}

/** After Spring there is a small owl in the tree. */
export const OWLET = ['Hoo?', 'Hoo hoo!', 'Hoo.', 'Hoo hoo hoo?'];
