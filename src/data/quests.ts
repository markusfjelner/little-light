import type { AmberKind, Fire, FolkId, GiftId, LastingId, Road, Stance } from './types';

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
  shards: number; // Shards you picked up
  shardsLost: number; // Shards enemies carried off to the frost gate
  astray: number; // Friends led away or sung to sleep
  woken: number; // hedgehogs that woke when you dug
  helped: FolkId[]; // Sleepless at rest who came back to help
  shardsLeft: number; // Shards you still hold (three make one Amber)
  thawed: number; // enemies your light thawed
  kindled: number; // hearths you (or a villager's Log) lit again
  hearthsOut: number;
  warmed: number; // villagers you sent home warm
  woodGiven: number; // Logs villagers took to a hearth
  allLit: number; // seconds with every hearth burning
  freed: number; // men in the snow you warmed before the Captain could raise them
  raised: number;
  giftsUsed: Partial<Record<GiftId, number>>;
  memories: number; // Midwinter: memories you got hold of
  iced: number; // turned on the tree: Friends you froze
  countered: number; // and its Spells you froze before they were ready
  shown: number; // memories you showed the Winter King
  loops: number; // circles you closed with your trail
  heavy: number; // Carriers with two Logs you caught
  midsummer: boolean; // the fire went into the tree
  fireOut: boolean; // you carried it out into the snow
  folkMet: FolkId | null; // who came out of the hill this Round
  angryMet: FolkId | null; // who came to get back what you kept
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
  fire?: Fire; // only if you answered the Forge-master this way
  stance?: Stance; // only while you stand here in Midwinter
  skill?: string; // only once you have this skill
  reward: { text: string; rings?: number; unlock?: 'dig' | 'twins' };
  owlGive: string;
  owlDone: string;
}

