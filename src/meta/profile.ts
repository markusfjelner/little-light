import { SKILLS, skillById, type SkillDef } from '../data/skills';
import { QUESTS, AMBER, AMBER_MAX, AMBER_VALUE, AMBER_WEIGHT, type QuestDef, type RoundStats } from '../data/quests';
import { CHAPTERS } from '../data/chapters';
import { LOGS, milestoneText } from '../data/logs';
import { campLevel } from '../data/ironworks';
import { DEALS, dealById, type AutumnEnding, type DealDef, type FactionId, type GroveEnding } from '../data/deals';
import { activeSlot, clearSlot, readSlot, writeSlot } from './slots';
import type { AmberKind, RunConfig } from '../data/types';

export interface Profile {
  v: 4;
  rings: number; // growth rings: the only currency
  digUnlocked: boolean;
  amber: AmberKind[]; // pieces you start the next round with (only from an old save; new rounds start empty)
  amberBank: number;
  logsHeld: number; // Logs picked up: the tree's own wood, kept with no use yet
  logsAway: number; // Logs the Ironworks got home: the camp grows from them // unused amber turns into this when a fight ends; it buys the big skills
  bought: string[]; // skills learned since the last round, for the play log
  savedAt?: number;
  amberKnown: AmberKind[];
  digsTotal: number;
  skills: Record<string, number>;
  log: Record<string, number>; // enemies driven off, all time
  quests: Record<string, { progress: number; done: boolean }>;
  chapter: string;
  chaptersWon: string[];
  visited: string[]; // chapters you have played in
  rounds: number;
  bestTime: number; // old saves: best of any Chapter (moved into bestTimes)
  bestTimes: Record<string, number>; // how long the tree stood at best, per Chapter
  seen: string[];
  sound: boolean;
  deals: Record<string, 'yes' | 'no'>; // Deals answered (spikes: given by the Chapter I ending)
  dealRound: number; // the Round when the last Deal was answered
  standing: Record<FactionId, number>; // see standingWord()
  endings: Record<string, string>; // how each Chapter ended (grove: drive | forge | jarl)
  campGone: boolean; // the Ironworks were driven out
  lastLogsPicked: number; // Logs picked up in the last Round
  amberAway: number; // Amber the Barrow-walkers got home: the barrows wake from it
}

export function newProfile(): Profile {
  return {
    v: 4, rings: 0, digUnlocked: false, amber: [], amberBank: 0, logsHeld: 0, logsAway: 0, bought: [], amberKnown: [], digsTotal: 0, skills: {}, log: {}, quests: {},
    chapter: 'grove', chaptersWon: [], visited: ['grove'], rounds: 0, bestTime: 0, bestTimes: {}, seen: [], sound: true,
    deals: {}, dealRound: 0, standing: { ironworks: 0, winter: 0, barrow: 0 }, endings: {}, campGone: false, lastLogsPicked: 0, amberAway: 0,
  };
}

export function loadProfile(): Profile {
  try {
    const raw = readSlot(activeSlot());
    if (raw) {
      const p: Profile = { ...newProfile(), ...JSON.parse(raw) };
      // v9: the Frostmarsh is retired; Chapter II is Autumn.
      const fm = (id: string) => (id === 'frostmarsh' ? 'autumn' : id);
      p.chapter = fm(p.chapter); p.visited = [...new Set(p.visited.map(fm))]; p.chaptersWon = [...new Set(p.chaptersWon.map(fm))];
      if (p.bestTimes.frostmarsh !== undefined) { p.bestTimes.autumn = p.bestTimes.frostmarsh; delete p.bestTimes.frostmarsh; }
      p.standing = Object.assign({ ironworks: 0, winter: 0, barrow: 0 }, p.standing);
      // Best times are per Chapter now. An old best time belongs to the Chapter the save is in.
      if (p.bestTime > 0 && !Object.keys(p.bestTimes).length) p.bestTimes = { [p.chapter]: p.bestTime };
      // Skills that no longer exist are refunded.
      for (const id of Object.keys(p.skills)) if (!SKILLS.some((s) => s.id === id)) { p.rings += 100 * p.skills[id]; delete p.skills[id]; }
      return p;
    }
  } catch { /* unavailable */ }
  return newProfile();
}
export function saveProfile(p: Profile) { p.savedAt = Date.now(); writeSlot(activeSlot(), JSON.stringify(p)); }
export function resetProfile() { clearSlot(activeSlot()); }

