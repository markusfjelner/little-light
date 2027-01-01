// Midwinter: what is said, what is remembered, and how it ends. See docs/STORY.md, chapter IV.
// A line without a name is told by nobody. A plain string is Uggla.
import type { EndingId } from './types';
import type { Line, Voice } from './winter';

const tova = (text: string): Voice => ({ who: 'Tova', art: 'tova0', text });
const forge = (text: string): Voice => ({ who: 'Ylva', art: 'forgemaster', text });
const jarl = (text: string): Voice => ({ who: 'Torkel', art: 'jarl_free', text });
const vide = (text: string): Voice => ({ who: 'The Captain', art: 'vide0', text });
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
      king('He had moved it.'),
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
    ],
    [
      told('Snow up to the window sills. Down in the village somebody is rocking a baby. It ought to have learned to walk by now.'),
      then('Let go now, Glim.'),
      light('Then you die.'),
      then('Yes. That is how it works.'),
      light('No.'),
      told('She asked him every night.', 'glim'),
      king('And every night I said no.'),
    ],
    [
      told('The owl is standing in the doorway, with her best feathers on.'),
      then('Glim? Come out and look at the snow with me. We have never done that.'),
      told('He comes at once. He is so happy that he does not ask why. They walk a long way north, past the last of the trees.', 'glim'),
      then('Look there. Straight ahead. No, do not turn round.'),
      told('Behind him, a gate closes. The old smith was good at locks.', 'frostgate'),
      told('She walks home alone. Under the dead tree she finds one acorn. She plants it, and says that she is sorry. She has said it every evening since. You always thought that she was talking to you.', 'owl0'),
    ],
  ] as Line[][],
  /** What is said after some of them. He talks about "him" until the fourth one: that is when you know who he is. */
  afterMemory: {
    1: [king('They were happy. People leave that out, when they tell it.')],
    2: [tova('Is she dreaming? Her feet are moving.'), told('One claw has got hold of the scarf.', 'owl_sleep')],
    3: [forge('My great-great-grandmother used to say that her boy was a baby for a hundred years. We thought that he had been a lot of work.')],
  } as Record<number, Line[]>,

  still: { title: 'The night stands still', sub: 'The tree was about to fall. And everything stopped.' },
  /** Why he stops them: said after the first nights, in order. */
  stops: (fed: boolean): Line[][] => [
    [tova('They were all over it! And then they just... stood there.'), king('No. Not once more.'), king('They do not listen. They are only snow. I told them to fell that tree, the night I made them. I had not counted, then. And snow can only remember one thing.')],
    [tova('He did it again. I do not think that he wants it to fall.'), king('Clever child. I can stop a night when it is nearly over. I have never been able to stop one from beginning.'), ...(fed ? [] : [told('She coughs. It is a while before she can hold the lamp straight again.', 'tova0')])],
  ],
  /** You have looked for long enough. */
  rest: [
    king('Sit down. You have been out there every night, and you are worn thin. I will tell you some of it myself. I know how it goes.'),
  ] as Line[],
  /** After a Round in the fog without a memory. */
  nothing: [
    tova('I held the lamp up as high as I could. Did you see it?'),
    king('They are easy to walk past. She did it for years.'),
    tova('Down again. Up again. Somebody has to say it.'),
  ] as Line[],

  stand: (o: { fed: boolean; iron: boolean }): Line[] => [
    king('Then I will have to be its light myself. I lived in the one that stood here before it. The branches creak in the same places.'),
    told('Far away in the north, the frost gate opens. From the inside.', 'frostgate'),
    king('That lock rusted through long ago. I only wanted her to be the one who opened it.'),
    ...(o.fed ? [
      forge('The snow took my fire. It did not take my glass. It is up on the hill, and I have one ember. If it goes badly down here, I am lighting it. It will end this. I do not know what else it will end.'),
    ] : [
      forge(`${o.iron ? 'Has anybody tried hitting him with a hammer? No? Good.' : 'You said no to me twice, and both times you were a pain in the neck. Move over. I am standing here tonight.'} And I have one glass left, up on the hill, if it goes badly.`),
    ]),
    jarl('I cut at this tree all summer because of him. Tonight I stand on the other side of it.'),
    vide('The watch is at its post. All of it.'),
    tova('I am staying too. Somebody has to hold the lamp.'),
  ],
  /** You took his hand. She is awake, and that is what he can do: one night. It gives you a reason to fell the tree. */
  turned: [
    king('Thank you.'),
    told('It gets quiet, and then somebody yawns.', 'owl_sleep'),
    'Hoo! ...Oh, I have slept so well. Is there breakfast? Whose scarf is this?',
    tova('UGGLA!'),
    told('Everybody hugs everybody, and somebody hugs the goat. For a moment, everything is good.', 'tova0'),
    king('She is awake for tonight. I cannot do it twice. If that tree gets up once more, it goes straight to her. So it must not get up, little one.'),
    'You are so pale, little light. What are you doing over there, with all those snowmen? ...What did you promise him?',
  ] as Line[],
  /** The next time, on that road: morning almost came. */
  almost: [
    [king('Morning almost came. I held on to it. Never mind. Once more.'), 'You could come and sit up here with me instead. It is only a thought.'],
    [king('It is stubborn. She raised it herself.'), 'You could not find your way round the trunk, when you were new. Look at you now. ...Look at you.'],
    [jarl('Somebody held a light on me, until I woke up. I do not know how to do that for you.'), 'Leave them be, Torkel. They can hear us. That is enough.'],
  ] as Line[][],
  fell: [
    tova('Down again. Up again! I said it right, did I not?'),
    forge('He is tired, too. I know what that looks like.'),
    tova('Uggla turned over in her sleep. I think she heard us.'),
    king('And up again. That was one more of her years. Do you not see what it does to her?'),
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
    stands2: ['voice', 'Axes never kept it down, and nor did I. But it listens to you. Stay where you are.'],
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
    beaten: ['tova0', 'Look. He is so small.'], midsummer: ['forgemaster', 'It has caught! The whole tree! ...Little light?'],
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
    [0.55, 'I told you to put your finger on the light. Do you remember? The very first day. You were so quick.'],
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
  goodbye: (o: { n: number; rest: number; burnt: number; gifts: number; iron: boolean }) => ({
    before: [
      '...Hoo? Oh. Both of you.',
      'Glim. You have snow on you.',
      glim('You asked me out to look at it.'),
      'I did. It was the worst thing I have ever done, and I would do it again, and I have been sorry every single evening.',
      glim('I only wanted one more night.'),
      'I got thirty-six thousand of them. They were good ones. But not one of them ever turned into a morning.',
      `You fell down ${o.n} times, little light. And ${o.n} times you got up, with a new ring. ${o.n < 100 ? `That is ${o.n} of the years I owed.` : 'I only owed a hundred years. I do not know where you got the others.'} I saw every one of them come in, and I would not have missed it.`,
      // One thing about you: what weighs the most.
      o.gifts ? 'You were getting so cold, there for a while. And here you are. Look at you shine.'
        : o.burnt ? 'You kept them all warm, and it cost more than wood. I saw it. I was only resting my eyes.'
        : o.rest > 2 ? 'You let them go to bed, up in the hill. I never said so, but I saw what it cost you.'
        : 'You held on to things that were not yours. I knew somebody else who did. It can be put right, in the morning.',
      o.iron ? 'And you put iron on my tree. I have never told you, but I like the sound it makes in the wind.' : 'And you carried our own wood home, Log by Log. I never thanked you for that. The tree did, but you do not hear so well.',
    ] as Line[],
    /** The only time that you get to say something to her. Whatever you say, nobody decides anything by it. */
    ask: { who: 'Uggla', art: 'owl5', text: 'You never say anything to me, do you know that? All this time. I have just gone on talking. Was there something?' } as Voice,
    replies: [
      { say: 'Thank you for waiting for me.', then: ['Oh. ...Well. It was no trouble.', 'I would have waited another hundred. ...No, I would not. But nearly.'] },
      { say: 'You should have told me.', then: ['Yes. I should. I thought that it would only hurt you.', 'I thought so about him, too. I asked him out to look at the snow, because I did not dare to say it. That makes twice. I am a very slow owl.'] },
      { say: 'I do not want you to go.', then: ['No. I should hope not.', glim('Nor do I.'), 'I know. That is two of you. Most people do not even get one.'] },
    ] as { say: string; then: Line[] }[],
    after: [
      'I have had a hundred summers too many. This last one was the best. Do not tell the others.',
      'And now you have to go, the two of you. Not far. Only away from me.',
      glim('What happens then?'),
      'Morning, I should think.',
      'That is what I wanted you to tell him, little light, if he ever asked. I never got to the end of it.',
      'Whenever you are ready. There is no hurry. I am very comfortable.',
    ] as Line[],
  }),
  free: 1, // from this line of `after` on, moving your light away is letting go
  waiting: ['Is that Button, down there? Good night, Button.', 'I can hear the ice on the river. It is moving.', 'You are so warm. The both of you.', 'Take your time.', '...'],
  let: 'There.',
};

