import { SKILLS, skillById, type Deal, type Deed, type SkillDef } from '../data/skills';
import { WINTER } from '../data/winter';
import { heat, type Answer } from './temper';
import { QUESTS, AMBER, AMBER_VALUE, AMBER_WEIGHT, type QuestDef, type RoundStats } from '../data/quests';
import { CHAPTERS } from '../data/chapters';
import { LOGS, milestoneText } from '../data/logs';
import { campLevel } from '../data/ironworks';
import { activeSlot, archiveSlot, clearSlot, readSlot, writeSlot } from './slots';
import type { AmberKind, Fire, FolkId, GiftId, EndingId, LastingId, Road, RunConfig, Stance } from '../data/types';

/** The version of a save. Older stories do not fit the new one: they are put aside and the slot starts over. */
export const SAVE_V = 5;

export interface Profile {
  v: 5;
  rings: number; // growth rings
  digUnlocked: boolean;
  amberBank: number; // unused Amber turns into this when a Round ends; it buys the big skills
  shards: number; // Shards left over (three make one Amber)
  logsHeld: number; // Logs picked up: the tree's own wood
  logsAway: number; // Logs the Ironworks got home: the camp grows from them
  bought: string[]; // skills learned since the last round, for the play log
  savedAt?: number;
  amberKnown: AmberKind[];
  digsTotal: number;
  skills: Record<string, number>;
  log: Record<string, number>; // enemies driven off, all time
  deeds: Partial<Record<Deed, number>>; // other things you have done, all time
  quests: Record<string, { progress: number; done: boolean }>;
  chapter: string;
  chaptersWon: string[];
  visited: string[]; // chapters you have played in
  rounds: number;
  chapterRounds: Record<string, number>; // Rounds played in each Chapter
  bestTimes: Record<string, number>; // how long the tree stood at best, per Chapter
  seen: string[];
  sound: boolean;
  road: Road; // the Pact in Late Summer
  roadRound: number; // the Round when you answered
  blue: '' | 'took' | 'buried'; // the Jarl's blue Amber
  frostUses: number; // how many times you have used Frostbite: your glow pales
  folk: Partial<Record<FolkId, 'rest' | 'kept' | 'burnt'>>; // what became of the Sleepless
  fire: Fire; // Early Winter: the great fire
  fireRound: number; // the Round of Early Winter when you answered
  branch: boolean; // the tree gave up a living branch for it
  gifts: GiftId[]; // what you have accepted from the Winter King
  giftAsked: GiftId[]; // every time he has offered, in order
  cutNow: boolean; // you cut a branch yourself: the tree starts the next Round weaker
  cuts: number;
  stills: number; // Rounds the Winter King stopped before the tree could fall
  memories: number; // Midwinter: how many of the five you have found
  foundOwn: number; // -1, or how many you had found when he told you the rest himself
  talks: Answer[]; // what you answered the Winter King after the nights in the fog
  stance: Stance; // where your light ended up when he held out his hand
  tries: number; // Rounds you have led the snow against the tree
  finale: '' | EndingId; // the last fight is won, and the Ending has not been told yet
  endings: EndingId[]; // every Ending you have seen; the last one is where this story stands
  giftRound: number; // the Round of Early Winter when he last did
  fell: boolean; // the tree fell in the last Round
  folkHeld: FolkId | null; // you hold their last summer and have not decided yet
}

export function newProfile(): Profile {
  return {
    v: SAVE_V, rings: 0, digUnlocked: false, amberBank: 0, shards: 0, logsHeld: 0, logsAway: 0, bought: [], amberKnown: [], digsTotal: 0, skills: {}, log: {}, deeds: {}, quests: {},
    chapter: 'grove', chaptersWon: [], visited: ['grove'], rounds: 0, chapterRounds: {}, bestTimes: {}, seen: ['v13'], sound: true,
    road: 'none', roadRound: 0, blue: '', frostUses: 0, folk: {}, folkHeld: null,
    fire: '', fireRound: 0, branch: false, gifts: [], giftAsked: [], cutNow: false, cuts: 0, stills: 0, memories: 0, foundOwn: -1, talks: [], stance: '', tries: 0, finale: '', endings: [], giftRound: 0, fell: false,
  };
}

