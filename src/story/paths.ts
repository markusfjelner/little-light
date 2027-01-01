// A path: every decision a player can make, and a made-up player who makes them. The story tool and tools/tell.mjs play these through the same
// script (script.ts) that the game performs, so what you read in the tool is what the game says.
import type { RoundStats } from '../data/quests';
import type { AmberKind, FolkId, GiftId } from '../data/types';

export interface Choice { id: string; chapter: string; title: string; options: { id: string; label: string }[]; when?: (p: Path) => boolean }
export type Path = Record<string, string>;
const folk = (id: FolkId, title: string, chapter = 'autumn'): Choice => ({ id, chapter, title, options: [{ id: 'rest', label: 'Give it back' }, { id: 'kept', label: 'Keep it' }, { id: 'later', label: 'Keep it, and give it back later' }] });
const gift = (id: GiftId, title: string): Choice => ({ id, chapter: 'earlyWinter', title, options: [{ id: 'no', label: 'No' }, { id: 'yes', label: 'Take it' }] });

/** In the order they come. `when` says that an earlier choice closes this one. */
export const CHOICES: Choice[] = [
  { id: 'road', chapter: 'grove', title: 'The Pact', options: [{ id: 'iron', label: 'Take her iron' }, { id: 'natural', label: 'Stay as you are' }] },
  { id: 'blue', chapter: 'grove', title: 'The blue amber', options: [{ id: 'buried', label: 'Bury it' }, { id: 'took', label: 'Take it' }] },
  { id: 'frost', chapter: 'autumn', title: 'Frostbite', options: [{ id: 'never', label: 'Never use it' }, { id: 'often', label: 'Use it all the time' }], when: (p) => p.blue === 'took' },
  folk('halvar', 'The old smith’s summer'), folk('signe', 'The singer’s summer'), folk('lykt', 'The lamplighter’s summer'), folk('hild', 'Grandmother Hild’s summer'),
  { id: 'fire', chapter: 'earlyWinter', title: 'The great fire', options: [{ id: 'refused', label: 'Keep the tree whole' }, { id: 'fed', label: 'Feed the fire' }] },
  gift('night', 'One More Night'), gift('friends', 'Nobody Is Gone'), gift('spells', 'Nothing Runs Out'),
  { id: 'cut', chapter: 'earlyWinter', title: 'A branch of your own', options: [{ id: 'no', label: 'Never cut one' }, { id: 'yes', label: 'Cut two' }] },
  { id: 'burning', chapter: 'earlyWinter', title: 'Fire among your skills', options: [{ id: 'little', label: 'Hardly any' }, { id: 'much', label: 'Wildfire, and all of it' }] },
  { id: 'memories', chapter: 'midwinter', title: 'The memories', options: [{ id: 'all', label: 'Find them all' }, { id: 'none', label: 'Find none' }] },
  { id: 'talk1', chapter: 'midwinter', title: 'The first talk', options: [{ id: '0', label: 'The first answer' }, { id: '1', label: 'The second answer' }] },
  { id: 'talk2', chapter: 'midwinter', title: 'The second talk', options: [{ id: '0', label: 'The first answer' }, { id: '1', label: 'The second answer' }] },
  { id: 'talk3', chapter: 'midwinter', title: 'The last talk', options: [{ id: '0', label: 'The first answer' }, { id: '1', label: 'The second answer' }] },
  { id: 'hand', chapter: 'midwinter', title: 'His hand', options: [{ id: 'home', label: 'Back to Uggla' }, { id: 'hand', label: 'Go with him' }] },
  { id: 'pace', chapter: 'any', title: 'How it goes', options: [{ id: 'quick', label: 'Quickly' }, { id: 'slow', label: 'Slowly, and back again' }] },
  { id: 'lens', chapter: 'midwinter', title: 'The fire', options: [{ id: 'out', label: 'Carry it out into the snow' }, { id: 'burn', label: 'Let it into the tree' }], when: (p) => p.hand === 'home' },
  // Newer ones come last, so that the codes in old links and notes still mean the same. `inOrder` puts them where they belong.
  { id: 'again', chapter: 'earlyWinter', title: 'He asks once more', options: [{ id: 'no', label: 'No' }, { id: 'yes', label: 'Take it' }], when: (p) => ['night', 'friends', 'spells'].some((g) => p[g] === 'no') },
  { id: 'say', chapter: 'midwinter', title: 'What you say to Uggla', options: [{ id: '0', label: 'Thank you' }, { id: '1', label: 'You should have told me' }, { id: '2', label: 'I do not want you to go' }], when: (p) => p.hand === 'home' && p.lens === 'out' },
];
/** As you meet them. */
export const inOrder = () => { const at = ['any', 'grove', 'autumn', 'earlyWinter', 'midwinter']; return [...CHOICES].sort((a, b) => at.indexOf(a.chapter) - at.indexOf(b.chapter)); };
export const choiceById = (id: string) => CHOICES.find((c) => c.id === id)!;
export const firstPath = (): Path => Object.fromEntries(CHOICES.map((c) => [c.id, c.options[0].id]));
/** Short enough for a link and for a note: one digit for every choice. */
export const pathCode = (p: Path) => CHOICES.map((c) => Math.max(0, c.options.findIndex((o) => o.id === p[c.id]))).join('');
export function pathFrom(code: string): Path { const p = firstPath(); CHOICES.forEach((c, i) => { const o = c.options[Number(code[i])]; if (o) p[c.id] = o.id; }); return p; }