export interface EndingDef { title: string; sub: string; short: string }
export const ENDINGS: Record<EndingId, EndingDef> = {
  spring: { title: 'Spring', sub: 'You let go.', short: 'You let go, and the Year turned.' },
  summer: { title: 'The Long Summer', sub: 'You burned everything to win.', short: 'You burned everything to win.' },
  winter: { title: 'The Long Winter', sub: 'You saved her.', short: 'You saved her, at any cost.' },
};

/** What your choices were, for the last pages. `honest`: you told her that she should have told you. */
export interface Epilogue { fed: boolean; iron: boolean; rest: number; kept: number; burnt: number; gifts: number; cuts: number; stone: boolean; honest: boolean }
export function endingLines(id: EndingId, o: Epilogue): Line[] {
  if (id === 'spring') return [
    told('The sun comes up. It is a little slow about it. It has been a long night.', 'sunrise'),
    rime('There you are.'),
    'I was talking.',
    rime('You always are.'),
    told('They walk away together across the snow. One of them leaves no tracks. After a while, neither does the other.', 'mother0'),
    told('Glim goes up with the morning, the way dew does. He turns round once. He looks glad.', 'glim'),
    o.fed ? told('One evening in March, somebody lets the great fire go out. It is Ylva. She sits there until the last ember is grey. The old man drives her home on his red sled, and she sleeps for two days.', 'forgemaster')
      : told('Down in the village, the windows light up again, one by one. Not all of them. Outside one of the dark ones stands a red sled. Ylva puts flowers in it. Then she moves over, so that there is room for you, too.', 'house1'),
    told('In April, Tova turns nine. She does not cough any more. She has given each of the hedgehogs a name of its own, and every one of them is Button.', 'tova0'),
    jarl('Good morning, Uggla. ...No. I forgot. Good morning, tree.'),
    o.iron ? told('The tree has grown round its iron bands. It will always be a little crooked. It says something in the wind that no other tree does.', 'trunk')
      : told('Torkel and Ylva have begun to talk to each other again. It is mostly about hinges.', 'forgemaster'),
    o.burnt ? told('Up in the hill there are people who no longer know what they have lost. You go and sit with them in the evenings, and shine a little.', 'mound_open')
      : o.kept ? told('What you kept, you give back. It was never yours. Door after door closes in the hill, very quietly.', 'mound_rest')
      : told('Grass has grown over four of the doors in the hill. The fifth is only a small hollow now, lined with feathers. The hedgehogs use it when it rains.', 'mound_rest'),
    o.stone ? told('The blue stone does not shine any more. Tova gets eleven skips out of it, down by the river.', 'tova0')
      : told('Something has come up where you buried the blue stone. Snowdrops. They are a little too blue.', 'sunrise'),
    ...(o.cuts ? [told('There is a mark on the trunk where you once cut a branch yourself. Nobody else knows about it. The tree has grown round it.', 'trunk')] : []),
    ...(o.gifts ? [told('It takes you a whole summer to get properly warm again.', 'glim')] : []),
    told('And at night the watch calls out the hours, down by the river. "Twelve o\'clock, and all is well." And then the Captain goes and counts them.', 'vide0'),
    told('One evening in May, something falls out of a nest. It sits there on the moss, and is very surprised.', 'owlet'),
    { who: 'Somebody small', art: 'owlet', text: 'Hoo?' },
    { who: 'You', art: 'lightling', text: 'Hoo! Wake up, little one. Wake up!' },
    ...(o.honest ? [told('And this time you tell it everything, from the very beginning.', 'owlet')] : []),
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
    told('Torkel takes off his hat, and opens his mouth. Then he puts it on again. It is not morning.', 'jarl_free'),
    forge(o.fed ? '"Why ever let it go out." I said that. Did you hear me say that?' : 'I only wanted to help. ...That is what he always said, is it not?'),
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
    told('Torkel got what he was promised. The frost has spared them, all of them, for ever. He stands by the stump with his hat in his hand, and waits for it to be morning.', 'jarl_free'),
    told('You say good evening to Uggla every evening. She sits with her back to you, and looks at the place where the sun used to come up.', 'owl_back'),
    told('She never says anything to you again.', 'owl_back'),
  ];
}

/** After Spring there is a small owl in the tree. */
export const OWLET = ['Hoo?', 'Hoo hoo!', 'Hoo.', 'Hoo hoo hoo?'];
