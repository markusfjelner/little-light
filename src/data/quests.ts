import type { AmberKind } from './types';

/** What a battle reports back. */
export interface RoundStats {
  time: number;
  kills: Record<string, number>; // driven off, by enemy
  killsBy: Record<string, number>; // driven off, by who: light, sunburn, hedgehog, bee, thorns, amber
  treeDamage: Record<string, number>; // damage to the tree, by enemy
  damageBy: Record<string, number>; // damage dealt, by who
  treeHealed: number;
  digs: number;
  logsPicked: number; // Logs the Light picked up after scaring off a Carrier
  logsAway: number; // Logs the Carriers got home to the Ironworks camp
  amberDropped: number; // Amber Barrow-walkers dropped when driven off
  amberAway: number; // Amber Barrow-walkers got home
  risenUp: number; // enemies who rose again
  amberUsed: number;
  amberFound: AmberKind[];
  amberCast: Partial<Record<AmberKind, number>>; // how many of each kind you released
  amberHit: Partial<Record<AmberKind, number>>; // enemies each kind caught (beamed, trapped, scared, chilled)
  digsSeen: number; // glowing spots that appeared
  lightNearTree: number; // seconds the light spent close to the tree
  rings: number;
  reachedBoss: boolean;
  bossKilled: boolean;
}

/** Uggla hands out one task at a time, in this order. */
export interface QuestDef {
  id: string;
  chapter: string;
  name: string;
  desc: string;
  goal: number;
  mode: 'round' | 'total'; // best in one round, or added up over rounds
  track: (s: RoundStats) => number;
  reward: { text: string; rings?: number; unlock?: 'dig' };
  owlGive: string;
  owlDone: string;
}