// ── A made-up player: what happens in each Round ──
type Stats = Partial<RoundStats>;
export type Step =
  | { do: 'round'; stats: Stats; outcome: 'win' | 'lose' | 'still'; left?: AmberKind[] }
  | { do: 'travel'; to: string } | { do: 'giveBack'; id: FolkId } | { do: 'cut' } | { do: 'skills'; skills: Record<string, number> };

export const emptyStats = (): RoundStats => ({
  time: 0, kills: {}, killsBy: {}, treeDamage: {}, damageBy: {}, treeHealed: 0, digs: 0, logsPicked: 0, logsAway: 0, lamps: 0, amberLost: 0, amberDropped: 0, amberAway: 0, shards: 0, shardsLost: 0, shardsLeft: 0, astray: 0, woken: 0, helped: [], thawed: 0, kindled: 0, hearthsOut: 0, warmed: 0, woodGiven: 0, allLit: 0, freed: 0, raised: 0, giftsUsed: {}, memories: 0, iced: 0, countered: 0, shown: 0, loops: 0, heavy: 0, midsummer: false, fireOut: false, folkMet: null, angryMet: null, folkAmber: null, lasting: {}, amberUsed: 0, amberFound: [],
  amberCast: {}, amberHit: {}, digsSeen: 0, lightNearTree: 0, rings: 0, reachedBoss: false, bossKilled: false,
});

export function stepsFor(p: Path): Step[] {
  const out: Step[] = [], frost = p.blue === 'took' && p.frost === 'often' ? { lasting: { frost: 3 } } : {};
  const round = (outcome: 'win' | 'lose' | 'still', stats: Stats, left?: AmberKind[]) => out.push({ do: 'round', outcome, stats, left });
  const slow = p.pace === 'slow', plain = (time: number, stats: Stats = {}) => { if (slow) round('lose', { time, ...stats }); };
  // Late Summer: ten Rounds.
  round('lose', { time: 40, kills: { woodcutter: 9 } });
  plain(30); plain(44); plain(41, { logsAway: 9 });
  round('lose', { time: 38, kills: { woodcutter: 14, hound: 2 } });
  round('lose', { time: 52, kills: { woodcutter: 20, hound: 6 }, digs: 1, amberFound: ['gold'] });
  round('lose', { time: 50, kills: { woodcutter: 30, hound: 10, logger: 4 }, digs: 1, logsPicked: 3, logsAway: 4 }, ['gold']);
  round('lose', { time: 66, kills: { woodcutter: 40, hound: 20, logger: 10 }, lamps: 2, logsPicked: 5, logsAway: 6, amberFound: ['green'] });
  round('lose', { time: 88, kills: { woodcutter: 60, hound: 30, logger: 12, foreman: 6 }, lamps: 1, logsPicked: 3 });
  round('lose', { time: 84, kills: { woodcutter: 60, hound: 30, logger: 12, foreman: 12 }, lamps: 1, logsPicked: 3, logsAway: 9 });
  round('lose', { time: 130, kills: { woodcutter: 70, hound: 30, foreman: 12 }, lamps: 1, logsPicked: 3, reachedBoss: true });
  round('lose', { time: 120, kills: { woodcutter: 60, foreman: 10 }, reachedBoss: true });
  round('win', { time: 170, kills: { woodcutter: 60 }, reachedBoss: true, bossKilled: true });
  if (slow) { plain(100); plain(171, { logsAway: 12 }); plain(60, { logsAway: 40 }); round('win', { time: 90, reachedBoss: true, bossKilled: true }); round('win', { time: 92, reachedBoss: true, bossKilled: true }); }
  // Autumn: eight.
  out.push({ do: 'travel', to: 'autumn' });
  plain(40); plain(41, { thawed: 16 }); plain(39, { amberDropped: 1 }); plain(38);
  const kept = (id: FolkId) => p[id] !== 'rest';
  round('lose', { time: 50, kills: { digger: 8 }, thawed: 16, folkMet: 'halvar', ...frost });
  round('lose', { time: 48, kills: { digger: 14 }, amberDropped: 1, amberFound: ['white'], folkMet: 'halvar', folkAmber: 'halvar', ...frost });
  round('lose', { time: 60, kills: { digger: 20 }, folkMet: 'signe', folkAmber: 'signe', ...(kept('halvar') ? { angryMet: 'halvar' as const } : {}), ...frost });
  round('lose', { time: 58, kills: { digger: 16 }, astray: 2, folkMet: 'lykt', ...frost });
  round('lose', { time: 70, kills: { digger: 20 }, folkMet: 'lykt', folkAmber: 'lykt', ...frost });
  if (slow) { out.push({ do: 'skills', skills: { hedgehogs: 1, burrow: 1 } }); plain(40); plain(52, { killsBy: { hedgehog: 60 } }); plain(54); }
  for (const id of ['halvar', 'signe', 'lykt'] as const) if (p[id] === 'later') out.push({ do: 'giveBack', id });
  const asleep = (['halvar', 'signe', 'lykt'] as const).filter((id) => p[id] !== 'kept');
  round('lose', { time: 128, kills: { digger: 20 }, reachedBoss: true, ...frost });
  round('lose', { time: 126, kills: { digger: 20 }, reachedBoss: true, ...(asleep.length ? { helped: [asleep[0]] } : {}), ...frost });
  round('win', { time: 170, kills: {}, reachedBoss: true, bossKilled: true });
  // Early Winter: twelve, so that everybody has time to say what they have to say.
  out.push({ do: 'skills', skills: p.burning === 'much' ? { lens: 3, wildfire: 3, ...(p.fire === 'fed' ? { sunfire: 1 } : {}) } : {} });
  out.push({ do: 'travel', to: 'earlyWinter' });
  if (p.hild === 'later') out.push({ do: 'giveBack', id: 'hild' });
  for (let i = 0; i < 12; i++) plain(60 - i, i === 9 ? { kills: { thrower: 6 } } : {});
  const winter: Stats[] = [{ kindled: 3, kills: { thrower: 4, snuffer: 20 } }, { warmed: 4, kills: { thrower: 8, snuffer: 30 } }, { kills: { thrower: 14, snuffer: 50 } }, { allLit: 42, kills: { thrower: 30 } }, { reachedBoss: true, kills: { shieldman: 8 } }, { reachedBoss: true, kills: { shieldman: 20 } }, { reachedBoss: true }, {}, {}, {}, {}];
  winter.forEach((s, i) => { round('lose', { time: 60 - i, ...s, ...(i < 3 ? frost : {}) }); if (p.cut === 'yes' && (i === 4 || i === 5)) out.push({ do: 'cut' }); });
  round('win', { time: 180, reachedBoss: true, bossKilled: true });
  plain(70);
  // Midwinter: the nights in the fog, and then the last fight (lost once, won once).
  out.push({ do: 'travel', to: 'midwinter' });
  if (p.memories === 'none') for (let i = 0; i < 5; i++) round('still', { time: 80 + i, kills: { snowman: 30 } });
  else for (const memories of [2, 2, 1]) round('still', { time: 80 + memories, kills: { snowman: 60 }, memories });
  round('lose', { time: 90, reachedBoss: true }); plain(95, { kills: { topsy: 4, wisp: 40 } }); plain(96);
  round('win', { time: 160, reachedBoss: true, bossKilled: true, ...(p.hand === 'hand' ? {} : p.lens === 'burn' ? { midsummer: true } : { fireOut: true }) });
  return out;
}