export const level = (p: Profile, id: string) => p.skills[id] ?? 0;
export const seen = (p: Profile, k: string) => p.seen.includes(k);
export const markSeen = (p: Profile, k: string) => { if (!seen(p, k)) p.seen.push(k); };

// ── Skills ──
/** How far a skill can grow: some grow further in every chapter you reach. */
export const maxLevel = (p: Profile, s: SkillDef) => s.maxLevel + (s.grows ? 2 * (p.visited.length - 1) : 0);

export type SkillState = 'hidden' | 'gated' | 'available' | 'owned';
export function skillState(p: Profile, s: SkillDef): SkillState {
  if (level(p, s.id) >= maxLevel(p, s)) return 'owned';
  if (s.chapter && !p.visited.includes(s.chapter)) return 'hidden';
  if (s.deal && p.deals[s.deal] !== 'yes') return 'hidden';
  // With the Ironworks driven out there is nobody left to pay in Logs: the iron stays as it is.
  if (s.currency === 'logs' && p.campGone) return level(p, s.id) > 0 ? 'owned' : 'hidden';
  if (s.parent && level(p, s.parent.skill) < s.parent.level) return 'hidden';
  if (s.needs === 'dig' && !p.digUnlocked) return 'hidden';
  if (s.gate && (p.log[s.gate.enemy] ?? 0) < s.gate.count) return 'gated';
  return 'available';
}
export const visibleSkills = (p: Profile) => SKILLS.filter((s) => { const st = skillState(p, s); return st === 'available' || st === 'owned'; });
/** What the next level costs: Amber skills cost Amber and Growth Rings; Iron skills cost Logs. */
export function price(p: Profile, s: SkillDef) {
  const l = level(p, s.id) + 1;
  if (s.currency === 'logs') return { amber: 0, rings: 0, logs: s.cost(l) };
  return s.currency === 'amber' ? { amber: s.cost(l), rings: s.ringCost?.(l) ?? 0, logs: 0 } : { amber: 0, rings: s.cost(l), logs: 0 };
}
export function canAfford(p: Profile, s: SkillDef) { const c = price(p, s); return c.amber <= p.amberBank && c.rings <= p.rings && c.logs <= p.logsHeld; }
export const affordableSkills = (p: Profile) => SKILLS.filter((s) => skillState(p, s) === 'available' && canAfford(p, s));
export const bestTime = (p: Profile, chapter = p.chapter) => p.bestTimes[chapter] ?? 0;
/** How far the barrows have woken, from the Amber the Barrow-walkers got home. */
export const BARROWS = { levels: [0, 3, 8, 15] };
export const barrowLevel = (away: number) => BARROWS.levels.filter((n) => away >= n).length - 1;

export function buySkill(p: Profile, id: string) {
  const s = skillById(id);
  if (skillState(p, s) !== 'available') return false;
  if (!canAfford(p, s)) return false;
  const c = price(p, s);
  p.amberBank -= c.amber; p.rings -= c.rings;
  // Logs go to the Forge-master: they count as Logs got home, so the camp grows.
  p.logsHeld -= c.logs; p.logsAway += c.logs;
  p.skills[id] = level(p, id) + 1;
  p.bought.push(`${id}${p.skills[id]}`);
  return true;
}

// ── Tasks: one at a time ──
export function currentQuest(p: Profile): QuestDef | undefined {
  if (p.rounds < 1) return undefined;
  return QUESTS.find((q) => q.chapter === p.chapter && !p.quests[q.id]?.done);
}

/** The config as it would be with one skill at another level (for "before → after"). */
export function configAt(p: Profile, id: string, lvl: number): RunConfig {
  return compileConfig({ ...p, skills: { ...p.skills, [id]: lvl } });
}