export function loadProfile(): Profile {
  try {
    const raw = readSlot(activeSlot());
    if (raw) {
      const old = JSON.parse(raw);
      if (old.v !== SAVE_V) {
        // A story from before v10: keep a copy, and begin again. Nothing is written until you play.
        if (old.rounds > 0) archiveSlot(activeSlot(), raw);
        return { ...newProfile(), sound: old.sound ?? true };
      }
      const p: Profile = { ...newProfile(), ...old };
      migrate(p);
      return p;
    }
  } catch { /* unavailable */ }
  return newProfile();
}
/** Within v5: what has changed name or gone since the save was made. Nothing you paid for is lost. */
export function migrate(p: Profile) {
  const rename = { smith: 'halvar', mourner: 'signe', lamplighter: 'lykt', queen: 'hild' } as Record<string, FolkId>;
  for (const [a, b] of Object.entries(rename)) {
    const was = (p.folk as Record<string, 'rest' | 'kept'>)[a];
    if (was) { p.folk[b] = was; delete (p.folk as Record<string, unknown>)[a]; }
    if ((p.folkHeld as string) === a) p.folkHeld = b;
    if (seen(p, 'met:' + a)) { p.seen = p.seen.filter((s) => s !== 'met:' + a); markSeen(p, 'met:' + b); }
  }
  for (const [a, b] of [['meetQueen', 'meetHild'], ['queen', 'hild']]) if (p.quests[a]) { p.quests[b] = p.quests[a]; delete p.quests[a]; }
  // Mending Light is gone: the pieces you knew are simply not in the moss any more.
  p.amberKnown = p.amberKnown.filter((k) => !!AMBER[k]);
  // Iron Spikes are gone: their Logs come back. Other skills that no longer exist give Rings.
  for (const id of Object.keys(p.skills)) if (!SKILLS.some((s) => s.id === id)) {
    if (id === 'spikes') for (let l = 1; l <= p.skills[id]; l++) p.logsHeld += Math.round(6 * Math.pow(1.7, l - 1));
    else if (id === 'coldroots') for (let l = 1; l <= p.skills[id]; l++) p.rings += 90 * 2 ** (l - 1); // Blue Roots: you bury the stone to be rid of its power
    else if (id === 'beds') for (let l = 1; l <= p.skills[id]; l++) p.rings += Math.round(190 * 1.8 ** (l - 1)); // They Get Up: now they may sleep
    else if (id === 'tighter') for (let l = 1; l <= p.skills[id]; l++) p.rings += 100 * 2 ** (l - 1); // Hold It Tighter: now Only Once More
    else p.rings += 100 * p.skills[id];
    delete p.skills[id];
  }
  // Frost Flowers cost Rings before v22. Now the Winter King gives them.
  if (!seen(p, 'flowers')) { for (const s of SKILLS) if (s.turned) for (let l = level(p, s.id); l > 0; l--) p.rings += Math.round((s.id === 'longnight' ? 260 : 240) * 1.7 ** (l - 1)); markSeen(p, 'flowers'); }
  // A skill that now ends sooner, or belongs to the other road: what you paid for it comes back.
  for (const s of SKILLS) {
    const most = s.road && p.road !== 'none' && s.road !== p.road ? 0 : maxLevel(p, s);
    for (let l = level(p, s.id); l > most; l--) {
      if (s.currency === 'logs') p.logsHeld += s.cost(l); else if (s.currency === 'amber') { p.amberBank += s.cost(l); p.rings += s.ringCost?.(l) ?? 0; } else p.rings += Math.min(s.cost(l), s.cost(1) * 2 ** (l - 1)); // at the old price
      if (l === 1) delete p.skills[s.id]; else p.skills[s.id] = l - 1;
    }
  }
  if (!seen(p, 'v13')) {
    // What used to come by itself in Early Winter is a bud now. Whoever already had it keeps it.
    markSeen(p, 'v13');
    if (p.fire === 'fed') p.skills.sunfire = 1;
    if ((p.chapterRounds.earlyWinter ?? 0) >= 4) p.skills.hearth3 = 1;
  }
  // Warm Light opens when you have seen why you need it; whoever has it has seen it.
  if (p.skills.warmth) p.deeds.astray = Math.max(1, p.deeds.astray ?? 0);
}
export function saveProfile(p: Profile) { p.savedAt = Date.now(); writeSlot(activeSlot(), JSON.stringify(p)); }
export function resetProfile() { clearSlot(activeSlot()); }

export const level = (p: Profile, id: string) => p.skills[id] ?? 0;
export const seen = (p: Profile, k: string) => p.seen.includes(k);
export const markSeen = (p: Profile, k: string) => { if (!seen(p, k)) p.seen.push(k); };

// ── Skills ──
/** How far a skill can grow: some grow further in every chapter you reach. */
export const maxLevel = (p: Profile, s: SkillDef) => Math.min(dealt(p, s), s.maxLevel + (s.grows ? 3 * (p.visited.length - 1) : 0));
/** How far you have gone with a decision: a bud that grows from it can have this many levels. 0: you have decided something else. */
export const DEALT: Record<Deal, (p: Profile) => number> = {
  took: (p) => (p.blue === 'took' ? 9 : 0),
  kept: (p) => (Object.values(p.folk).includes('kept') ? 9 : 0), rest: (p) => (Object.values(p.folk).includes('rest') ? 9 : 0),
  cold: (p) => p.gifts.length, warm: (p) => (p.gifts.length ? 0 : p.giftAsked.length),
};
/** The same for one bud: some belong to somebody, and grow only if it was his or her summer you gave back. */
export const dealt = (p: Profile, s: SkillDef) => (!s.deal ? Infinity : s.folk && p.folk[s.folk] !== s.deal ? 0 : DEALT[s.deal](p));
/** You have changed your mind, or the fire took it: what you paid for a bud that is closed now comes back. */
function giveBackClosed(p: Profile) {
  for (const s of SKILLS) if (!dealt(p, s)) { for (let l = level(p, s.id); l > 0; l--) { if (s.currency === 'amber') { p.amberBank += s.cost(l); p.rings += s.ringCost?.(l) ?? 0; } else p.rings += s.cost(l); } delete p.skills[s.id]; }
}
/** You lead the snow: nothing on the tree opens to you, except what grows on the bark. */
export const leadsSnow = (p: Profile) => p.stance === 'turned' && p.chapter === 'midwinter';

