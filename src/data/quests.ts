import type { AmberKind, FolkId, LastingId, Road } from './types';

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
  lamps: number; // the Forge-master's lamp, answered
  amberLost: number; // Dig spots the frost diggers opened first
  amberDropped: number; // Amber frost diggers dropped when driven off
  amberAway: number; // Amber that got to the frost gate
  shards: number; // Shards you swept up
  shardsLost: number; // Shards enemies picked up
  shardsLeft: number; // Shards you still hold (three make one Amber)
  thawed: number; // enemies your light thawed
  folkMet: FolkId | null; // who came out of the barrows this Round
  folkAmber: FolkId | null; // whose last summer you dug up
  lasting: Partial<Record<LastingId, number>>; // lasting Spells used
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
  road?: Road; // only on this road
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
    chapter: 'grove', id: 'drive12', name: 'Show them', desc: 'Drive off 10 woodcutters in one round.', goal: 10, mode: 'round',
    track: (s) => s.kills.woodcutter ?? 0,
    reward: { text: 'Uggla shows you a secret of the grove', unlock: 'dig', rings: 10 },
    owlGive: 'Drive off ten woodcutters in one go, and I will show you a secret of this grove.',
    owlDone: 'Well done! Now, the secret: the tree has dropped sap for a thousand summers. It hardened in the sun into amber, and the moss hid it. When you see a spot glowing, rest your light on it.',
  },
  {
    chapter: 'grove', id: 'dig1', name: 'Under the moss', desc: 'Dig up a glowing spot.', goal: 1, mode: 'total',
    track: (s) => s.digs,
    reward: { text: '+20 rings', rings: 20 },
    owlGive: 'Find a glowing spot and keep your light on it until it opens.',
    owlDone: 'Amber is old sunlight, stored. Tap it in a fight, and that summer comes out all at once. Or keep it: I know a hedgehog who would move in for a single piece.',
  },
  {
    chapter: 'grove', id: 'logs2', name: 'Our own wood', desc: 'Save 2 Logs from the woodcutters.', goal: 2, mode: 'total',
    track: (s) => s.logsPicked,
    reward: { text: '+20 rings', rings: 20 },
    owlGive: 'They cut Logs out of the tree and carry them home. Scare one off before he gets there, and hold your light over what he drops.',
    owlDone: 'You saved some of our Logs. Keep them safe. I do not know what for yet. But it is our wood, and somebody will want it.',
  },
  {
    chapter: 'grove', id: 'lamp2', road: 'iron', name: 'Her lamp', desc: 'Hold your light at the Forge-master\'s lamp, twice.', goal: 2, mode: 'total',
    track: (s) => s.lamps,
    reward: { text: '+40 rings', rings: 40 },
    owlGive: 'When her lamp burns by the tents, go there and stay until she is done. The tree will have to manage without you for a moment. I do not like it either.',
    owlDone: 'That is two carts of axes the Jarl will not find in the morning. I must say, she is good at this.',
  },
  {
    chapter: 'grove', id: 'wood5', road: 'natural', name: 'Back to the roots', desc: 'Save 5 more Logs for the tree.', goal: 5, mode: 'total',
    track: (s) => s.logsPicked,
    reward: { text: '+40 rings', rings: 40 },
    owlGive: 'Bring the Logs back to the roots, little light. Every one of them. The tree has to do this on its own now.',
    owlDone: 'Do you see the bark closing? It is the same tree, and it is not the same. That is what growing is.',
  },
  {
    chapter: 'grove', id: 'stand80', name: 'Into the afternoon', desc: 'Keep the tree standing for 80 seconds.', goal: 80, mode: 'round',
    track: (s) => s.time,
    reward: { text: '+50 rings', rings: 50 },
    owlGive: 'See how the light turns golden in the afternoon? Hold until then.',
    owlDone: 'The sun is getting low. Somewhere out there, the Jarl is getting impatient.',
  },
  {
    chapter: 'grove', id: 'meetJarl', name: 'Face the Jarl', desc: 'Hold out until the Iron Jarl comes himself.', goal: 1, mode: 'total',
    track: (s) => (s.reachedBoss ? 1 : 0),
    reward: { text: '+60 rings', rings: 60 },
    owlGive: 'Hold until sunset, and the Iron Jarl will come himself.',
    owlDone: 'You have seen him now. When your light touches him his shield flashes, and he jumps away. But when his axe is stuck in the bark, he cannot move. That is your moment.',
  },
  {
    chapter: 'grove', id: 'jarl', name: 'The Iron Jarl', desc: 'Defeat the Iron Jarl.', goal: 1, mode: 'total',
    track: (s) => (s.bossKilled ? 1 : 0),
    reward: { text: 'The grove is safe' },
    owlGive: 'There is a man under all that frost. Knock him down hard enough, and we might get to meet him.',
    owlDone: '',
  },

  // ── Autumn ──
  {
    chapter: 'autumn', id: 'thaw25', name: 'Cold hands', desc: 'Thaw 25 frozen men in one round.', goal: 25, mode: 'round',
    track: (s) => s.thawed,
    reward: { text: '+50 rings', rings: 50 },
    owlGive: 'Our friends cannot bite through ice. Warm them with your light first, and then they will run like anybody else.',
    owlDone: 'They wake up when they thaw, did you see? They look so surprised. They do not remember coming here.',
  },
  {
    chapter: 'autumn', id: 'amberback', name: 'Whose summer?', desc: 'Get amber back from the frost diggers: a dropped piece, or 3 Shards.', goal: 3, mode: 'total',
    track: (s) => 3 * s.amberDropped + s.shards,
    reward: { text: '+50 rings', rings: 50 },
    owlGive: 'They are after the amber too. If one of them digs first, he runs with the big piece, and the Shards fly everywhere. Sweep them up before somebody else does.',
    owlDone: 'Somebody wants every summer there ever was, dug up and carried north. Who would want that? ...No. Never mind.',
  },
  {
    chapter: 'autumn', id: 'folk1', name: 'Someone in the dusk', desc: 'Dig up what one of the Barrow Folk is looking for.', goal: 1, mode: 'total',
    track: (s) => (s.folkAmber ? 1 : 0),
    reward: { text: '+60 rings', rings: 60 },
    owlGive: 'The ones from the barrows are not after the tree. Each of them is looking for one piece of amber. It glows red. Find it before the diggers do.',
    owlDone: 'Now you know what they want. What you do about it is up to you.',
  },
  {
    chapter: 'autumn', id: 'meetQueen', name: 'The one who sits up', desc: 'Hold out until the Barrow Queen comes.', goal: 1, mode: 'total',
    track: (s) => (s.reachedBoss ? 1 : 0),
    reward: { text: '+80 rings', rings: 80 },
    owlGive: 'There is one more, in the biggest barrow. She was their queen. I... have heard that she was their queen.',
    owlDone: 'She cannot rest while any of the others still walk. That is all she wants. When she sings, she stands still. And if there is rot on the trunk, come home and burn it off.',
  },
  {
    chapter: 'autumn', id: 'queen', name: 'The queen\'s rest', desc: 'Defeat the Barrow Queen.', goal: 1, mode: 'total',
    track: (s) => (s.bossKilled ? 1 : 0),
    reward: { text: 'The barrows go quiet' },
    owlGive: 'She has been awake for a hundred years. Be kind, if you can. But be quick.',
    owlDone: '',
  },
];

