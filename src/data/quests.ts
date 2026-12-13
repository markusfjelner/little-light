import type { DiscoveryId } from './types';

export interface RoundStats {
  time: number; // seconds the tree stood
  kills: Record<string, number>;
  killsBy: Record<string, number>;
  burned: number;
  digs: number;
  rings: number;
  reachedBoss: boolean;
  bossKilled: boolean;
}

/**
 * The owl hands out one quest at a time, in this order. A quest waits until its
 * `needs` are met (a skill learned, a quest done).
 */
export interface QuestDef {
  id: string;
  name: string;
  desc: string;
  goal: number;
  mode: 'round' | 'total'; // best in one round, or added up over rounds
  track: (s: RoundStats) => number;
  needs?: { skill?: string; quest?: string };
  reward: { text: string; income?: number; rings?: number; unlock?: 'offerings' | 'dig'; skill?: string };
  owlGive: string; // what the owl says when giving it
  owlDone: string; // what the owl says when it is done
}

export const QUESTS: QuestDef[] = [
  {
    id: 'drive12', name: 'Show the village', desc: 'Drive off 12 woodcutters in one round.', goal: 12, mode: 'round',
    track: (s) => s.kills.woodcutter ?? 0,
    reward: { text: 'The villagers start bringing offerings', unlock: 'offerings' },
    owlGive: 'The villagers are watching from their windows. Drive off a dozen woodcutters, and they will believe in the tree again.',
    owlDone: 'They saw it! Look at the roots: milk, bread, a little honey. The village brings offerings now. Spend them before each defence. They spoil by the next.',
  },
  {
    id: 'stand30', name: 'Half a minute', desc: 'Keep the tree standing for 30 seconds.', goal: 30, mode: 'round',
    track: (s) => s.time,
    reward: { text: 'Glowing spots appear in the moss', unlock: 'dig' },
    owlGive: 'Thirty heartbeats of the tree. Hold that long, and I will show you a secret of this grove.',
    owlDone: 'Well held. Now, a secret: things are buried in this moss. When a spot glows, rest your light on it, and it will dig.',
  },
  {
    id: 'dig1', name: 'Under the moss', desc: 'Dig up a glowing spot.', goal: 1, mode: 'total',
    track: (s) => s.digs, needs: { quest: 'stand30' },
    reward: { text: 'You found the old hedgehog burrow' },
    owlGive: 'Find a glowing spot and keep your light on it until it opens.',
    owlDone: 'An old burrow! The hedgehogs who lived here fled from the axes. Learn to call them back.',
  },
  {
    id: 'hounds20', name: 'Bad dogs', desc: 'Drive off 20 hunting hounds.', goal: 20, mode: 'total',
    track: (s) => s.kills.hound ?? 0, needs: { quest: 'dig1' },
    reward: { text: '+3 offerings every round', income: 3 },
    owlGive: 'The Jarl lets his hounds loose. Fast and many, but they bite badly into hedgehog spines.',
    owlDone: 'The hounds whimper home. The village is grateful: more offerings from now on.',
  },
  {
    id: 'burn40', name: 'Kindle', desc: 'Set 40 enemies burning.', goal: 40, mode: 'total',
    track: (s) => s.burned, needs: { skill: 'kindling', quest: 'dig1' },
    reward: { text: 'Wildfire, learned for free', skill: 'wildfire' },
    owlGive: 'Your light has learned to kindle. Let it spread.',
    owlDone: 'The fire jumps from one to the next now. Careful, little light.',
  },
  {
    id: 'stand60', name: 'A full minute', desc: 'Keep the tree standing for 60 seconds.', goal: 60, mode: 'round',
    track: (s) => s.time, needs: { quest: 'dig1' },
    reward: { text: '+4 offerings every round', income: 4 },
    owlGive: 'A whole minute. The Jarl will notice.',
    owlDone: 'A full minute! The village sings about the tree again.',
  },
  {
    id: 'meetJarl', name: 'Face the Jarl', desc: 'Hold out until the Iron Jarl comes himself.', goal: 1, mode: 'total',
    track: (s) => (s.reachedBoss ? 1 : 0), needs: { quest: 'stand60' },
    reward: { text: '+60 growth rings', rings: 60 },
    owlGive: 'Hold long enough and the Iron Jarl will come himself. He dodges light. But while he chops, he cannot.',
    owlDone: 'You have seen him now. Big, slow to think, quick on his feet. Next time, catch him while he chops.',
  },
  {
    id: 'jarl', name: 'The Iron Jarl', desc: 'Defeat the Iron Jarl.', goal: 1, mode: 'total',
    track: (s) => (s.bossKilled ? 1 : 0), needs: { quest: 'meetJarl' },
    reward: { text: 'The grove is safe' },
    owlGive: 'Defeat the Jarl, and the grove is safe. For now.',
    owlDone: '',
  },
];

export const DISCOVERIES: Record<DiscoveryId, { name: string; icon: string; text: string }> = {
  burrow: { name: 'The Old Burrow', icon: '🦔', text: 'Hedgehogs once lived under the tree. They can be called back.' },
  warmStone: { name: 'Warm Stone', icon: '◈', text: 'A stone still warm from an old hearth.' },
  woodcutterMap: { name: 'Woodcutter\'s Map', icon: '🗺', text: 'A road marked north, into a marsh drawn with snowflakes.' },
};