/** How far you have come with a deed, over the whole story. */
export function deed(p: Profile, d: Deed): number {
  if (d === 'digs') return p.digsTotal;
  if (d === 'falls') return p.rounds - p.chaptersWon.length - p.stills;
  return Math.floor(p.deeds[d] ?? p.log[d] ?? 0);
}

/** The bud this one grows from: on some roads it is another. */
export const parentOf = (p: Profile, s: SkillDef) => s.parentOn?.[p.road as Road] ?? s.parent;

export type SkillState = 'hidden' | 'gated' | 'available' | 'owned';
export function skillState(p: Profile, s: SkillDef): SkillState {
  // The other road's skills never show. A closed Branch stays closed.
  if (s.road && p.road !== s.road) return 'hidden';
  if (s.fire && p.fire !== s.fire) return 'hidden';
  if (!!s.turned !== leadsSnow(p) || !dealt(p, s)) return 'hidden';
  const ch = s.chapterOn?.[p.road as Road] ?? s.chapter, par = parentOf(p, s);
  if (ch && !p.visited.includes(ch)) return 'hidden';
  if (s.onlyIn && s.onlyIn !== p.chapter) return 'hidden';
  if (level(p, s.id) >= maxLevel(p, s)) return 'owned';
  if (par && level(p, par.skill) < par.level) return 'hidden';
  if (s.needs === 'dig' && !p.digUnlocked) return 'hidden';
  if (s.knows && !p.amberKnown.includes(s.knows)) return 'hidden';
  if (s.gate && level(p, s.id) === 0 && deed(p, s.gate.deed) < s.gate.count) return 'gated';
  return 'available';
}
/** Could this skill open on the road you are on, once its parent grows? (Only then is its closed bud shown.) */
export function onYourRoad(p: Profile, s: SkillDef) {
  const ch = s.chapterOn?.[p.road as Road] ?? s.chapter;
  return !!s.turned === leadsSnow(p) && dealt(p, s) > 0 && (!s.road || s.road === p.road) && (!s.fire || s.fire === p.fire) && (!ch || p.visited.includes(ch)) && (!s.onlyIn || s.onlyIn === p.chapter);
}
export const visibleSkills = (p: Profile) => SKILLS.filter((s) => { const st = skillState(p, s); return st === 'available' || st === 'owned'; });
/** What the next level costs: Amber skills cost Amber and Growth Rings; Iron skills cost Logs. */
export function price(p: Profile, s: SkillDef) {
  if (s.turned) return { amber: 0, rings: 0, logs: 0 }; // a Frost Flower is given, not bought
  const l = level(p, s.id) + 1;
  if (s.currency === 'logs') return { amber: s.amberCost ?? 0, rings: 0, logs: s.cost(l) };
  return s.currency === 'amber' ? { amber: s.cost(l), rings: s.ringCost?.(l) ?? 0, logs: 0 } : { amber: 0, rings: s.cost(l), logs: 0 };
}
/** The Winter King leaves you one Frost Flower for every night that you lead the snow. */
export const flowersLeft = (p: Profile) => p.tries + 1 - SKILLS.reduce((n, s) => n + (s.turned ? level(p, s.id) : 0), 0);
/** A new night, and no flowers yet. */
export function noFlowers(p: Profile) { for (const s of SKILLS) if (s.turned) delete p.skills[s.id]; markSeen(p, 'flowers'); }
export function canAfford(p: Profile, s: SkillDef) { if (s.turned) return flowersLeft(p) > 0; const c = price(p, s); return c.amber <= p.amberBank && c.rings <= p.rings && c.logs <= p.logsHeld; }
export const affordableSkills = (p: Profile) => SKILLS.filter((s) => skillState(p, s) === 'available' && canAfford(p, s));
export const bestTime = (p: Profile, chapter = p.chapter) => p.bestTimes[chapter] ?? 0;

export function buySkill(p: Profile, id: string) {
  const s = skillById(id);
  if (skillState(p, s) !== 'available') return false;
  if (!canAfford(p, s)) return false;
  const c = price(p, s);
  p.amberBank -= c.amber; p.rings -= c.rings;
  p.logsHeld -= c.logs;
  p.skills[id] = level(p, id) + 1;
  p.bought.push(`${id}${p.skills[id]}`);
  return true;
}

// ── Tasks: one at a time ──
export function currentQuest(p: Profile): QuestDef | undefined {
  if (p.rounds < 1) return undefined;
  return QUESTS.find((q) => q.chapter === p.chapter && !p.quests[q.id]?.done && (!q.road || q.road === p.road) && (!q.skill || level(p, q.skill) > 0) && (!q.fire || q.fire === p.fire) && (q.stance === undefined || q.stance === p.stance));
}

/** The config as it would be with one skill at another level (for "before → after"). */
export function configAt(p: Profile, id: string, lvl: number): RunConfig {
  return compileConfig({ ...p, skills: { ...p.skills, [id]: lvl } });
}

