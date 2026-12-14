export type DamageType = 'light' | 'cut' | 'crush' | 'sting';
export type EnemyClass = 'common' | 'swarm' | 'armored';
export type UnitKind = 'hedgehog' | 'bee';
export type AmberKind = 'gold' | 'green' | 'white';

/** How much each kind of damage hurts each kind of enemy. */
export const DAMAGE_MATRIX: Record<DamageType, Record<EnemyClass, number>> = {
  light: { common: 1.0, swarm: 1.0, armored: 0.5 },
  cut: { common: 1.0, swarm: 1.0, armored: 0.45 },
  crush: { common: 1.0, swarm: 0.8, armored: 1.8 },
  sting: { common: 0.8, swarm: 1.6, armored: 0.3 },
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
  vsHedgehog: number; // damage multiplier against hedgehogs
  skittish?: boolean; // jumps out of the light
  boss?: boolean;
}

/** A stream of enemies from `from` seconds, `perSecond` growing by `growth` each second. */
export interface SpawnStream {
  enemy: string;
  from: number;
  perSecond: number;
  growth: number;
  max: number;
  pack?: number; // arrive in loose groups of this size, split over two directions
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
  openers: number[];
  streams: SpawnStream[];
  horn: { every: number; group: string[] }; // what the boss calls in with his horn
}

export interface RunConfig {
  light: {
    radius: number; damage: number; interval: number; speed: number;
    sunburnChance: number; sunburnDps: number;
    trail: number; // seconds a trail patch keeps shining (0 = no trail)
    pull: number; // how hard enemies are drawn into the light (0 = none)
    twin: number; // size of the second little light, as a share of the first (0 = none)
  };
  tree: { maxHp: number; thorns: number; regen: number; bramble: number };
  hedgehog: { start: number; hp: number; damage: number; interval: number; speed: number; followLight: boolean };
  burrow: boolean;
  bees: { count: number; damage: number; followLight: boolean };
  digTime: number;
  digSpots: number;
  amber: AmberKind[]; // pieces carried into the round
}
