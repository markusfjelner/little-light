export type DamageType = 'warmth' | 'cut' | 'crush';
export type EnemyClass = 'common' | 'swarm' | 'armored' | 'spirit';
export type CurrencyId = 'xp' | 'bread' | 'amber' | 'iron' | 'frost';
export type UnitId = 'hedgehog' | 'badger' | 'owl';
export type BuildingId = 'burrow' | 'bakery' | 'sett' | 'shrine' | 'nest';
export type DiscoveryId = 'owlFeather' | 'warmStone' | 'woodcutterMap';

export const DAMAGE_MATRIX: Record<DamageType, Record<EnemyClass, number>> = {
  warmth: { common: 1.0, swarm: 1.5, armored: 0.8, spirit: 2.0 },
  cut: { common: 1.2, swarm: 1.0, armored: 0.5, spirit: 0.25 },
  crush: { common: 1.0, swarm: 0.75, armored: 1.75, spirit: 0.25 },
};

export interface EnemyDef {
  id: string;
  name: string;
  cls: EnemyClass;
  hp: number;
  speed: number; // px/s
  radius: number;
  damage: number; // per hit
  attackInterval: number; // s
  xp: number;
  bread: number;
  boss?: boolean;
  blurb: string;
}

export interface UnitStats {
  hp: number;
  damage: number;
  attackInterval: number;
  range: number; // attack reach beyond contact
  speed: number;
  guard: number; // how far from the tree it will chase
  damageType: DamageType;
  radius: number;
}

export interface WaveDef {
  at: number; // seconds into the round
  enemy: string;
  count: number;
  over: number; // spread spawns over this many seconds
}

export interface ChapterDef {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  playable: boolean;
  season: string;
  intro: string;
  outro?: string;
  teaser: string; // shown on the journey screen before it is reached
  enemies: string[];
  boss: string;
  bossTrick: string;
  newCurrency?: CurrencyId | string;
  newAlly?: string;
  mapRule?: string;
  waves: WaveDef[];
  bossAt: number;
  digSpotsPerRound: number;
  palette: { ground: string; ground2: string; accent: string; leaf: string[]; edge: string };
}

/** Everything a battle needs, compiled from the save file + this round's purchases. */
export interface RunConfig {
  circle: {
    radius: number;
    tickDamage: number;
    tickInterval: number;
    speed: number;
    burnChance: number;
    burnDps: number;
    burnDuration: number;
    wildfire: boolean;
    pulseEvery: number; // 0 = none; every N ticks the tick deals triple damage
  };
  tree: { maxHp: number; regen: number };
  units: Record<UnitId, UnitStats & { unlocked: boolean }>;
  warmBonus: number; // extra damage for units inside the light
  markBonus: number;
  fireQuills: boolean;
  start: Record<UnitId, number>;
  buildings: BuildingId[];
  bramble: number; // slow factor near the tree, 0..1
  rewards: { xpMul: number; breadMul: number; glimmerChance: number; digTime: number };
  bakeryBread: number;
  shrineDamage: number;
}
