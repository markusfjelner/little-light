export type DamageType = 'light' | 'cut' | 'crush' | 'sting';
export type EnemyClass = 'common' | 'swarm' | 'armored' | 'helmet' | 'spirit';
export type UnitKind = 'hedgehog' | 'bee' | 'fox' | 'risen';
export type AmberKind = 'gold' | 'green' | 'white' | 'blue';

/** How much each kind of damage hurts each kind of enemy. */
export const DAMAGE_MATRIX: Record<DamageType, Record<EnemyClass, number>> = {
  light: { common: 1.0, swarm: 1.0, armored: 0.5, helmet: 0, spirit: 1.5 },
  cut: { common: 1.0, swarm: 1.0, armored: 0.45, helmet: 1.0, spirit: 0.2 },
  crush: { common: 1.0, swarm: 0.8, armored: 1.8, helmet: 1.4, spirit: 0.2 },
  sting: { common: 0.8, swarm: 1.6, armored: 0.3, helmet: 0.7, spirit: 0.1 },
};

export interface EnemyDef {
  id: string;
  name: string;
  cls: EnemyClass;
  hp: number;
  speed: number; // ground units per second
  radius: number;
  damage: number;
  attackInterval: number;
  rings: number; // growth rings when driven off
  vsHedgehog: number; // damage multiplier against hedgehogs and foxes
  skittish?: boolean; // jumps out of the light
  thrower?: number; // stops this far from the tree and throws axes
  freezes?: boolean; // touching an ally freezes it
  floats?: boolean; // drawn above the ground
  boss?: boolean;
  barrows?: boolean; // comes out of the barrows (the Barrow Folk's Home)
  digger?: boolean; // a Barrow-walker: goes for Dig spots, carries the Amber home
  lures?: boolean; // a Barrow light: lures Friends away
}

/** A stream of enemies from `from` seconds, `perSecond` growing by `growth` each second. */
export interface SpawnStream {
  enemy: string;
  from: number;
  perSecond: number;
  growth: number;
  max: number;
  pack?: number; // arrive in loose groups of this size, split over two directions
  when?: string[]; // only if Late Summer ended one of these ways ('none': not chosen yet)
}

export interface BossPlan {
  every: number; // seconds between calls (horn, wail)
  waves: string[][]; // what is called in, one list per phase (phase 1, 2, 3)
  elite: string; // one more of these joins every call: 1 at the first call, 2 at the second…
}

export interface ChapterDef {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  season: string;
  playable: boolean;
  teaser: string;
  boss: string;
  bossAt: number;
  openers: string[]; // the first single enemies, one a second
  streams: SpawnStream[];
  plan: BossPlan;
  /** Frozen channels: enemies on them slide in much faster. Polylines on the ground plane. */
  channels?: [number, number][][];
  fog?: boolean; // enemies far from the tree are hidden unless the light is near
  home?: 'barrows'; // a Faction Home drawn on this Chapter's Grove
  autumn?: boolean; // autumn colours: orange crown, falling leaves
  /** Later chapters make everything tougher, since the skill tree carries over. */
  scale?: { hp: number; damage: number; rings: number };
}

export interface RunConfig {
  light: {
    radius: number; damage: number; interval: number; speed: number;
    sunburnChance: number; sunburnDps: number; sunburnSpread: number;
    trail: number; pull: number;
    mirror: number; // size of the mirror light across the tree, as a share of yours (0 = none)
    pierce: number; // how much of the light gets past helmets (0 = none)
    reveal: number; // how far the light reveals through fog, as a share of its size
  };
  tree: {
    maxHp: number; thorns: number; ironThorns: boolean; regen: number; // ironThorns: unused since v8 (now Iron Spikes)
    bramble: number; axeGuard: number;
    band: number; // Iron Band: share of every blow the iron takes
    spikes: number; // Iron Spikes: crushing damage back at whoever strikes the tree
  };
  hedgehog: { start: number; hp: number; damage: number; interval: number; speed: number };
  burrow: number; // seconds between hedgehogs from the burrow (0 = closed)
  bees: { count: number; damage: number; queen: boolean };
  fox: { count: number; damage: number };
  warmAllies: boolean; // allies near the light cannot be frozen
  digTime: number;
  camp: number; // how big the Ironworks camp is: 0 tents, 1 log yard, 2 sawmill, 3 works
  campGone: boolean;
  tap: number; // the Tap's level: 3 Logs a Round each
  groveEnding: string; // how Late Summer ended: drive | forge | jarl | none
  riseChance: number; // chance a driven-off woodcutter rises again (Autumn)
  friendRise: number; // the Wakeful's Deal: chance a driven-off enemy rises to fight for you
  barrows: number; // how far the barrows have woken: 0..3 // driven out at the end of Chapter I: no woodcutters from the camp
  digChance: number; // chance that a glowing spot appears, rolled every DIG_EVERY seconds (0 = digging not found yet)
  amber: AmberKind[];
}
