export type DamageType = 'light' | 'cut' | 'crush' | 'sting';
export type EnemyClass = 'common' | 'swarm' | 'armored' | 'helmet' | 'spirit';
export type UnitKind = 'hedgehog' | 'bee' | 'fox' | 'rebel' | 'militia' | 'sapling' | 'engine';
export type AmberKind = 'gold' | 'green' | 'white';
/** Which way Late Summer went: the Forge-master's iron, or the tree's own wood. */
export type Road = 'none' | 'iron' | 'natural';
/** The Sleepless: four people who were dying on the night the Year stood still. */
export type FolkId = 'halvar' | 'signe' | 'lykt' | 'hild';
/** Early Winter: did the Forge-master get fuel for the great fire? */
export type Fire = '' | 'fed' | 'refused';
/** What the Winter King offers. Nothing should be lost: not the tree, not a Friend, not a Spell. */
export type GiftId = 'night' | 'friends' | 'spells';
/** Midwinter: still searching the fog, standing by the tree, or turned on it. */
export type Stance = '' | 'stand' | 'turned';
export type EndingId = 'spring' | 'summer' | 'winter';
/** Spells that are ready every Round: the blue Amber, and a last summer you kept. */
export type LastingId = 'frost' | FolkId;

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
  thrower?: number; // stops this far from the tree (or a burning hearth) and throws
  freezes?: boolean; // touching an ally freezes it
  chills?: number; // breathes out now and then: every Friend this close freezes solid
  numb?: number; // what is left of a Friend's bite
  floats?: boolean; // drawn above the ground
  boss?: boolean;
  folk?: FolkId; // one of the Sleepless: comes out of the hill, looking for one piece of Amber
  villager?: boolean; // comes for firewood: never fights, and nobody can hurt them
  snuffer?: boolean; // goes for the hearths
  shield?: number; // carries a shield of ice this strong: everyone close to it is safe behind it
  breaks?: string; // falls apart into three of these
  snow?: boolean; // made of snow: it does not run, it falls to pieces
  digger?: boolean; // goes for Dig spots, carries the Amber to the frost gate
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
  home?: 'beds'; // the hill with the five doors is drawn on this Chapter's Grove
  frosted?: number; // the Ironworks' men come covered in frost: its thickness, as a share of their health
  digBonus?: number; // Dig spots turn up more often here
  autumn?: boolean; // autumn colours: orange crown, falling leaves
  winter?: boolean; // snow: hearths, creeping cold, and villagers who come for firewood
  midwinter?: boolean; // the longest night: fog from the start, and the Winter King's own snow
  /** Later chapters make everything tougher, since the skill tree carries over. */
  scale?: { hp: number; damage: number; rings: number };
}