export const QUESTS: QuestDef[] = [
  {
    chapter: 'grove', id: 'drive12', name: 'Show them', desc: 'Drive off 10 woodcutters in one round.', goal: 10, mode: 'round',
    track: (s) => s.kills.woodcutter ?? 0,
    reward: { text: 'Uggla shows you a secret of the grove', unlock: 'dig', rings: 10 },
    owlGive: 'Drive off ten woodcutters in one go, and I will show you a secret of this grove.',
    owlDone: 'Well done! Now, the secret: another tree stood here before this one, and it dropped sap for a thousand summers. It hardened into amber, and the moss hid it. When you see a spot glowing, rest your light on it.',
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
    owlDone: 'Our own wood. Keep it safe, little light.',
  },
  {
    chapter: 'grove', id: 'lamp2', road: 'iron', name: 'Her lamp', desc: 'Hold your light at Ylva\'s lamp, twice.', goal: 2, mode: 'total',
    track: (s) => s.lamps,
    reward: { text: '+40 rings', rings: 40 },
    owlGive: 'So we leave the tree alone in the dark, for a lamp. I am only saying it out loud.',
    owlDone: 'That is two carts of axes the Jarl will not find in the morning. I must say, she is good at this.',
  },
  {
    chapter: 'grove', id: 'wood5', road: 'natural', name: 'Back to the roots', desc: 'Save 5 more Logs for the tree.', goal: 5, mode: 'total',
    track: (s) => s.logsPicked,
    reward: { text: '+40 rings', rings: 40 },
    owlGive: '',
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
    owlDone: 'He looked straight at me, and he did not know me. That is not a man who wants wood.',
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
    chapter: 'autumn', id: 'thaw25', name: 'Cold hands', desc: 'Thaw 15 frozen men in one round.', goal: 15, mode: 'round',
    track: (s) => s.thawed,
    reward: { text: '+50 rings', rings: 50 },
    owlGive: 'Our friends cannot bite through ice. Warm them first, and then they will run like anybody else.',
    owlDone: 'They wake up when they thaw, did you see? They look so surprised. They do not remember coming here.',
  },
  {
    chapter: 'autumn', id: 'amberback', name: 'Whose summer?', desc: 'Get amber back from the frost diggers: a dropped piece, or 3 Shards.', goal: 3, mode: 'total',
    track: (s) => 3 * s.amberDropped + s.shards,
    reward: { text: '+50 rings', rings: 50 },
    owlGive: 'They dig fast, and they run north with it. If a piece breaks, pick up the Shards. Three of them make a whole one.',
    owlDone: 'Somebody wants every summer there ever was, dug up and carried north. Who would want that? ...No. Never mind.',
  },
  {
    chapter: 'autumn', id: 'folk1', name: 'Someone in the dusk', desc: 'Open the ground for one of the Sleepless.', goal: 1, mode: 'total',
    track: (s) => (s.folkAmber ? 1 : 0),
    reward: { text: '+60 rings', rings: 60 },
    owlGive: 'There are people in the hill who cannot sleep. They mean us no harm. They are looking for something, and the ground is too hard for them.',
    owlDone: '',
  },
  {
    chapter: 'autumn', id: 'pairs', skill: 'burrow', name: 'A full burrow', desc: 'Let your hedgehogs drive off 50 in all.', goal: 50, mode: 'total',
    track: (s) => s.killsBy.hedgehog ?? 0,
    reward: { text: 'Sometimes two hedgehogs come out of the burrow at once', unlock: 'twins', rings: 30 },
    owlGive: 'I heard small voices in the burrow last night. A good many small voices.',
    owlDone: 'They have been bringing their cousins. Do not tell them I noticed.',
  },
  {
    chapter: 'autumn', id: 'meetHild', name: 'The one who sits up', desc: 'Hold out until Grandmother Hild comes.', goal: 1, mode: 'total',
    track: (s) => (s.reachedBoss ? 1 : 0),
    reward: { text: '+80 rings', rings: 80 },
    owlGive: 'There is a light in the biggest door in the hill. She is sitting up. She always did sit up, until everyone was home.',
    owlDone: 'No, I was not hiding. I was looking for something at the back of the tree.',
  },
  {
    chapter: 'autumn', id: 'hild', name: 'Everyone is home', desc: 'Get Grandmother Hild to sit down.', goal: 1, mode: 'total',
    track: (s) => (s.bossKilled ? 1 : 0),
    reward: { text: 'The hill goes quiet' },
    owlGive: 'She delivered every child in that village. Be kind, if you can. But be quick.',
    owlDone: '',
  },
  // ── Early Winter ──
  {
    chapter: 'earlyWinter', id: 'kindle3', name: 'Keep them burning', desc: 'Light hearths that have gone out: 3 in all.', goal: 3, mode: 'total',
    track: (s) => s.kindled,
    reward: { text: '+120 rings', rings: 120 },
    owlGive: 'If a hearth goes out, ice creeps from it all the way to our tree, and then the tree freezes. Hold your light on it until it catches. Better still, never let it go out.',
    owlDone: 'Did you hear them? Somebody clapped. Nobody has clapped for a fire since I was young.',
  },
  {
    chapter: 'earlyWinter', id: 'warm4', name: 'Cold hands, again', desc: 'Send 4 villagers home warm: hold your light on them.', goal: 4, mode: 'total',
    track: (s) => s.warmed,
    reward: { text: '+120 rings', rings: 120 },
    owlGive: 'The ones with the sleds are not our enemies. They are only cold. Warm them, or let them have a Log for the hearth. I will not tell you which.',
    owlDone: 'The old man with the red sled took off his hat to you again. Nobody has done that since Torkel.',
  },
  {
    chapter: 'earlyWinter', id: 'throwers', name: 'Ice from far away', desc: 'Drive off 12 frost throwers.', goal: 12, mode: 'total',
    track: (s) => s.kills.thrower ?? 0,
    reward: { text: '+150 rings', rings: 150 },
    owlGive: 'The ones who throw stay out where the hedgehogs do not go. You will have to go to them.',
    owlDone: 'Good. One of those went right past my ear.',
  },
  {
    chapter: 'earlyWinter', id: 'all20', name: 'Every window', desc: 'Keep every hearth burning at once, for 40 seconds in one round.', goal: 40, mode: 'round',
    track: (s) => Math.floor(s.allLit),
    reward: { text: '+200 rings', rings: 200 },
    owlGive: 'When all of them burn, the snow draws back. I should like to see that for a while.',
    owlDone: 'There. For a moment it looked like the old days. Every window lit.',
  },
  {
    chapter: 'earlyWinter', id: 'meetVide', name: 'The one who gives orders', desc: 'Hold out until the Captain comes.', goal: 1, mode: 'total',
    track: (s) => (s.reachedBoss ? 1 : 0),
    reward: { text: '+200 rings', rings: 200 },
    owlGive: 'Somebody is giving them orders out there. I know that voice. He used to call the hours at night, down in the village.',
    owlDone: 'That was the Captain of the night watch. He went out one winter to bring his men home, and none of them came back. This tree was no taller than a hedgehog.',
  },
  {
    chapter: 'earlyWinter', id: 'vide', name: 'Not one man lost', desc: 'Thaw the Captain.', goal: 1, mode: 'total',
    track: (s) => (s.bossKilled ? 1 : 0),
    reward: { text: 'The watch goes home' },
    owlGive: 'He is not cruel, little light. He made a promise to his men, and somebody helped him keep it.',
    owlDone: '',
  },
  // ── Midwinter: nobody hands out tasks any more. These only say what you are doing. ──
  {
    chapter: 'midwinter', id: 'search', name: 'What happened that night', desc: 'Look for memories in the fog, and hold your light on them.', goal: 5, mode: 'total', stance: '',
    track: (s) => s.memories,
    reward: { text: 'Now you know' }, owlGive: '', owlDone: '',
  },
  {
    chapter: 'midwinter', id: 'king', name: 'The longest night', desc: 'Stand by the tree. He is coming.', goal: 1, mode: 'total', stance: 'stand',
    track: (s) => (s.bossKilled ? 1 : 0),
    reward: { text: '' }, owlGive: '', owlDone: '',
  },
  {
    chapter: 'midwinter', id: 'turn', name: 'For Uggla', desc: 'Lead the snow against the tree.', goal: 1, mode: 'total', stance: 'turned',
    track: (s) => (s.bossKilled ? 1 : 0),
    reward: { text: '' }, owlGive: '', owlDone: '',
  },
];

