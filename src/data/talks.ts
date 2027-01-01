// The talks after each night in the fog, his hand, and the fire. What you can answer depends on who the Little Light has become:
// a wintry light finds that he is right, and nobody tells it otherwise. See docs/STORY.md, "How the Ending is decided".
import type { Line, Voice } from './winter';
import type { Answer, Temper } from '../meta/temper';

const tova = (text: string): Voice => ({ who: 'Tova', art: 'tova0', text });
const forge = (text: string): Voice => ({ who: 'Ylva', art: 'forgemaster', text });
const king = (text: string): Voice => ({ who: 'The Winter King', art: 'voice', text });
/** What a wintry light calls him, once it knows all of it. Everybody else goes on saying the Winter King. */
const glim = (text: string): Voice => ({ who: 'Glim', art: 'voice', text });
const told = (text: string, art = 'lightling'): Voice => ({ who: '', art, text });

export interface Reply { say: string; is: Answer; then: Line[] }
export interface Talk { by?: 'ylva'; lines: Line[]; ask: Voice; replies: Reply[] }
/** Whose summer it is that he talks about, and what you did with it; and the other things he knows about you. */
export interface Past { temper: Temper; kept?: string; rest?: string; burnt?: string; gifts: number; fed: boolean; stone: boolean; blamed: boolean }

/** The first evening: about what you did with what was not yours. Somebody who has fed the fire is found by Ylva instead. */
function first(o: Past): Talk {
  if (o.temper === 'wintry' && o.kept) return {
    lines: [king('Come and sit. You must be frozen. ...No. You are not, are you? You are used to it.')],
    ask: king(`You still have the last summer of ${o.kept}. You could not make yourself throw it away.`),
    replies: [{ say: 'It would have been gone for ever.', is: 'cold', then: [king('Yes. And now it is not. It is only being looked after.'), told('You have never thought of it like that. It sounds so simple, when he says it.')] }, { say: 'Somebody has to look after it.', is: 'cold', then: [king('Somebody has to. And they never thank you for it. They lock a gate.'), told('He sits with you until you stop shaking. He is the only one who has asked.')] }],
  };
  if (o.temper === 'burning' || (o.fed && o.temper !== 'wintry')) return {
    by: 'ylva',
    lines: [
      forge('You do not sleep either? Come. I want to show you something.'),
      told(`Under the snow on the hill lies a glass, as big as a ${o.fed ? 'cartwheel' : 'plate'}. She wipes it with her sleeve. One ember behind it, and the whole Grove is as bright as noon.`, 'lens'),
      forge('My mother died at Midwinter, at three in the afternoon, and it was as black as a sack outside. I lit every lamp we had. We could not even bury her until the ground let us.'),
    ],
    ask: forge('One fire, if it was big enough. And then no more winters, for anybody. Would that be so bad?'),
    replies: [{ say: 'It would be warm.', is: 'fire', then: [forge('It would be so warm. ...Do not tell Torkel. He would only look at me.')] }, { say: 'When would it get dark?', is: 'warm', then: [forge('It would not. That is the whole... Hm.'), told('She pulls the snow back over the glass. But she has put a stick there, so that she can find it again.', 'lens')] }],
  };
  // He knows what became of his stone.
  const stone = king(o.stone ? 'You kept my stone. I have seen it shine, out there in the dark. I was glad.' : 'You buried my stone under the roots. I can still hear it, down there. It hums.');
  if (o.gifts > 0) return {
    lines: [stone],
    ask: king('And you took what I gave you, and you never asked what I wanted for it. They always ask.'),
    replies: [{ say: 'It helped. They were still there in the morning.', is: 'cold', then: [king('They were. I was so glad.'), ...(o.temper === 'wintry' ? [told('He was. You could hear it. How can that be a wicked thing?')] : [])] },
      o.temper === 'wintry' ? { say: 'You were the only one who offered.', is: 'cold', then: [king('I know what it is like to ask, and be told that this is how trees grow.')] } : { say: 'I was only tired.', is: 'warm', then: [king('So was I. That is how it starts.')] }],
  };
  // A light that is a little of everything gets the open question.
  if (o.rest && o.temper !== 'torn') return {
    lines: [stone, king('You are very bright tonight. It hurts a little, to look at you.')],
    ask: king(`${cap(o.rest)} had one summer left in the whole world. You gave it back, and then it was over. Did you not want to keep it?`),
    replies: [{ say: `${cap(o.rest)} went to sleep.`, is: 'warm', then: [king('...Really? They never do, with me.')] }, { say: 'Yes. I think about it every night.', is: 'cold', then: [king('So do I. You see? We are not so different.')] }],
  };
  return {
    lines: [stone], ask: king('What do you think about, when you are up there all by yourself?'),
    replies: [{ say: 'Who is coming tomorrow.', is: 'warm', then: [king('I used to do that.')] }, { say: 'Who is not there any more.', is: 'cold', then: [king('Yes. It gets rather crowded, does it not?')] }],
  };
}
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

