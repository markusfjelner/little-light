export type DamageType = 'light' | 'cut' | 'crush';
export type EnemyClass = 'common' | 'swarm' | 'armored';
export type UnitId = 'hedgehog';
export type BuildingId = 'burrow';
export type DiscoveryId = 'burrow' | 'warmStone' | 'woodcutterMap';

/** How much each kind of damage hurts each kind of enemy. */
export const DAMAGE_MATRIX: Record<DamageType, Record<EnemyClass, number>> = {
  light: { common: 1.0, swarm: 1.3, armored: 0.6 },
  cut: { common: 1.0, swarm: 1.2, armored: 0.4 },
  crush: { common: 1.0, swarm: 0.8, armored: 1.8 },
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
  rings: number; // growth rings (XP) when defeated
  vsHedgehog: number; // damage multiplier against hedgehogs (axes are bad news, teeth are not)
  boss?: boolean;
}

export interface UnitStats {
  hp: number;
  damage: number;
  attackInterval: number;
  speed: number;
  guard: number;
  thorns: number; // damage dealt back to anything that bites it
  radius: number;
  damageType: DamageType;
}

/** A stream of enemies: from `from` seconds, `perSecond` (growing by `growth` each second). */
export interface SpawnStream {
  enemy: string;
  from: number;
  perSecond: number;
  growth: number;
  max: number;
  pack?: number; // arrive in groups of this size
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
  openers: number[]; // the first single enemies (seconds)
  streams: SpawnStream[];
  newCurrency?: string;
  newAlly?: string;
  mapRule?: string;
  bossTrick?: string;
}

export interface RunConfig {
  light: { radius: number; damage: number; interval: number; speed: number; burnChance: number; burnDps: number; wildfire: boolean; pulseEvery: number };
  tree: { maxHp: number; thorns: number };
  hedgehog: UnitStats & { start: number };
  burrow: boolean;
  digTime: number;
  digSpots: number;
}