export interface RunConfig {
  light: {
    radius: number; damage: number; interval: number; speed: number;
    sunburnChance: number; sunburnDps: number; sunburnSpread: number; // Sunburn waits for the great fire (Chapter III)
    gather: number; // Gathering Light: how much harder a pulse hits after a long way travelled
    gatherWide: number; // how much wider a full pulse is
    steady: number; // Steady Light: how much harder it hits after resting in one place, away from the tree
    loop: number; // Daisy Chain: a closed trail flares up, this many pulses strong (0 = it does not)
    trail: number; pull: number;
    mirrorDig: boolean; // Twin Hands: the mirror light digs and picks things up too
    mirror: number; // size of the mirror light across the tree, as a share of yours (0 = none)
    pierce: number; // how much of the light gets past helmets (0 = none)
    melt: number; // how fast your light melts frost: warmer for every summer you gave back, colder for every gift from the Winter King
    reveal: number; // how far the light reveals through fog, as a share of its size
  };
  tree: {
    maxHp: number; regen: number;
    bramble: number; axeGuard: number;
    band: number; // Iron Band: share of every blow the iron takes
    woodHeal: number; // Old Wood: what the tree gets back from every Log you save
    grasp: number; // Grasping Roots: how much slower Carriers walk
  };
  hedgehog: { start: number; hp: number; damage: number; interval: number; speed: number; roll: number }; // roll: seconds between rolls (0 = never)
  coats: number; // Winter Coats: how much of a bite gets through frost (0 = none)
  saplings: number;
  engine: number; // the Old Machine by the tree: how good it is (0 = none)
  startHp: number; // you cut a branch yourself: the tree starts the Round weaker
  burrow: number; // seconds between hedgehogs from the burrow (0 = closed)
  twins: number; // chance that two come out at once
  wake: number; // chance that digging wakes a hedgehog
  rebel: { damage: number; hp: number };
  forged: { lens: number; barbs: boolean; horn: boolean }; // Spells the Forge-master has worked on
  bees: { count: number; damage: number; queen: boolean; honey: number }; // honey: what the tree gets back each time a bee comes home
  fox: { count: number; damage: number };
  warmAllies: boolean; // Friends in your light cannot be lured, lulled or frozen
  digTime: number;
  digChance: number; // chance that a glowing spot appears, rolled every DIG.every seconds (0 = digging not found yet)
  digSure: boolean; // until the first hedgehog has moved in, a Dig spot always turns up early
  shards: number; // Shards carried over from the last Round (three make one Amber)
  camp: number; // how big the Ironworks camp is: 0 tents, 1 log yard, 2 sawmill, 3 works
  road: Road;
  lamp: boolean; // the Forge-master's signal lamp lights up at the camp now and then
  rebels: number; // rebels who come to the Boss fight
  guards: number; // rebels who are with the tree from the start of the Round
  hearths: number; // Early Winter: how many hearths stand around the tree
  hearth: { burn: number; kindle: number; reach: number; heal: number; pile: number }; // pile: hearths that light themselves again, once each
  fire: Fire;
  treeHearth: boolean; // refused the great fire: the tree itself is a hearth
  owlHelps: boolean; // Uggla is awake enough to screech by herself, once a Round
  militia: number; // villagers who fight beside you, because their houses are warm
  gifts: GiftId[];
  memories: number; // Midwinter: how many are out in the fog this Round
  recall: number; // seconds to take hold of one
  stance: Stance;
  heat: number; // standing by the tree: how hard the fire will pull at your light (0..1)
  tries: number; // how often you have led the snow against the tree
  machine: boolean; // the Jarl brings the Forge-master's war machine
  fog: boolean;
  folk: FolkId | null; // which of the Sleepless walks this Round
  angry: FolkId | null; // you kept their last summer: they come to get it
  folkKept: FolkId[]; // everyone whose last summer you kept (they all come when Hild does)
  /** What your decisions have grown into (the buds with `deal` in skills.ts). */
  frost: { again: number; reach: number }; // Deep Frost: how much sooner Frostbite comes back (share of the wait), and how far it reaches
hiding: boolean; // you buried the blue stone: once a Round, Uggla shows you where she used to hide things
  onceMore: number; // Only Once More: how many extra times a Round you can use each last summer you kept
  asleep: { halvar: number; signe: number; lykt: number; hild: number }; // what those you let sleep left by the bed: seconds, seconds, hearths, share a second
  shelter: number; // Room Under the Tree: what Friends by the trunk mend a second
  pale: number; // Pale Light: how much slower everybody is whom your light has touched
  mend: number; // Nice and Warm: what Friends in your light mend a second
  dent: boolean; // Dented: what a hammer has struck, light gets through
  shift: number; // The Next Shift: seconds until somebody takes over from a rebel who has gone home (0 = nobody does)
  torkel: boolean; // he stands by the tree in the last fight
  snow: { more: number; night: number; bite: number }; // Frost Flowers: on the road where you lead the snow
  folkRest: FolkId[]; // those you have laid to rest: they do not come when the Queen calls
  lasting: LastingId[]; // Spells that are ready every Round
  amber: AmberKind[];
}
