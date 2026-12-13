import { SKILLS, skillById, type SkillDef } from '../data/skills';
import { SHOP, SHOP_BASE, type ShopItem } from '../data/shop';
import { QUESTS, type QuestDef, type RoundStats } from '../data/quests';
import { CHAPTERS } from '../data/chapters';
import type { DiscoveryId, RunConfig } from '../data/types';

export interface Profile {
  v: 2;
  rings: number; // growth rings: the permanent currency (XP)
  offerings: number; // spend before the next round, then they spoil
  income: number; // extra offerings per round from quests
  offeringsUnlocked: boolean;
  digUnlocked: boolean;
  discoveries: DiscoveryId[];
  skills: Record<string, number>;
  quests: Record<string, { progress: number; done: boolean }>;
  chapter: string;
  chaptersWon: string[];
  rounds: number;
  bestTime: number;
  seen: string[]; // story beats and hints already shown
  sound: boolean;
}

export function newProfile(): Profile {
  return {
    v: 2, rings: 0, offerings: 0, income: 0, offeringsUnlocked: false, digUnlocked: false,
    discoveries: [], skills: {}, quests: {}, chapter: 'grove', chaptersWon: [],
    rounds: 0, bestTime: 0, seen: [], sound: true,
  };
}

const KEY = 'guardian-tree-save-v2';
export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...newProfile(), ...JSON.parse(raw) };
  } catch { /* storage unavailable */ }
  return newProfile();
}
export function saveProfile(p: Profile) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* ignore */ } }
export function resetProfile() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }

export const level = (p: Profile, id: string) => p.skills[id] ?? 0;
export const seen = (p: Profile, beat: string) => p.seen.includes(beat);
export const markSeen = (p: Profile, beat: string) => { if (!seen(p, beat)) p.seen.push(beat); };

// ── Skills: the tree reveals new skills as you learn ──
export type SkillState = 'hidden' | 'available' | 'owned';
export function skillState(p: Profile, s: SkillDef): SkillState {
  if (level(p, s.id) >= s.maxLevel) return 'owned';
  if (s.parent && level(p, s.parent.skill) < s.parent.level) return 'hidden';
  if (s.revealedBy === 'offerings' && !p.offeringsUnlocked) return 'hidden';
  if (s.revealedBy && s.revealedBy !== 'offerings' && !p.discoveries.includes(s.revealedBy)) return 'hidden';
  return 'available';
}
export const visibleSkills = (p: Profile) => SKILLS.filter((s) => skillState(p, s) !== 'hidden');
export const affordableSkills = (p: Profile) =>
  SKILLS.filter((s) => skillState(p, s) === 'available' && s.cost(level(p, s.id) + 1) <= p.rings);

export function buySkill(p: Profile, id: string): boolean {
  const s = skillById(id);
  if (skillState(p, s) !== 'available') return false;
  const c = s.cost(level(p, id) + 1);
  if (c > p.rings) return false;
  p.rings -= c;
  p.skills[id] = level(p, id) + 1;
  return true;
}

// ── Shop ──
export function shopItems(p: Profile): ShopItem[] {
  if (!p.offeringsUnlocked) return [];
  const ids = new Set(SHOP_BASE);
  for (const s of SKILLS) if (s.shopItem && level(p, s.id) > 0) ids.add(s.shopItem);
  return SHOP.filter((i) => ids.has(i.id));
}

export function offeringsPerRound(p: Profile, timeSurvived: number) {
  if (!p.offeringsUnlocked) return 0;
  return 10 + p.income + 4 * level(p, 'friends') + Math.floor(timeSurvived / 15);
}

// ── Quests: one at a time ──
export function currentQuest(p: Profile): QuestDef | undefined {
  if (p.rounds < 1) return undefined;
  return QUESTS.find((q) => {
    if (p.quests[q.id]?.done) return false;
    if (q.needs?.skill && level(p, q.needs.skill) < 1) return false;
    if (q.needs?.quest && !p.quests[q.needs.quest]?.done) return false;
    return true;
  });
}

// ── What a battle needs ──
export function compileConfig(p: Profile, buys: Record<string, number>): RunConfig {
  const cfg: RunConfig = {
    light: { radius: 70, damage: 5, interval: 0.4, speed: 540, burnChance: 0, burnDps: 0, wildfire: false, pulseEvery: 0 },
    tree: { maxHp: 85, thorns: 0 },
    hedgehog: { hp: 40, damage: 5, attackInterval: 0.7, speed: 85, guard: 240, thorns: 2, radius: 12, damageType: 'cut', start: 0 },
    burrow: false,
    digTime: 2.5,
    digSpots: p.digUnlocked ? 1 : 0,
  };
  for (const s of SKILLS) { const l = level(p, s.id); if (l > 0) s.apply(cfg, l); }
  for (const item of shopItems(p)) { const n = buys[item.id] ?? 0; if (n > 0) item.apply(cfg, n); }
  return cfg;
}

// ── After a round ──
export interface RoundSummary {
  won: boolean;
  stats: RoundStats;
  rings: number;
  offerings: number;
  newBest: boolean;
  questDone?: QuestDef;
  discoveries: DiscoveryId[];
  chapterWon: boolean;
}

export function applyRound(p: Profile, s: RoundStats, won: boolean): RoundSummary {
  const sum: RoundSummary = { won, stats: s, rings: s.rings, offerings: 0, newBest: false, discoveries: [], chapterWon: false };
  const q = currentQuest(p); // the quest that was active during this round
  p.rounds++;
  if (s.time > p.bestTime + 0.5 && p.rounds > 1) sum.newBest = true;
  p.bestTime = Math.max(p.bestTime, s.time);

  for (let i = 0; i < s.digs; i++) {
    if (!p.discoveries.includes('burrow')) { p.discoveries.push('burrow'); sum.discoveries.push('burrow'); }
    else sum.rings += 10;
  }

  if (q) {
    const st = (p.quests[q.id] ??= { progress: 0, done: false });
    const v = q.track(s);
    st.progress = Math.min(q.goal, q.mode === 'round' ? Math.max(st.progress, v) : st.progress + v);
    if (st.progress >= q.goal) {
      st.done = true;
      sum.questDone = q;
      const r = q.reward;
      if (r.unlock === 'offerings') p.offeringsUnlocked = true;
      if (r.unlock === 'dig') p.digUnlocked = true;
      if (r.income) p.income += r.income;
      if (r.rings) sum.rings += r.rings;
      if (r.skill) p.skills[r.skill] = Math.min(skillById(r.skill).maxLevel, level(p, r.skill) + 1);
    }
  }

  if (won && !p.chaptersWon.includes(p.chapter)) { p.chaptersWon.push(p.chapter); sum.chapterWon = true; }
  p.rings += sum.rings;
  sum.offerings = offeringsPerRound(p, s.time);
  p.offerings = sum.offerings; // last round's leftovers spoil
  return sum;
}

export const currentChapter = (p: Profile) => CHAPTERS.find((c) => c.id === p.chapter)!;