// ── What a battle needs ──
/** The three who walk before Hild, and who is still looking. */
export const WALKERS: FolkId[] = ['halvar', 'signe', 'lykt'];
export const waiting = (p: Profile) => WALKERS.filter((id) => !p.folk[id]);
/** Who comes out of the hill to look for their Amber: from the second Round of Autumn, one at a time, in turn. */
export function folkThisRound(p: Profile): FolkId | null {
  const n = p.chapterRounds.autumn ?? 0, w = waiting(p);
  if (p.chapter !== 'autumn' || n < 1 || !w.length || p.chaptersWon.includes('autumn')) return null;
  // Whoever you have not met yet comes first.
  return w.find((id) => !seen(p, 'met:' + id)) ?? w[n % w.length];
}
/** Whose summer you kept: one of them comes every Round to get it, in turn. */
export const keptFrom = (p: Profile) => WALKERS.filter((id) => p.folk[id] === 'kept');
export function angryThisRound(p: Profile): FolkId | null {
  const k = keptFrom(p);
  return (p.chapter === 'autumn' || p.chapter === 'earlyWinter') && k.length ? k[(p.chapterRounds[p.chapter] ?? 0) % k.length] : null;
}
/** Spells ready every Round: the blue Amber, and every last summer you kept. */
export const lastingSpells = (p: Profile): LastingId[] => [...(p.blue === 'took' ? ['frost' as const] : []), ...(['halvar', 'signe', 'lykt', 'hild'] as const).filter((id) => p.folk[id] === 'kept')];
/** How far the rebellion has come: everyone her lamp has saved, and never fewer than two. */
export const rebels = (p: Profile) => (p.road === 'iron' ? Math.min(7, 2 + (p.deeds.lamps ?? 0)) : 0);

export function compileConfig(p: Profile): RunConfig {
  const grove = p.chapter === 'grove', winter = p.chapter === 'earlyWinter', fed = p.fire === 'fed', refused = p.fire === 'refused';
  const mid = p.chapter === 'midwinter', stance = mid ? p.stance : '', turned = stance === 'turned';
  const cfg: RunConfig = {
    light: { radius: 44, damage: 6, interval: 0.58, speed: 470, sunburnChance: 0, sunburnDps: 0, sunburnSpread: 0, gather: 0, gatherWide: 0, steady: 0, loop: 0, trail: 0, pull: 0, mirror: 0, mirrorDig: false, pierce: 0, melt: 1, reveal: 2.2 },
    tree: { maxHp: 80, regen: 0, bramble: 0, axeGuard: 0, band: 0, woodHeal: 0, grasp: 0 },
    hedgehog: { start: 0, hp: 44, damage: 7, interval: 0.7, speed: 85, roll: 0 },
    coats: 0, saplings: 0, engine: 0, startHp: p.cutNow ? 0.65 : 1,
    burrow: 0,
    twins: p.quests.pairs?.done ? 0.35 : 0,
    wake: 0,
    rebel: { damage: 8, hp: 70 },
    forged: { lens: 0, barbs: false, horn: false },
    // One wild bee moves in after the third Round, so that everyone has met the bees before the Forge-master comes.
    bees: { count: p.rounds >= 3 && p.road !== 'iron' ? 1 : 0, damage: 3, queen: false, honey: 0 },
    fox: { count: 0, damage: 9 },
    warmAllies: false,
    digTime: 2.2,
    digChance: p.digUnlocked ? 0.3 : 0,
    digSure: p.digUnlocked && !level(p, 'hedgehogs') && p.amberBank < 1,
    shards: p.shards,
    camp: grove ? campLevel(p.logsAway) : 0,
    road: p.road,
    lamp: grove && p.road === 'iron',
    rebels: grove ? rebels(p) : 0,
    guards: grove ? 0 : Math.ceil(rebels(p) / (p.chapter === 'autumn' ? 2 : 3)), // in winter more of them stay by their own hearths
    machine: grove && p.road === 'natural',
    hearths: winter ? 2 : 0,
    // Fed: the village keeps its hearths going. Refused: they have less to burn. Every gift makes them slower to light.
    hearth: { burn: 40 * (fed ? 1.5 : refused ? 0.8 : 1) * Math.pow(0.88, p.gifts.length), kindle: 3 * (1 + 0.25 * p.gifts.length), reach: 140, heal: 0.03, pile: 0 },
    fire: p.fire,
    treeHearth: winter && refused,
    owlHelps: turned || (refused && winter && !winterWon(p)),
    // Every last summer on the fire keeps another house warm, and somebody from there comes out and fights.
    militia: (winter || mid) && fed ? 3 + Math.min(3, Object.values(p.folk).filter((v) => v === 'burnt').length) : 0,
    // Face him, and he takes back what he gave.
    gifts: stance ? [] : [...p.gifts],
    memories: mid && !stance ? Math.min(2, MEMORIES - p.memories) : 0,
    recall: 3.6,
    stance,
    heat: stance === 'stand' ? heat(p) : 0,
    tries: p.tries,
    fog: !!currentChapter(p).fog,
    folk: folkThisRound(p),
    angry: angryThisRound(p),
    folkKept: keptFrom(p),
    frost: { again: 1, reach: 1 }, hiding: p.blue === 'buried' && !mid && !winterWon(p), onceMore: 0, asleep: { halvar: 0, signe: 0, lykt: 0, hild: 0 }, shelter: 0, pale: 0, mend: 0, dent: false, shift: 0,
    torkel: stance === 'stand', snow: { more: 1, night: 240, bite: 1 },
    folkRest: (Object.keys(p.folk) as FolkId[]).filter((id) => p.folk[id] === 'rest'),
    lasting: turned ? [] : lastingSpells(p),
    amber: [],
  };
  if (fed && p.branch) cfg.tree.maxHp *= 0.94;
  // What you gave back keeps your light warm; what the Winter King gives makes it colder.
  if (winter || mid) cfg.light.damage *= 1 + (mid ? 0.06 : 0.1) * Object.values(p.folk).filter((v) => v === 'rest').length;
  // What burned on the great fire burns a little in your light, too.
  if (mid) cfg.light.damage *= 1 + 0.05 * Object.values(p.folk).filter((v) => v === 'burnt').length;
  if (p.visited.includes('earlyWinter')) cfg.light.melt = Math.max(0.5, 1.5 + 0.25 * Object.values(p.folk).filter((v) => v === 'rest').length - 0.15 * p.gifts.length);
  if (refused) cfg.tree.maxHp *= 1.3;
  for (const s of SKILLS) {
    // A skill of the other road does nothing (the bees leave the iron tree).
    if ((s.road && s.road !== p.road) || (s.fire && s.fire !== p.fire) || !dealt(p, s) || (s.turned && !turned) || (s.deal === 'rest' && turned)) continue;
    const l = level(p, s.id); if (l > 0) s.apply(cfg, l);
  }
  if (turned) { cfg.digChance = 0.9; cfg.digSure = false; }
  cfg.light.sunburnDps = cfg.light.damage * 0.85;
  return cfg;
}

