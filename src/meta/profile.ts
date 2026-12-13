import { UNITS } from '../data/units';
import { SKILLS, skillById, type Cost, type SkillDef } from '../data/skills';
import { SHOP, type ShopItem } from '../data/shop';
import { QUESTS, questById, DISCOVERY_ORDER, type QuestDef, type RoundStats } from '../data/quests';
import { CHAPTERS } from '../data/chapters';
import type { DiscoveryId, RunConfig, UnitId } from '../data/types';

export interface Profile {
  v: 1;
  xp: number;
  amber: number;
  iron: number;
  bread: number; // spendable before the next round only
  found: { amber: boolean; iron: boolean };
  discoveries: DiscoveryId[];
  skills: Record<string, number>;
  quests: Record<string, { progress: number; done: boolean }>;
  chapter: string;
  chaptersWon: string[];
  rounds: number;
  wins: number;
  bestProgress: number;
  seenIntro: boolean;
  sound: boolean;
  lastBuy: Record<string, number>;
}

export function newProfile(): Profile {
  return {
    v: 1, xp: 0, amber: 0, iron: 0, bread: 16,
    found: { amber: false, iron: false }, discoveries: [], skills: {}, quests: {},
    chapter: 'emberGrove', chaptersWon: [], rounds: 0, wins: 0, bestProgress: 0,
    seenIntro: false, sound: true, lastBuy: {},
  };
}

const KEY = 'hearth-tree-save-v1';
export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...newProfile(), ...JSON.parse(raw) };
  } catch { /* storage unavailable */ }
  return newProfile();
}
export function saveProfile(p: Profile) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* ignore */ }
}
export function resetProfile() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

// ── Skills ──
export const level = (p: Profile, id: string) => p.skills[id] ?? 0;

export type SkillState = 'owned' | 'available' | 'locked' | 'teaser' | 'hidden';

export function skillState(p: Profile, s: SkillDef): SkillState {
  if (s.branch === 'amber' && !p.found.amber) return 'hidden';
  if (s.branch === 'iron' && !p.found.iron) return 'hidden';
  if (s.requiresChapter && !p.chaptersWon.length) return 'teaser';
  if (s.requiresChapter) return 'teaser'; // chapter II is not playable yet
  if (level(p, s.id) >= s.maxLevel) return 'owned';
  if (s.requiresDiscovery && !p.discoveries.includes(s.requiresDiscovery)) return 'locked';
  if (s.requires?.some((r) => level(p, r.skill) < (r.level ?? 1))) return 'locked';
  return 'available';
}

export function canAfford(p: Profile, c: Cost) {
  return (c.xp ?? 0) <= p.xp && (c.amber ?? 0) <= p.amber && (c.iron ?? 0) <= p.iron;
}

export function buySkill(p: Profile, id: string): boolean {
  const s = skillById(id);
  if (skillState(p, s) !== 'available') return false;
  const c = s.cost(level(p, id) + 1);
  if (!canAfford(p, c)) return false;
  p.xp -= c.xp ?? 0; p.amber -= c.amber ?? 0; p.iron -= c.iron ?? 0;
  p.skills[id] = level(p, id) + 1;
  return true;
}

// ── Quests ──
export function questUnlocked(p: Profile, q: QuestDef) {
  const u = q.unlockedBy;
  if (u === 'start') return true;
  if ('skill' in u) return level(p, u.skill) > 0;
  if ('discovery' in u) return p.discoveries.includes(u.discovery);
  return !!p.quests[u.quest]?.done;
}
export const activeQuests = (p: Profile) => QUESTS.filter((q) => questUnlocked(p, q) && !p.quests[q.id]?.done);

// ── Shop ──
export function shopAvailable(p: Profile, item: ShopItem) {
  if (item.needs?.unit === 'badger' && !level(p, 'badgers')) return false;
  if (item.needs?.unit === 'owl' && !level(p, 'owls')) return false;
  if (item.needs?.quest && !p.quests[item.needs.quest]?.done) return false;
  return true;
}