// ── What a battle needs ──
export function compileConfig(p: Profile): RunConfig {
  const cfg: RunConfig = {
    light: { radius: 52, damage: 6, interval: 0.55, speed: 470, sunburnChance: 0, sunburnDps: 0, sunburnSpread: 0, trail: 0, pull: 0, mirror: 0, pierce: 0, reveal: 2.2 },
    tree: { maxHp: 80, thorns: 0, ironThorns: false, regen: 0, bramble: 0, axeGuard: 0, band: 0, spikes: 0 },
    hedgehog: { start: 0, hp: 40, damage: 6, interval: 0.7, speed: 85 },
    burrow: 0,
    bees: { count: 0, damage: 3, queen: false },
    fox: { count: 0, damage: 9 },
    warmAllies: false,
    digTime: 2.2,
    camp: p.campGone ? 0 : campLevel(p.logsAway),
    campGone: p.campGone,
    tap: 0,
    groveEnding: p.endings.grove ?? 'none',
    // Whoever digs in the barrows wakes the dead: the Forge-master dug deepest.
    riseChance: ({ forge: 0.3, jarl: 0.05 } as Record<string, number>)[p.endings.grove ?? ''] ?? 0.15,
    friendRise: 0,
    barrows: p.endings.autumn === 'turn' ? 0 : barrowLevel(p.amberAway),
    digChance: p.digUnlocked ? 0.3 : 0,
    amber: [...p.amber],
  };
  // Order matters for a few: Sunburn reads the light's damage, so Brighter comes first (it does, in SKILLS).
  for (const s of SKILLS) { const l = level(p, s.id); if (l > 0) s.apply(cfg, l); }
  return cfg;
}

/** Which kind of amber the next dig gives. New kinds appear as you dig more. */
export function amberFor(digNumber: number, known: AmberKind[], rand: () => number, chapter: string): AmberKind {
  for (const k of Object.keys(AMBER) as AmberKind[]) {
    const a = AMBER[k];
    if (known.includes(k)) continue;
    if (a.chapter ? a.chapter === chapter : digNumber >= a.discoverAt) return k;
  }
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
  questDone?: QuestDef;
  logs: { name: string; count: number; reward: string; page?: string; opens: string[] }[];
  newAmber: AmberKind[];
  chapterWon: boolean;
  banked: number; // amber that went into the store
  campBefore: number;
  campGrew: boolean; // the Ironworks camp reached a new size this round
  tapLogs: number; // Logs from the Tap
  barrowsWoke: boolean; // the barrows woke further this round
}

export function applyRound(p: Profile, s: RoundStats, won: boolean, amberLeft: AmberKind[]): RoundSummary {
  const sum: RoundSummary = { won, stats: s, rings: s.rings, newBest: false, logs: [], newAmber: [], chapterWon: false, banked: 0, campBefore: 0, campGrew: false, tapLogs: 0, barrowsWoke: false };
  const q = currentQuest(p);
  p.rounds++;
  const best = bestTime(p);
  if (s.time > best + 0.5 && best > 0) sum.newBest = true;
  if (!won) p.bestTimes[p.chapter] = Math.max(best, s.time);
  p.digsTotal += s.digs;
  for (const k of s.amberFound) if (!p.amberKnown.includes(k)) { p.amberKnown.push(k); sum.newAmber.push(k); }
  // Logs: the ones picked up are kept; the ones that got away make the camp grow.
  sum.campBefore = campLevel(p.logsAway);
  p.logsHeld += s.logsPicked;
  p.lastLogsPicked = s.logsPicked;
  p.logsAway += s.logsAway;
  const bBefore = barrowLevel(p.amberAway);
  p.amberAway += s.amberAway;
  sum.barrowsWoke = barrowLevel(p.amberAway) > bBefore;
  // The Tap: Logs every Round for you, and her share for the camp.
  const tap = level(p, 'tap');
  if (tap && !p.campGone) { sum.tapLogs = 3 * tap; p.logsHeld += sum.tapLogs; p.logsAway += tap; }

  sum.campGrew = !p.campGone && campLevel(p.logsAway) > sum.campBefore;
  // Unused amber goes into the tree's store.
  sum.banked = amberLeft.reduce((t, k) => t + AMBER_VALUE[k], 0);
  p.amberBank += sum.banked;
  p.amber = [];

  // Uggla's Book: milestones give a few rings, a Book page, or (rarely) Amber, and can open buds.
  for (const lg of LOGS) {
    const before = p.log[lg.enemy] ?? 0, after = before + (s.kills[lg.enemy] ?? 0);
    p.log[lg.enemy] = after;
    for (const m of lg.milestones) {
      if (before < m.count && after >= m.count) {
        const opens = SKILLS.filter((k) => k.gate?.enemy === lg.enemy && k.gate.count === m.count).map((k) => k.name);
        sum.logs.push({ name: lg.name, count: m.count, reward: milestoneText(m), page: m.page, opens });
        sum.rings += m.rings ?? 0;
        p.amberBank += m.amber ?? 0;
      }
    }
  }

  if (q) {
    const st = (p.quests[q.id] ??= { progress: 0, done: false });
    const v = q.track(s);
    st.progress = Math.min(q.goal, q.mode === 'round' ? Math.max(st.progress, v) : st.progress + v);
    if (st.progress >= q.goal) {
      st.done = true;
      sum.questDone = q;
      if (q.reward.unlock === 'dig') p.digUnlocked = true;
      sum.rings += q.reward.rings ?? 0;
    }
  }
  // Won: every task left in this Chapter is done, so Uggla does not ask you to meet the Boss you just beat.
  if (won) for (const t of QUESTS.filter((t) => t.chapter === p.chapter && !p.quests[t.id]?.done)) {
    p.quests[t.id] = { progress: t.goal, done: true };
    if (t !== q) sum.rings += t.reward.rings ?? 0;
    sum.questDone = t;
  }
  if (won && !p.chaptersWon.includes(p.chapter)) { p.chaptersWon.push(p.chapter); sum.chapterWon = true; sum.rings += 150; }
  p.rings += sum.rings;
  return sum;
}