/** Which kind of amber the next dig gives. New kinds appear as you dig more. */
export function amberFor(digNumber: number, known: AmberKind[], rand: () => number): AmberKind {
  for (const k of Object.keys(AMBER) as AmberKind[]) if (!known.includes(k) && digNumber >= AMBER[k].discoverAt) return k;
  const total = known.reduce((t, k) => t + AMBER_WEIGHT[k], 0);
  let r = rand() * total;
  for (const k of known) { r -= AMBER_WEIGHT[k]; if (r <= 0) return k; }
  return known[0] ?? 'gold';
}

/** Travel to another chapter (one you have won, or the next one). */
export function canTravel(p: Profile, chapterId: string) {
  const ch = CHAPTERS.find((c) => c.id === chapterId);
  if (!ch?.playable) return false;
  if (ch.index === 1) return true;
  const prev = CHAPTERS.find((c) => c.index === ch.index - 1)!;
  return p.chaptersWon.includes(prev.id);
}
export function travel(p: Profile, chapterId: string): boolean {
  if (!canTravel(p, chapterId)) return false;
  p.chapter = chapterId;
  const first = !p.visited.includes(chapterId);
  if (first) p.visited.push(chapterId);
  return first;
}

// ── After a round ──
export interface RoundSummary {
  won: boolean;
  stats: RoundStats;
  rings: number;
  newBest: boolean;
  questsDone: QuestDef[];
  logs: { name: string; count: number; reward: string; page?: string }[];
  opened: string[]; // buds that opened because of what you did
  newAmber: AmberKind[];
  chapterWon: boolean;
  banked: number; // amber that went into the store
  campGrew: boolean; // the Ironworks camp reached a new size this round
}

const gated = (p: Profile) => SKILLS.filter((s) => skillState(p, s) === 'gated').map((s) => s.id);

/** What you had already done of a task before it was given to you (this Round not counted). */
function already(p: Profile, q: QuestDef, s: RoundStats): number {
  if (q.id === 'logs2') return Math.min(q.goal, p.logsHeld - s.logsPicked);
  if (q.id === 'stand80') return Math.min(q.goal, p.bestTimes.grove ?? 0);
  if (q.id === 'meetJarl' || q.id === 'meetHild' || q.id === 'meetVide') return seen(p, 'boss:' + q.chapter) ? 1 : 0;
  if (q.id === 'folk1') return p.folkHeld || Object.keys(p.folk).length ? 1 : 0;
  return 0;
}