// ── Compile what a battle needs ──
export function compileConfig(p: Profile, buys: Record<string, number>): RunConfig {
  const units = {} as RunConfig['units'];
  for (const id of Object.keys(UNITS) as UnitId[]) units[id] = { ...UNITS[id].base, unlocked: id === 'hedgehog' };
  const cfg: RunConfig = {
    circle: { radius: 62, tickDamage: 4.5, tickInterval: 0.5, speed: 460, burnChance: 0, burnDps: 0, burnDuration: 3, wildfire: false, pulseEvery: 0 },
    tree: { maxHp: 200, regen: 0 },
    units, warmBonus: 0.25, markBonus: 0.25, fireQuills: false,
    start: { hedgehog: 2, badger: 0, owl: 0 },
    buildings: [], bramble: 0,
    rewards: { xpMul: 1, breadMul: 1, glimmerChance: 0.015, digTime: 3 },
    bakeryBread: 0, shrineDamage: 0,
  };
  for (const s of SKILLS) {
    const l = level(p, s.id);
    if (l > 0) s.apply(cfg, l);
  }
  for (const item of SHOP) {
    const n = buys[item.id] ?? 0;
    if (n > 0 && shopAvailable(p, item)) item.apply(cfg, n);
  }
  return cfg;
}

export function nextDiscovery(p: Profile): DiscoveryId | undefined {
  return DISCOVERY_ORDER.find((d) => !p.discoveries.includes(d));
}

// ── After a round ──
export interface RoundSummary {
  won: boolean;
  stats: RoundStats;
  xp: number;
  bread: number;
  amber: number;
  iron: number;
  questsDone: { name: string; reward: string }[];
  discoveries: DiscoveryId[];
  newCurrencies: string[];
  chapterWon: boolean;
  newBest: boolean;
}

export function applyRound(p: Profile, s: RoundStats, won: boolean): RoundSummary {
  const sum: RoundSummary = {
    won, stats: s, xp: s.xp, bread: Math.floor(s.bread), amber: s.amber, iron: s.iron,
    questsDone: [], discoveries: [], newCurrencies: [], chapterWon: false, newBest: false,
  };
  p.rounds++;
  if (s.progress > p.bestProgress) { p.bestProgress = s.progress; sum.newBest = true; }

  // Digs: discoveries in order, then XP.
  for (let i = 0; i < s.digs; i++) {
    const d = nextDiscovery(p);
    if (d) { p.discoveries.push(d); sum.discoveries.push(d); }
    else { sum.xp += 30; if (p.found.amber) sum.amber += 1; }
  }

  // Quests (progress before applying rewards, so new quests start fresh next round).
  for (const q of activeQuests(p)) {
    const st = (p.quests[q.id] ??= { progress: 0, done: false });
    st.progress = Math.min(q.goal, st.progress + q.track(s));
    if (st.progress >= q.goal) {
      st.done = true;
      sum.questsDone.push({ name: q.name, reward: q.reward.text });
      sum.xp += q.reward.xp ?? 0;
      sum.amber += q.reward.amber ?? 0;
      if (q.reward.skill) {
        const sk = skillById(q.reward.skill);
        p.skills[sk.id] = Math.min(sk.maxLevel, level(p, sk.id) + 1);
      }
    }
  }

  if (won) {
    p.wins++;
    if (!p.chaptersWon.includes(p.chapter)) {
      p.chaptersWon.push(p.chapter);
      sum.chapterWon = true;
    }
  }
  if (sum.amber > 0 && !p.found.amber) { p.found.amber = true; sum.newCurrencies.push('Amber'); }
  if (sum.iron > 0 && !p.found.iron) { p.found.iron = true; sum.newCurrencies.push('Iron'); }

  p.xp += sum.xp;
  p.amber += sum.amber;
  p.iron += sum.iron;
  p.bread = sum.bread; // last round's leftovers spoil
  return sum;
}

export const currentChapter = (p: Profile) => CHAPTERS.find((c) => c.id === p.chapter)!;
export { questById };