export const currentChapter = (p: Profile) => CHAPTERS.find((c) => c.id === p.chapter)!;

// ── Factions: Deals and the Chapter I ending ──
/** The Deal to offer now, if any: only when your Logs can pay for it. */
export function dueDeal(p: Profile): DealDef | undefined {
  const open = (id: string) => { const d = dealById(id); return !p.deals[id] && (d.currency === 'amber' ? p.amberBank : p.logsHeld) >= d.price; };
  // The Wakeful: in Autumn, once you have seen what the Barrow-walkers are after, if you have ◆2 to give.
  if (open('risen') && p.chapter === 'autumn' && p.quests.walkers?.done && !p.endings.autumn) return dealById('risen');
  if (p.campGone || p.endings.grove === 'jarl') return undefined;
  // The Iron Band: once you have met the Iron Jarl (and lost to him).
  // (If you beat the Jarl the first time you meet him, she still comes, once you have given her the camp.)
  if (open('band') && p.quests.meetJarl?.done && (!p.endings.grove || p.endings.grove === 'forge')) return dealById('band');
  // The Tap: she comes back after a Round in which you picked up Logs again, or once she has the camp.
  if (open('tap') && p.deals.band && p.rounds > p.dealRound && (p.lastLogsPicked >= 2 || p.endings.grove === 'forge')) return dealById('tap');
  return undefined;
}
export function answerDeal(p: Profile, id: string, yes: boolean) {
  const d = dealById(id);
  p.deals[id] = yes ? 'yes' : 'no';
  p.dealRound = p.rounds;
  if (!yes) return;
  if (d.currency === 'amber') p.amberBank -= d.price;
  else { p.logsHeld -= d.price; p.logsAway += d.price; }
  p.standing[d.faction] = (p.standing[d.faction] ?? 0) + 1;
  const sk = SKILLS.find((k) => k.deal === id);
  if (sk) p.skills[sk.id] = Math.max(1, level(p, sk.id));
}
/** How Chapter I ends, when the Iron Jarl is beaten for the first time. */
export function chooseGroveEnding(p: Profile, e: GroveEnding) {
  p.endings.grove = e;
  if (e === 'drive') { p.campGone = true; p.standing.ironworks = -1; }
  if (e === 'forge') { p.standing.ironworks += 1; p.deals.spikes = 'yes'; p.skills.spikes = Math.max(1, level(p, 'spikes')); }
  if (e === 'jarl') {
    p.standing.winter += 1;
    // The Winter King's gift: blue amber, from now on in every Chapter, and two pieces in the store.
    if (!p.amberKnown.includes('blue')) p.amberKnown.push('blue');
    p.amberBank += 2;
  }
}
export const offeredDeals = () => DEALS;

/** How Chapter II ends, when the Barrow Queen is beaten for the first time. */
export function chooseAutumnEnding(p: Profile, e: AutumnEnding) {
  p.endings.autumn = e;
  if (e === 'turn') { p.standing.barrow += 1; p.amberAway = 0; } // she sleeps until spring; the barrows close
  if (e === 'wakeful') { p.standing.barrow += 2; p.deals.risen = 'yes'; p.skills.risenFriends = Math.min(3, level(p, 'risenFriends') + 1); }
  if (e === 'winter') { p.standing.winter += 1; if (!p.amberKnown.includes('blue')) p.amberKnown.push('blue'); p.amberBank += 2; }
}