export const AMBER: Record<AmberKind, { name: string; color: string; text: string; discoverAt: number; glow: string }> = {
  gold: { name: 'Sunbeams', color: '#f2b632', text: 'Golden amber: a sunbeam falls every second on the biggest group of enemies, six in all.', discoverAt: 1, glow: 'fast' },
  rose: { name: 'Mending Light', color: '#f08aa0', text: 'Rose amber: for six seconds your light harms nobody. Hold it over the trunk, and it heals the tree.', discoverAt: 2, glow: 'heals' },
  green: { name: 'Root Trap', color: '#6dbb5a', text: 'Green amber: roots burst up around the tree and trap every enemy near it. Their friends must chop them free.', discoverAt: 4, glow: 'bark for a shield' },
  white: { name: 'Owl\'s Screech', color: '#e8eef2', text: 'White amber: a screech like you have never heard. Every enemy in the Grove runs away for a moment.', discoverAt: 7, glow: 'fearless' },
};
/** How often each known kind turns up when digging. The Owl's Screech is rare. */
export const AMBER_WEIGHT: Record<AmberKind, number> = { gold: 4, rose: 3, green: 3, white: 1 };
/** What unused amber is worth when a fight ends: it goes into the tree's amber store. */
export const AMBER_VALUE: Record<AmberKind, number> = { gold: 1, rose: 1, green: 1, white: 2 };
export const AMBER_MAX = 3;