/** The second evening: about Uggla, and what he has done to her without knowing it. Tova asks what somebody has to ask. */
function second(o: Past): Talk {
  // He has sat beside her and counted. This is why he says stop. See docs/STORY.md, "Why the tree gets up again".
  const count = [
    king('I gave her a hundred years, one night at a time. I know every one of them. And there are fewer than there ought to be.'),
    king(`${o.blamed ? 'I told you that it was the fire. It was never the fire. ' : ''}It is the rings. Every time that tree gets up, it lets one of those years through, and it goes straight to her.`),
    told('You think of the feathers.', 'feather'),
    tova('Is that why it is so cold? You told my uncle that the frost would spare us.'),
    king('Every year has its winter with it. A hundred of them have been waiting behind the gate. I did not know that they would come, too.'),
    king('I sent them to cut it down, all summer and all autumn. I thought that I was stopping the Year. I was chasing it. At her. And at you, child.'),
  ];
  if (o.temper === 'wintry') return {
    lines: [...count, told('He is crying. It freezes before it gets to the ground.', 'voice')],
    ask: king('Everybody says that it has to be this way. Have you noticed that it is never them?'),
    replies: [{ say: 'I do not want her to go.', is: 'cold', then: [king('No. Of course not. There is nothing the matter with you, little one. It is the rest of them who have got used to it.')] }, { say: 'Why does nobody do anything?', is: 'cold', then: [king('Somebody did. He was no bigger than you are.'), told('He is not a monster. He is just the only one who tried.')] }],
  };
  if (o.temper === 'burning') return {
    lines: count, ask: king(o.burnt ? `You put the last summer of ${o.burnt} on a fire. I have never done anything like that. I only keep things.` : 'Your friend on the hill wants to burn her way out of it. You rather like that, do you not?'),
    replies: [{ say: o.burnt ? 'People were freezing.' : 'It works.', is: 'fire', then: [king(o.burnt ? 'They are always freezing. There is always one more thing that you have to burn.' : 'It does. And in the morning there is nothing left that you could lose.')] },
      { say: o.burnt ? 'I wish that I had not.' : 'I only want everyone to be warm.', is: o.burnt ? 'cold' : 'warm', then: [king(o.burnt ? 'You can stop, you know. That is all I have ever tried to say.' : 'She said that, too. She was so small, the first time she said it.')] }],
  };
  return {
    lines: count, ask: king('Does that not frighten you?'),
    replies: [{ say: 'Yes. So I sit with her.', is: 'warm', then: [king('And when there is nobody there to sit with?'), tova('Then you can sit with me.')] }, { say: 'I do not want her to go.', is: 'cold', then: [king('Then we want the same thing, you and I.')] }],
  };
}