export function applyRound(p: Profile, s: RoundStats, won: boolean, amberLeft: AmberKind[], still = false): RoundSummary {
  const sum: RoundSummary = { won, stats: s, rings: s.rings, newBest: false, questsDone: [], logs: [], opened: [], newAmber: [], chapterWon: false, banked: 0, campGrew: false };
  const closedBefore = gated(p);
  const firstRound = p.rounds < 1;
  p.rounds++;
  p.fell = !won && !still;
  if (still) p.stills++;
  p.cutNow = false;
  p.memories = Math.min(MEMORIES, p.memories + s.memories);
  // You have looked for long enough: he tells you some of them himself, never more than two in a night.
  const due = TELLS[Math.min(TELLS.length - 1, p.chapterRounds.midwinter ?? 0)];
  if (p.chapter === 'midwinter' && !p.stance && p.memories < due) { if (p.foundOwn < 0) p.foundOwn = p.memories; p.memories = due; }
  if (p.chapter === 'midwinter' && p.stance === 'turned') p.tries++;
  if (won && p.chapter === 'midwinter') p.finale = p.stance === 'turned' ? 'winter' : s.midsummer ? 'summer' : 'spring';
  p.chapterRounds[p.chapter] = (p.chapterRounds[p.chapter] ?? 0) + 1;
  const best = bestTime(p);
  if (s.time > best + 0.5 && best > 0) sum.newBest = true;
  if (!won) p.bestTimes[p.chapter] = Math.max(best, s.time);
  p.digsTotal += s.digs;
  p.deeds.lamps = (p.deeds.lamps ?? 0) + s.lamps;
  p.deeds.astray = (p.deeds.astray ?? 0) + s.astray;
  p.deeds.hedgehogDamage = (p.deeds.hedgehogDamage ?? 0) + (s.damageBy.hedgehog ?? 0);
  p.frostUses += s.lasting.frost ?? 0;
  p.shards = s.shardsLeft;
  if (s.reachedBoss) markSeen(p, 'boss:' + p.chapter);
  if (s.folkMet) markSeen(p, 'met:' + s.folkMet);
  if (s.angryMet) markSeen(p, 'angry:' + s.angryMet);
  if (s.amberCast.gold && p.stance !== 'turned') p.deeds.sunbeams = (p.deeds.sunbeams ?? 0) + s.amberCast.gold;
  if (s.helped.length) markSeen(p, 'helped');
  if (s.folkAmber) p.folkHeld = s.folkAmber;
  for (const k of s.amberFound) if (!p.amberKnown.includes(k)) { p.amberKnown.push(k); sum.newAmber.push(k); }
  // Logs: the ones picked up are kept; the ones that got away make the camp grow (in Late Summer).
  const campBefore = campLevel(p.logsAway);
  p.logsHeld += s.logsPicked;
  if (p.chapter === 'grove') p.logsAway += s.logsAway;
  sum.campGrew = campLevel(p.logsAway) > campBefore;
  // Unused amber goes into the tree's store.
  sum.banked = amberLeft.reduce((t, k) => t + AMBER_VALUE[k], 0);
  p.amberBank += sum.banked;

  // Uggla's Book: milestones give a few rings, a Book page, or (rarely) Amber.
  for (const lg of LOGS) {
    const before = p.log[lg.enemy] ?? 0, after = before + (s.kills[lg.enemy] ?? 0);
    p.log[lg.enemy] = after;
    for (const m of lg.milestones) {
      if (before < m.count && after >= m.count) {
        sum.logs.push({ name: lg.name, count: m.count, reward: milestoneText(m), page: m.page });
        sum.rings += m.rings ?? 0;
        p.amberBank += m.amber ?? 0;
      }
    }
  }
  sum.opened = closedBefore.filter((id) => skillState(p, skillById(id)) === 'available').map((id) => skillById(id).name);

  // Tasks. A task you have already managed when its turn comes counts at once, so the story never waits for it.
  if (!firstRound) for (let q = currentQuest(p); q; q = currentQuest(p)) {
    const st = (p.quests[q.id] ??= { progress: already(p, q, s), done: false });
    const v = sum.questsDone.length && q.mode === 'total' && q.id !== 'meetJarl' && q.id !== 'meetHild' && q.id !== 'meetVide' ? 0 : q.track(s);
    st.progress = Math.min(q.goal, q.mode === 'round' ? Math.max(st.progress, v) : st.progress + v);
    if (st.progress < q.goal) break;
    st.done = true;
    sum.questsDone.push(q);
    if (q.reward.unlock === 'dig') p.digUnlocked = true;
    sum.rings += q.reward.rings ?? 0;
  }
  // Won: every task left in this Chapter is done, so Uggla does not ask you to meet the Boss you just beat.
  if (won) for (let q = currentQuest(p); q; q = currentQuest(p)) {
    p.quests[q.id] = { progress: q.goal, done: true };
    sum.rings += q.reward.rings ?? 0;
  }
  if (won && !p.chaptersWon.includes(p.chapter)) { p.chaptersWon.push(p.chapter); sum.chapterWon = true; sum.rings += 150; }
  p.rings += sum.rings;
  return sum;
}

export const currentChapter = (p: Profile) => CHAPTERS.find((c) => c.id === p.chapter)!;