export const AMBER: Record<AmberKind, { name: string; color: string; text: string; discoverAt: number }> = {
  gold: { name: 'Sunbeams', color: '#f2b632', text: 'Golden amber: a sunbeam falls every second on the biggest group of enemies, six in all.', discoverAt: 1 },
  green: { name: 'Root Trap', color: '#6dbb5a', text: 'Green amber: roots burst up around the tree and hold every enemy near it. Their friends must chop them free.', discoverAt: 3 },
  white: { name: 'Owl\'s Screech', color: '#e8eef2', text: 'White amber: a screech like you have never heard. Every enemy in the Grove runs away for a moment.', discoverAt: 6 },
};
/** Turned on the tree, the Amber you dig up holds winter. */
export const WINTER_AMBER: Record<AmberKind, { name: string; text: string }> = {
  gold: { name: 'Hail', text: 'It falls on the tree, and on its friends.' },
  green: { name: 'Black Ice', text: 'Every friend of the tree freezes where it stands.' },
  white: { name: 'North Wind', text: 'It blows them off their feet, and the snow runs.' },
};
/** How often each known kind turns up when digging. The Owl's Screech is rare. */
export const AMBER_WEIGHT: Record<AmberKind, number> = { gold: 4, green: 3, white: 1 };
/** What unused amber is worth when a fight ends: it goes into the tree's amber store. */
export const AMBER_VALUE: Record<AmberKind, number> = { gold: 1, green: 1, white: 2 };
export const AMBER_MAX = 3;