/** What this player answers, when somebody asks. `asked` is how many times this gift has been offered already. */
export function answer(p: Path, id: string, asked = 0): string {
  if (['night', 'friends', 'spells'].includes(id)) return (asked ? p.again : p[id]) === 'yes' ? 'yes' : 'no';
  if (['halvar', 'signe', 'lykt', 'hild'].includes(id)) return p[id] === 'rest' ? 'rest' : 'kept';
  return p[id];
}

/** Paths that between them go everywhere: one plain, each choice turned on its own from four different stories, and some mixed ones. */
export function manyPaths(): Path[] {
  const base = [firstPath(), { ...firstPath(), road: 'natural', blue: 'took', frost: 'often', halvar: 'kept', signe: 'kept', lykt: 'kept', hild: 'kept', night: 'yes', friends: 'yes', spells: 'yes', hand: 'hand' },
    { ...firstPath(), road: 'iron', blue: 'took', halvar: 'kept', signe: 'rest', lykt: 'later', hild: 'kept', fire: 'fed', burning: 'much', lens: 'burn', again: 'yes' },
    { ...firstPath(), road: 'natural', halvar: 'kept', signe: 'kept', lykt: 'kept', hild: 'kept', pace: 'slow' }] as Path[];
  const out = [...base];
  for (const b of base) for (const c of CHOICES) for (const o of c.options) if (o.id !== b[c.id]) out.push({ ...b, [c.id]: o.id });
  out.push({ ...firstPath(), fire: 'fed', burning: 'much' }, { ...firstPath(), fire: 'fed', burning: 'much', talk1: '1', talk2: '1' }, // burning, with nobody's summer on the fire
    { ...firstPath(), halvar: 'kept', signe: 'kept', talk1: '1' }, { ...firstPath(), halvar: 'kept', signe: 'kept' });
  let s = 7; const r = (n: number) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * n); };
  for (let i = 0; i < 40; i++) out.push(Object.fromEntries(CHOICES.map((c) => [c.id, c.options[r(c.options.length)].id])));
  const seen = new Set<string>(); return out.filter((p) => { const k = pathCode(p); return !seen.has(k) && !!seen.add(k); });
}