// ── The choices ──
/** The Forge-master comes around Round 4, once you have dug and saved a Log or two, and in any case after Round 6. */
export function pactDue(p: Profile) {
  if (p.chapter !== 'grove' || p.road !== 'none' || p.chaptersWon.includes('grove')) return false;
  return p.rounds >= 6 || (p.rounds >= 4 && p.digsTotal > 0 && p.logsHeld >= 2);
}
export function choosePact(p: Profile, road: 'iron' | 'natural') {
  p.road = road;
  p.roadRound = p.rounds;
  // The first of each road's skills comes with the Pact.
  for (const s of SKILLS) if (s.road === road && s.free) p.skills[s.id] = Math.max(1, level(p, s.id));
}
/** On the natural road, the rebellion fails a few Rounds later (and always before you have beaten the Jarl). */
export const rebellionFails = (p: Profile) => p.chapter === 'grove' && p.road === 'natural' && p.rounds >= p.roadRound + 2 && !seen(p, 'rebellionFails') && !p.chaptersWon.includes('grove');
export function chooseBlue(p: Profile, c: 'took' | 'buried') { p.blue = c; }
/** You hold one of the Sleepless' last summers: give it back, or keep it. */
export function chooseFolk(p: Profile, id: FolkId, c: 'rest' | 'kept') { p.folk[id] = c; p.folkHeld = null; giveBackClosed(p); }
/** You kept somebody's last summer, and think better of it: the Spell goes, and so do they. */
export function giveBack(p: Profile, id: FolkId) { if (p.folk[id] === 'kept') { p.folk[id] = 'rest'; giveBackClosed(p); } }
/** How much Uggla has faded: one step for Autumn, and one for each of the Sleepless you have laid to rest. */
export const greyness = (p: Profile) => Math.min(5, (p.visited.includes('autumn') ? 1 : 0) + (p.visited.includes('earlyWinter') ? 1 : 0) + (p.fire === 'fed' ? 1 : 0) + Object.values(p.folk).filter((v) => v === 'rest').length);

// ── Early Winter ──
export const winterRounds = (p: Profile) => p.chapterRounds.earlyWinter ?? 0;
export const winterWon = (p: Profile) => p.chaptersWon.includes('earlyWinter');
export const keptAll = (p: Profile) => (['halvar', 'signe', 'lykt', 'hild'] as const).filter((id) => p.folk[id] === 'kept');
/** After three Rounds the Forge-master asks for fuel. */
export const fireDue = (p: Profile) => p.chapter === 'earlyWinter' && !p.fire && (winterRounds(p) >= 3 || seen(p, 'boss:earlyWinter'));
export function chooseFire(p: Profile, f: 'fed' | 'refused') {
  p.fire = f; p.fireRound = winterRounds(p);
  if (f === 'refused') return;
  const kept = keptAll(p);
  for (const id of kept) p.folk[id] = 'burnt';
  p.branch = !kept.length;
  giveBackClosed(p);
}
/** The Winter King offers after a Fall, once he has spoken to you: first what you have not heard, then once more what you turned down. */
export function giftDue(p: Profile): GiftId | null {
  if (p.chapter !== 'earlyWinter' || !p.fell || winterWon(p) || !seen(p, 'voice')) return null;
  if (winterRounds(p) < p.giftRound + 1) return null;
  // Each of them once, and then one more time for the first you said no to.
  const all = Object.keys(WINTER.gifts) as GiftId[];
  return all.find((g) => !p.giftAsked.includes(g)) ?? (p.giftAsked.length === all.length ? all.find((g) => !p.gifts.includes(g)) ?? null : null);
}
export function answerGift(p: Profile, g: GiftId, yes: boolean) {
  p.giftAsked.push(g); p.giftRound = winterRounds(p);
  if (yes && !p.gifts.includes(g)) p.gifts.push(g);
  giveBackClosed(p);
}

// ── A branch of your own ──
/** The Forge-master, or the tree itself, wants Logs, and you have none. There is always one more branch. */
export const CUT = { logs: 4 };
export const canCut = (p: Profile) => p.road !== 'none' && !p.cutNow && p.stance !== 'turned';
export function cutBranch(p: Profile) { if (!canCut(p)) return false; p.cutNow = true; p.cuts++; p.logsHeld += CUT.logs; return true; }

// ── Midwinter ──
export const MEMORIES = 5;
/** How many memories you know at least, after each night in the fog: what you have not found, the Winter King tells you, a few at a time. */
export const TELLS = [0, 0, 2, 4, 5];
/** All five memories found, and he has asked. */
export const offerDue = (p: Profile) => p.chapter === 'midwinter' && !p.stance && p.memories >= MEMORIES;
/** An Ending has been told, and this story rests there until you go back to the choice. */
export const ended = (p: Profile) => p.chapter === 'midwinter' && !!p.stance && !p.finale && !!p.endings.length && p.chaptersWon.includes('midwinter');
export function tellEnding(p: Profile) { if (p.finale) { p.endings = [...p.endings.filter((e) => e !== p.finale), p.finale]; p.finale = ''; } }
/** Talks before he holds out his hand: one after each of the first nights, and the last when you know all of it. */
export const talkDue = (p: Profile): 1 | 2 | 3 | null => {
  if (p.chapter !== 'midwinter' || p.stance) return null;
  if (offerDue(p)) return seen(p, 'talk:3') ? null : 3;
  const n = p.chapterRounds.midwinter ?? 0;
  return n >= 1 && !seen(p, 'talk:1') ? 1 : n >= 2 && seen(p, 'told:3') && !seen(p, 'talk:2') ? 2 : null; // he says "I" from here on, so not before you have heard most of it
};
/** Back to his hand, or to the last fight on the side where you stood. Everything you learned stays. */
export function goBack(p: Profile, to: 'hand' | 'fight') {
  p.chapter = 'midwinter'; p.finale = ''; p.tries = 0;
  p.chaptersWon = p.chaptersWon.filter((c) => c !== 'midwinter');
  delete p.quests.king; delete p.quests.turn;
  if (to === 'fight') return;
  p.stance = ''; p.talks = p.talks.slice(0, 2); p.seen = p.seen.filter((s) => s !== 'talk:3');
}