export const QUESTS: QuestDef[] = [
  {
    chapter: 'grove', id: 'drive12', name: 'Show them', desc: 'Drive off 12 woodcutters in one round.', goal: 12, mode: 'round',
    track: (s) => s.kills.woodcutter ?? 0,
    reward: { text: 'Uggla shows you a secret of the grove', unlock: 'dig', rings: 10 },
    owlGive: 'Drive off a dozen woodcutters in one go, and I will show you a secret of this grove.',
    owlDone: 'Well done! Now, the secret: the tree has dropped sap for a thousand summers. It hardened in the sun into amber, and the moss hid it. When you see a spot glowing, rest your light on it.',
  },
  {
    chapter: 'grove', id: 'dig1', name: 'Under the moss', desc: 'Dig up a glowing spot.', goal: 1, mode: 'total',
    track: (s) => s.digs,
    reward: { text: '+20 rings', rings: 20 },
    owlGive: 'Find a glowing spot and keep your light on it until it opens.',
    owlDone: 'Sun-amber is old sunlight, stored. Tap it during a fight and the sunlight comes out all at once. Keep it for when you need it most.',
  },
  {
    chapter: 'grove', id: 'stand45', name: 'Hold on', desc: 'Keep the tree standing for 45 seconds.', goal: 45, mode: 'round',
    track: (s) => s.time,
    reward: { text: '+30 rings', rings: 30 },
    owlGive: 'Forty-five heartbeats of the tree. Show me you can hold that long.',
    owlDone: 'Forty-five! The roots feel it. They are holding on too.',
  },
  {
    chapter: 'grove', id: 'amber3', name: 'Stored sunlight', desc: 'Release 3 pieces of sun-amber.', goal: 3, mode: 'total',
    track: (s) => s.amberUsed,
    reward: { text: '+40 rings', rings: 40 },
    owlGive: 'Amber is no good in your pocket. Release three pieces of it.',
    owlDone: 'Did you see them run? Every piece of amber holds a different summer. Keep digging: not all of it is golden.',
  },
  {
    chapter: 'grove', id: 'stand90', name: 'Into the afternoon', desc: 'Keep the tree standing for 90 seconds.', goal: 90, mode: 'round',
    track: (s) => s.time,
    reward: { text: '+60 rings', rings: 60 },
    owlGive: 'See how the light turns golden in the afternoon? Hold until then.',
    owlDone: 'The sun is getting low. Somewhere out there, the Jarl is getting impatient.',
  },
  {
    chapter: 'grove', id: 'meetJarl', name: 'Face the Jarl', desc: 'Hold out until the Iron Jarl comes himself.', goal: 1, mode: 'total',
    track: (s) => (s.reachedBoss ? 1 : 0),
    reward: { text: '+60 rings', rings: 60 },
    owlGive: 'Hold long enough, until sunset, and the Iron Jarl will come himself.',
    owlDone: 'You have seen him now. When your light touches him his shield flashes, and he jumps away. But when his axe is stuck in the bark, he cannot move. That is your moment.',
  },
  {
    chapter: 'grove', id: 'jarl', name: 'The Iron Jarl', desc: 'Defeat the Iron Jarl.', goal: 1, mode: 'total',
    track: (s) => (s.bossKilled ? 1 : 0),
    reward: { text: 'The grove is safe' },
    owlGive: 'Defeat the Jarl, and the grove is safe. For now.',
    owlDone: '',
  },

  // ── Autumn ──
  {
    chapter: 'autumn', id: 'walkers', name: 'Grave robbers', desc: 'Make Barrow-walkers drop 5 pieces of amber.', goal: 5, mode: 'total',
    track: (s) => s.amberDropped,
    reward: { text: '+40 rings', rings: 40 },
    owlGive: 'Those slow ones dig where the amber is, and carry it off. Make them drop it.',
    owlDone: 'Five pieces back! The barrows will have to wait for their summer.',
  },
  {
    chapter: 'autumn', id: 'lights', name: 'Not that way', desc: 'Drive off 20 Barrow lights.', goal: 20, mode: 'total',
    track: (s) => s.kills.barrowLight ?? 0,
    reward: { text: '+50 rings', rings: 50 },
    owlGive: 'Barrow lights lead friends astray. The hedgehogs follow anything that shines. Shine brighter.',
    owlDone: 'The hedgehogs are a little embarrassed. They say the lights were very pretty.',
  },
  {
    chapter: 'autumn', id: 'stand70a', name: 'Into the dusk', desc: 'Keep the tree standing for 70 seconds.', goal: 70, mode: 'round',
    track: (s) => s.time,
    reward: { text: '+60 rings', rings: 60 },
    owlGive: 'At dusk the fog comes. Keep the tree standing until then.',
    owlDone: 'Hear the singing, under the fog? Someone old is awake down there.',
  },
  {
    chapter: 'autumn', id: 'meetQueen', name: 'The Barrow Queen', desc: 'Hold out until the Barrow Queen comes.', goal: 1, mode: 'total',
    track: (s) => (s.reachedBoss ? 1 : 0),
    reward: { text: '+80 rings', rings: 80 },
    owlGive: 'At sunset she comes up out of the biggest barrow. The Barrow Queen. I knew her, once.',
    owlDone: 'Did you hear her lullaby? While she sings, she cannot move. And keep your fights away from her: what falls near her, rises.',
  },
  {
    chapter: 'autumn', id: 'queen', name: 'The Queen\'s rest', desc: 'Defeat the Barrow Queen.', goal: 1, mode: 'total',
    track: (s) => (s.bossKilled ? 1 : 0),
    reward: { text: 'The barrows go quiet' },
    owlGive: 'Beat her, and she will have to listen to you.',
    owlDone: '',
  },
];

export const AMBER: Record<AmberKind, { name: string; color: string; text: string; discoverAt: number; chapter?: string }> = {
  gold: { name: 'Sunbeams', color: '#f2b632', text: 'Golden amber: a sunbeam falls every second on the biggest group of enemies, six in all.', discoverAt: 1 },
  green: { name: 'Root Trap', color: '#6dbb5a', text: 'Green amber: roots burst up around the tree and trap every enemy near it. Their friends must chop them free.', discoverAt: 3 },
  white: { name: 'Owl\'s Screech', color: '#e8eef2', text: 'White amber: Uggla\'s screech. Every enemy on the map runs away for a moment.', discoverAt: 6 },
  blue: { name: 'Frostbite', color: '#7fc8ff', text: 'Blue amber, cold as a grave: everything near your light is slowed and hurts more.', discoverAt: 1, chapter: 'gift' }, // only as the Winter King's gift
};
/** How often each known kind turns up when digging. The Owl's Screech is rare. */
export const AMBER_WEIGHT: Record<AmberKind, number> = { gold: 4, green: 3, white: 1, blue: 3 };
/** What unused amber is worth when a fight ends: it goes into the tree's amber store. */
export const AMBER_VALUE: Record<AmberKind, number> = { gold: 1, green: 1, white: 2, blue: 1 };
export const AMBER_MAX = 3;
