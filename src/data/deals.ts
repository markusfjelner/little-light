// Deals: what a Faction's Voice offers you, and what it costs. See docs/STORY.md.
// A Deal is offered on the Tree screen, only when your pile can pay for it, and you can always say no.

export type FactionId = 'ironworks' | 'winter' | 'barrow';
export type DealWho = 'forge' | 'jarl' | 'wakeful';

export interface DealDef {
  id: string;
  faction: FactionId;
  who: DealWho;
  price: number;
  currency?: 'amber'; // paid from the Amber store (default: Logs)
  gives: string; // what you get, in a few words
  lines: string[]; // the offer, in her (or his) words
  yes: string; // Uggla, after you accept
  no: string; // Uggla, after you say no
}

export const DEALS: DealDef[] = [
  {
    id: 'band', faction: 'ironworks', who: 'forge', price: 8, gives: 'An Iron Band round the trunk: axes bite less.',
    lines: [
      'Psst. Up here, little light. No, I am not one of his. Well. Not exactly.',
      'The Jarl wants your tree on the ground. I want its wood every year, and a felled tree gives wood once.',
      'Eight Logs, and I put an iron band round that trunk. His axes will bounce. You will want it standing as much as I do.',
    ],
    yes: 'Iron on our tree... It does help. But she did not come for the tree\'s sake, little light. Remember that.',
    no: 'Good. I do not trust anyone who smells of a forge. She will be back, though. That kind always is.',
  },
  {
    id: 'tap', faction: 'ironworks', who: 'forge', price: 12, gives: 'The Tap: Logs every Round, for you and for her.',
    lines: [
      'You are a better woodcutter than his men, you know that? You just do it without the axe.',
      'Here is a cleverer thing. A little iron tap in the trunk. It gives wood every Round, no chopping. Some for you, some for me.',
      'Twelve Logs for the Tap. Bring me more later and I will make it give more.',
    ],
    yes: 'It drips. Can you feel it? The tree feels it. A little less of it, every Round.',
    no: 'No taps in our tree. Hoo. Some things should not be on tap.',
  },
  {
    id: 'risen', faction: 'barrow', who: 'wakeful', price: 2, currency: 'amber', gives: 'The Risen: enemies you drive off may rise and fight for the tree.',
    lines: [
      'Little light. Warm little light. We are the Wakeful. We only want the summer to go on.',
      'You have amber by your roots. Old summers. Give us two pieces.',
      'And whatever you drive off may rise again, for you. The dead are good at standing guard.',
    ],
    yes: 'Your leaves... they have gone pale, little light. The dead do not give anything for free.',
    no: 'Good. Amber is the tree\'s own summers. It is not theirs to drink.',
  },
];
export const dealById = (id: string) => DEALS.find((d) => d.id === id)!;

/** Chapter I ends on a choice, when the Iron Jarl is beaten. */
export type GroveEnding = 'drive' | 'forge' | 'jarl';
export const GROVE_ENDING = {
  intro: [
    'The Jarl is down, and his men are watching. Look, little light: two of them want a word with you.',
  ],
  jarl: '"Let me keep my camp, and the cold will never touch this tree. My word, and the word of the one who pays me."',
  forge: '"Send him packing and give the camp to me. I take wood, not trees. And I put iron where it helps you."',
  options: [
    { id: 'drive' as const, label: 'Drive them all out', sub: 'The camp is gone. The Ironworks will not forget.' },
    { id: 'forge' as const, label: 'Give the camp to the Forge-master', sub: 'Iron Spikes for the tree. The Ironworks stay, on her terms.' },
    { id: 'jarl' as const, label: 'Spare the Jarl', sub: 'A gift from the one who pays him.' },
  ],
  after: {
    drive: 'Every last one of them! Hear how quiet the grove is? They will not trade with us now. But they will not forget us either.',
    forge: 'The Jarl walks off alone, and she has the camp. Iron spikes in our bark... I do not love it. She keeps her word, I think. For now.',
    jarl: 'No... little light, do you know who pays him? I have heard that promise before. A hundred years ago, from someone I loved. Look: he has left you a gift. Blue amber, cold as a grave.',
  } as Record<GroveEnding, string>,
};

/** Standing, as a word. Numbers are kept per Faction; the word is what the game shows. */
export function standingWord(n: number) { return n < 0 ? 'enemy' : n === 0 ? 'neutral' : n < 3 ? 'friend' : 'bound'; }

/** Chapter II ends on a choice, when the Barrow Queen is beaten. */
export type AutumnEnding = 'turn' | 'wakeful' | 'winter';
export const AUTUMN_ENDING = {
  intro: [
    'She is down. She is so tired, little light. Listen: the Wakeful are whispering to her, and so is the cold.',
  ],
  queen: '"He promised me rest. One long winter, and no more waking. Why should I not take it?"',
  wakeful: '"Give her to us. Feed us the amber, and it will be summer down here for ever. Nobody will have to rest."',
  options: [
    { id: 'turn' as const, label: 'Show her the turning Year', sub: 'A rest every winter, a waking every spring. The hardest way.' },
    { id: 'wakeful' as const, label: 'Give her to the Wakeful', sub: 'Their dead fight for you. The leaves stay pale.' },
    { id: 'winter' as const, label: 'Let Winter keep her', sub: 'She sleeps. The cold grows stronger.' },
  ],
  after: {
    turn: 'She listened. She is going back into the earth, to sleep until spring, and wake again. Hoo... I have not seen her smile in a hundred years.',
    wakeful: 'The barrows are full of summer light now. Our dead friends are... very loyal. I wish I liked it more.',
    winter: 'She sleeps, and the frost creeps out of her barrow towards us. The Winter King has one more friend tonight.',
  } as Record<AutumnEnding, string>,
  next: [
    'The leaves are down. The first frost has come. And something is coming through the gate in the north.',
    'Rest now, little light. The next Chapter is not ready yet.',
  ],
};