/** Dev: a story that has just won Early Winter; or further: 'stand' and 'turned' have every memory, and have chosen. */
export function devMidwinter(road: 'iron' | 'natural', folk: 'rest' | 'kept', fire: 'fed' | 'refused', stance: Stance | 'search' = 'search'): Profile {
  const p = devWinter(road, folk);
  Object.assign(p.skills, { brighter: 9, roots: 9, quick: 7, wider: 5, gather: 3, quills: 7, keen: 3, coats: 1, stout: 2, steady: 2, loop: 1, kindling: 1, ...(road === 'iron' ? { ironBand: 7, rebelcamp: 3, hammers: 3, engine: 2 } : { oldwood: 6, saplings: 2, swarm: 3, honey: 2 }), ...(fire === 'fed' ? { sunfire: 1, wildfire: 2 } : { heartwood: 2 }) });
  Object.assign(p, { rings: 3200, logsHeld: 12, amberBank: 4, rounds: 32, chapter: 'earlyWinter', chaptersWon: ['grove', 'autumn', 'earlyWinter'], visited: ['grove', 'autumn', 'earlyWinter'], chapterRounds: { grove: 11, autumn: 10, earlyWinter: 11 } });
  p.chapter = 'earlyWinter';
  chooseFire(p, fire); p.fireRound = 3;
  p.gifts = folk === 'kept' ? ['night'] : [];
  p.seen.push('boss:earlyWinter', 'cough', 'names', 'voice', 'truth', 'later', 'mother');
  for (const q of QUESTS) if (q.chapter === 'earlyWinter') p.quests[q.id] = { progress: q.goal, done: true };
  if (stance !== 'search') { travel(p, 'midwinter'); p.memories = MEMORIES; p.seen.push('told:5', 'talk:1', 'talk:2', 'talk:3', 'midwinter'); p.stance = stance; p.chapterRounds.midwinter = 3; p.quests.search = { progress: 5, done: true }; }
  return p;
}

/** Dev: a story that has just won Autumn: Early Winter is next. */
export function devWinter(road: 'iron' | 'natural', folk: 'rest' | 'kept'): Profile {
  const p = devAutumn(road);
  Object.assign(p.skills, { brighter: 6, roots: 6, quick: 5, wider: 4, gather: 4, family: 3, quills: 4, keen: 3, trail: 2, regrow: 3, burrow: 1, mirror: 1, warmth: 1, ...(road === 'iron' ? { ironBand: 6, rebelcamp: 2, hammers: 2, lens: 1 } : { hive: 1, swarm: 3, queen: 1, oldwood: 4, fox: 1 }) });
  Object.assign(p, { rings: 900, logsHeld: 14, amberBank: 2, digsTotal: 36, chapter: 'autumn', chaptersWon: ['grove', 'autumn'], visited: ['grove', 'autumn'], rounds: 21, chapterRounds: { grove: 11, autumn: 10 }, frostUses: 6 });
  for (const id of ['halvar', 'signe', 'lykt', 'hild'] as const) { p.folk[id] = folk; p.seen.push('met:' + id, 'cast:' + id); }
  p.seen.push('boss:autumn', 'forgeVisit', 'cast:frost', 'said:warm'); p.deeds.astray = 3;
  for (const q of QUESTS) if (q.chapter === 'autumn') p.quests[q.id] = { progress: q.goal, done: true };
  return p;
}

/** Dev: a story that has just reached Autumn, about as strong as a player who won Late Summer in eleven Rounds. */
export function devAutumn(road: 'iron' | 'natural'): Profile {
  const p = newProfile();
  const common = { brighter: 4, roots: 4, quick: 3, hedgehogs: 1, wider: 3, swift: 3, quills: 3, gather: 2, keen: 2, fastdig: 3, trail: 1, bramble: 2, regrow: 2 };
  Object.assign(p, {
    rings: 480, digUnlocked: true, amberBank: 2, logsHeld: 8, logsAway: 4, amberKnown: ['gold', 'green', 'white'], digsTotal: 14,
    skills: road === 'iron' ? { ...common, ironBand: 4, rebelcamp: 1, family: 2 } : { ...common, hive: 1, swarm: 2, oldwood: 3, grasp: 2, family: 3 },
    log: { woodcutter: 700, hound: 90, foreman: 30 }, deeds: { lamps: 5, hedgehogDamage: 2000 },
    chaptersWon: ['grove'], rounds: 11, chapterRounds: { grove: 11 }, bestTimes: { grove: 190 }, road, roadRound: 4, blue: 'took',
    seen: ['banked', 'bee', 'rebellionFails', 'boss:grove'],
  });
  for (const q of QUESTS) if (q.chapter === 'grove') p.quests[q.id] = { progress: q.goal, done: true };
  return p;
}