/** You know all of it. First he makes you wonder about Uggla; then he says what he wants; and then his hand. */
function last(o: Past): Talk {
  const start = [
    king('She asked me to come out and look at the snow. ...What has she asked of you?'),
    told('"Every ring is strength," she said. "Spend them." You never asked her where they came from.', 'feather'),
    king('She knew. She has counted every feather. She thought that it would only hurt you.'),
    king('But that tree listens to its own light. If you lay it down, it stays down. The Year stops, and she opens her eyes.'),
  ];
  if (o.temper === 'wintry') return {
    lines: [...start, told('She is so small in that scarf. Nobody would have to lose anybody. Why has no one else ever seen it?'),
      tova('If the Year stops, will Uggla be here? Every day?'), glim('Every day.'), tova('And I will not have to cough any more?'), glim('Never again.'), tova('...Oh.')],
    ask: glim('I am not its light. I was the light of another tree, and I am so tired. It has to be you.'),
    replies: [{ say: 'What do I have to do?', is: 'cold', then: [glim('Nothing at all. Only take my hand.')] }, { say: 'I am so tired of losing them.', is: 'cold', then: [glim('I know. You have carried it for long enough. Come.')] }],
  };
  return {
    lines: [...start, tova('...If the Year stops, will I still be eight?'), king('For ever.'), tova('But I was going to be nine.')],
    ask: king('I am not its light. I was the light of another tree. It has to be you.'),
    replies: o.temper === 'burning' ? [{ say: 'I could burn you to nothing.', is: 'fire', then: [king('You could. Look at your hands, little one. That is what I am trying to save you from.'), king('Come.')] }, { say: 'Would she really wake up?', is: 'cold', then: [king('Before breakfast. Take my hand.')] }]
      : [{ say: 'She asked you to let go.', is: 'warm', then: [king('...Yes. Every night.'), king('Come here anyway. Only for a moment.')] }, { say: 'Would she really wake up?', is: 'cold', then: [king('Before breakfast. Take my hand.')] }],
  };
}
export const talkFor = (n: 1 | 2 | 3, o: Past): Talk => (n === 1 ? first(o) : n === 2 ? second(o) : last(o));

/** While he holds out his hand: said one after the other. Nobody tells a wintry light to turn round. */
export const HAND: Record<Temper, Line[]> = {
  wintry: [told('He holds out his hand. You are not moving. It is your light that wants to go.'), glim('There. You do not have to do anything.'), glim('She will be so hungry, when she wakes up.'), glim('It is not far now.')],
  torn: [told('He holds out his hand. And your light begins to move, all by itself.'), king('You see? It wants to come.'), tova('...Little light?')],
  burning: [told('He holds out his hand. It looks cool. And your light begins to move, all by itself.'), king('Come and be still for a while.'), tova('Where are you going?')],
  steady: [told('He holds out his hand. And your light begins to move, all by itself.'), tova('Where are you going? Uggla is over here!'), king('Only for a moment.')],
};
/** He calls you with the voices of those whose summers you kept. */
export const CALLS: Record<string, string> = {
  halvar: 'Do not go back there. She is still learning to walk. You can still see her.',
  signe: 'I can hear her when you are near. Do not take her away from me.',
  lykt: 'The lamps are all lit, over here. It is the other way that is dark.',
  hild: 'Everybody is at the table, dear. We are only waiting for you.',
};
/** And those you laid to rest stand along the way back, with a lamp each. */
export const LAMPS: Record<string, string> = {
  halvar: 'This way, little light. Mind the ice.', signe: 'It is not far. I will sing, so that you can hear where we are.', lykt: 'No child walks home in the dark. I promised.', hild: 'Home, dear. Everybody goes home.',
};
export const turnedRound = (t: Temper): Line[] => (t === 'wintry' ? [glim('...Oh.'), glim('You were so nearly here. I really thought that you, of all of them, understood.')] : [king('I see.')]);
export const tookIt = (t: Temper): Line[] => [told('His hand is cold for a moment. Then you do not feel it any more.', 'voice'), ...(t === 'wintry' ? [told('You wait for it to feel wrong. It does not.')] : [])];

/** The fire: how you hear it, by how much of it is in you already. */
export const FIRE = {
  burning: { lit: ['forgemaster', 'The big glass is lit! Let it come, little light! We can end this, here and now!'], then: ['lightling', 'How warm it is. How bright. It would all be over in a moment.'], out: ['forgemaster', 'You threw it in the snow? ...All of it? ...Good. I think. Yes. Good.'] },
  half: { lit: ['forgemaster', 'NOW! The big glass is lit! It is coming down through you!'], then: ['tova0', 'The tree is getting hot!'], out: ['tova0', 'It went FSSSH! Did you hear it?'] },
  small: { lit: ['forgemaster', 'I have lit a glass for you! ...No, wait, that is too much! Not by the tree!'], then: ['tova0', 'Out in the snow with it! Quick!'], out: ['tova0', 'It went FSSSH! Did you hear it?'] },
} as Record<'burning' | 'half' | 'small', { lit: [string, string]; then: [string, string]; out: [string, string] }>;
export const fireSize = (h: number) => (h >= 0.55 ? 'burning' : h >= 0.28 ? 'half' : 'small');
