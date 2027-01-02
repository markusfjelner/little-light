// The battle simulation. Plain TypeScript, no Phaser: the renderer only reads it, and
// tools/bot.ts runs it headless for balancing.
//
// Everything lives on a flat ground plane. The renderer squashes y by PERSP for the
// storybook 3/4 view, so the round light is drawn as an ellipse.
import { ENEMIES } from '../data/enemies';
import { AMBER_MAX } from '../data/quests';
import { CAMP } from '../data/ironworks';
import { LASTING } from '../data/deals';
import { DAMAGE_MATRIX, type AmberKind, type ChapterDef, type DamageType, type EnemyDef, type FolkId, type GiftId, type LastingId, type RunConfig, type UnitKind } from '../data/types';
import type { RoundStats } from '../data/quests';
import { amberFor } from '../meta/profile';
import { pullStep } from './pull';

export const PERSP = 0.72;
export const WORLD = { w: 720, h: 1778, cx: 360, cy: 972, treeR: 50 };
export const BURROW_POS = { x: WORLD.cx - 118, y: WORLD.cy + 70 };
export const HIVE_POS = { x: WORLD.cx + 92, y: WORLD.cy - 40 };
/** The Ironworks camp: the Faction's Home, at the top-left edge of the Grove. */
export const CAMP_POS = { x: 150, y: 340 };
/** Logs: a woodcutter who has chopped enough takes a Log (costing the tree a chunk) and carries it home. */
export const LOG = { chops: 2, cost: 5, carrySpeed: 0.75, pickup: 0.4, lasts: 20 };
/** The frost gate, in the north: in Autumn everything stolen from the tree goes there. */
export const GATE_POS = { x: 585, y: 300 };
/** The Forge-master's signal lamp, by the tents: hold the Light there while her people get the axes out. */
export const LAMP_POS = { x: 262, y: 452 };
export const LAMP = { first: 14, every: 26, lasts: 15, hold: 2.6, stays: 28 };
/** Growth Rings for time: full rate until the Boss comes, then less (a long Boss fight should not pay a fortune). */
export const TIME_RINGS = { before: 0.6, after: 0.2, fall: 8 }; // and every fall is a ring or two in itself
/** Bees tire: after a few stings they fly home and rest. */
export const BEES = { stings: 6, rest: 4 };
/** Foxes hit and run: hurt, they run back to their Den by the tree and lick their wounds. */
export const FOX = { hp: 50, flee: 0.35, heal: 0.25, leap: 170, leapT: 0.32, cd: 2.6, bite: 1.6, pounce: 4.5, hold: 1.2 };
/** Rolling Hedgehogs, Saplings, and the Old Machine. */
export const ROLL = { near: 60, far: 210, speed: 430, lasts: 0.55, hits: 2.2 };
export const SAPLING = { hp: 34, ring: 168, calls: 135, regrow: 22 };
export const ENGINE = { x: WORLD.cx + 118, y: WORLD.cy - 26, reach: 78, flight: 1.0 };
/** A Carrier who has come this share of the way home has picked up a second Log on the way. */
export const HEAVY = 0.42;
/** Daisy Chain and Steady Light. */
export const CHAIN = { cd: 2.2, least: 5200 };
export const STEADY = { after: 0.4, full: 2, away: 190 };


export const BOSS = { guard: 0.45, swing: 0.8, stuck: 2.0, stuckMul: 1.6, pull: 0.5, dodgeCd: 4, call: 2, stagger: 2.4, moveCd: 7 };
/** The bosses' big moves against crowding friends: how long the wind-up shows, and how far it reaches. */
export const MOVES = {
  whirl: { windup: 0.7, reach: 240, throwTo: 330, stun: 4, name: 'Whirlwind!' },
  slam: { windup: 1.0, reach: 210, throwTo: 270, stun: 2, hurt: 15, name: 'Shockwave!' },
  gust: { windup: 0.8, reach: 230, throwTo: 250, stun: 2, name: 'Blizzard!' },
} as const;
export type BossMove = keyof typeof MOVES;
export const DIG = { first: 6, every: 15, lasts: 25, maxOpen: 2 };
/** The hill with the five beds: the Sleepless' Home, along the bottom edge of the Grove. */
export const BEDS_POS = { x: WORLD.cx, y: WORLD.h - 150 };
/** Frost diggers (seconds to dig), and Shards (seconds to pick one up). */
export const RACE = { twoSpots: 0.5, dig: 2.4, carrySpeed: 0.92, shards: 3, lasts: 14, reach: 170, perAmber: 3, pickup: 0.5, pair: 0.45, frost: 1.7 };
/** The log crew comes at regular intervals, and takes one Log each. */
export const CREW = { first: 42, every: 34, count: 2, stamina: 3.4, tired: 0.45 };
/** The Sleepless: when they walk, how long their red Amber glows, and how long it takes to dig. */
/** Only Once More: how long before the same Spell can be used again. */
export const ONCE_MORE = { breath: 8, longer: 0.4 };
export const WALK = { at: 30, angryAt: 62, angryAlone: 40, spotLasts: 48, dig: 5 };
/** What each of the Sleepless does to everyone near them: Halvar throws, Signe makes them listen, Master Lykt leads them. */
export const POWER = { windup: 1.1, every: 12, angryEvery: 9, crowd: 3,
  halvar: { reach: 200, throwTo: 270, stun: 1.6, tree: 3 }, signe: { reach: 260, lasts: 3, hush: 2.2 }, lykt: { reach: 250, lasts: 4.5 } } as const;
/** Grandmother Hild: her Lullaby, the Rot on the trunk, and the Amber she pours into the cups. */
export const HILD = { sleep: 3, lullabyReach: 320, rotEvery: 12, rotMax: 4, rotShare: 0.0085, burn: 0.7, burnReach: 105, moteEvery: 13, motes: 3, moteSpeed: 46, moteHeals: 0.03 };
const LIVING = new Set(['hedgehog', 'bee', 'queen', 'fox', 'roll']);
/** Lasting Spells. */
export const LAST = { hammerReach: 190, hammer: 90, hammerBoss: 7, still: 7, stillBoss: 6, lamp: 8, ice: 2.2, iceBoss: 0.8, table: 13, tableTree: 0.3, tableFriend: 0.12, tableMax: 0.03, summer: 2, soft: 1, lively: 2 };
/** The Forge-master's work on your Spells. */
export const FORGED = { lens: 1.5, burns: 4, barbs: 0.06, horn: 1.8 };
/** A hammer cracks frost, where teeth only clink: this share of the blow gets through. */
export const REBEL = { reach: 430, cracks: 0.45 };
export const FOX_DEN = { x: WORLD.cx + 40, y: WORLD.cy + 130 };
/** The Jarl catches his breath while he blows his horn: health back, but never past the top of his Phase. */
export const BREATH = { perSecond: 0.03 };
export const ROOT = { reach: 280, hp: 30, lasts: 12 };

/** Early Winter. Hearths (ground positions; the third is built halfway through the Chapter), and what they do. */
export const HEARTHS = [{ x: 142, y: 812 }, { x: 590, y: 1096 }, { x: 214, y: 1330 }];
export const HEARTH = { start: 0.75, feed: 13, melt: 0.35, wood: 16, snuff: 6, ball: 4, low: 0.28, caught: 0.45, pile: 0.5 };
/** A dead hearth: ice creeps from it towards the tree. When it gets there, the tree loses health until the hearth burns again. */
export const ICE = { grows: 7, melts: 1.6, bite: 0.0065 };
/** The cold creeps in from the edges: how far from the tree it stops, with no hearth lit and for each one that is. */
export const COLD = { from: 640, base: 130, each: 165, speed: 22, slow: 0.5, refrost: 0.12, after: 3 };
export const TREE_HEARTH = { reach: 205, heal: 0.05 };
/** Villagers: hold your light on one and he goes home warm; leave him, and he takes a Log to a hearth. */
export const VILLAGE = { first: 20, everyFed: 25, everyRefused: 17, warm: 1.0, cost: 0.035, rings: 5 };
/** Captain Vide: the wall of ice shields, raising the fallen, and putting out the hearths. */
export const VIDE = { shieldReach: 104, wall: 5, wallEvery: 11, raiseEvery: 8, snuffEvery: 17, windup: 1.4, fallen: 14, free: 0.22, most: 16, least: 5, rush: 5, takes: [0.12, 0.6, 1.1, 1.4], darkBlow: 1.7 };
/** Midwinter: memories in the fog, and the Winter King. */
/** What those who sleep left by the bed. song: how far it carries, and how long until you hear it again. lamp: how high the hearth burns. */
export const ASLEEP = { song: 170, songRest: 5, lamp: 0.6, hungry: 0.35, full: 0.9, table: 96, sight: 90 };
export const MEMORY = { first: 8, next: 13, near: 320, far: 540, atOnce: 1 };
/** The nights in the fog. They only end one way: worse and worse, until the tree is about to fall and he says stop. */
export const FOGNIGHT = { more: 1.35, worse: 26, from: 35, topsy: 64, topsyEvery: 11, sooner: 1.6, least: 5, stop: 0.04, breath: 4.6, frozen: 3.4, latest: 150 };
export const KING = { stillEvery: 9, stillReach: 270, windup: 1.5, still: 2.4, orbit: 215, orbitSpeed: 150, pulse: 1.15, pulseR: 62, bite: 0.014, cover: 0.3, loose: 0.3, shows: 3.2, showEvery: 7, showHold: 1.1, shaken: 2.4, drain: 0.007 };
/** The great lens: one Spell, once, and what it costs. */
/** A beaten Boss is not the end of it. The last thing you do is never a blow: thaw him, walk her home, find his men. It cannot be lost. */
export const MERCY = { wait: 1.2, thaw: 3.4, reach: 82, follow: 190, walk: 78, stay: 34, door: 74, man: 0.55, ring: 165, after: 2.8, most: 50 };
export interface Mercy { kind: 'thaw' | 'lead' | 'roll'; x: number; y: number; t: number; p: number; from: number; done: number; walking: boolean; men: { x: number; y: number; p: number }[] }
const MERCY_FOR: Record<string, Mercy['kind']> = { ironJarl: 'thaw', hild: 'lead', vide: 'roll' };
export const MIDSUMMER = 3.4;
/** The fire comes down through your light: where it starts from the tree, how far out it goes out, and when it comes. */
export const FIRE = { from: 185, out: 325, trunk: 74, comes: 5, low: 0.24, caught: 1.1, wait: 1.6, boil: 0.1, ice: 3 };
/** Turned on the tree: how long the night lasts, when the tree stops defending itself, and the last strike. */
export const TURNED = { stops: 0.08, strike: 17, light: 0.45, trunk: 0.01, lead: 1.6, spell: 12, back: 11, windup: 3, counter: 0.7, crack: 0.035, chill: 3, ice: 5.5, stands: [0.68, 0.36], heals: 0.14, digEvery: 13 };
/** What the Amber does in your light, on that road. */
export const WINTER_SPELL = { hail: 5, hailEvery: 0.55, hailR: 92, hailTree: 0.012, ice: 6.5, wind: 6 };
export const GIFT = { night: 0.3, ice: 3.5, friends: 14 };
/** Torkel, in the last fight: a rebel with a very large axe. */
export const TORKEL = { hp: 4, damage: 2 };
export const MILITIA = { hp: 60, damage: 7, every: 22 };

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type BossState = 'walk' | 'orbit' | 'shaken' | 'guard' | 'dash' | 'swing' | 'stuck' | 'pull' | 'stagger' | 'cast' | 'crows' | 'windup' | 'sing';

export interface Enemy {
  id: number; def: EnemyDef; x: number; y: number; hp: number; maxHp: number;
  sunT: number; sunDps: number; holdT: number; scareT: number; slowT: number;
  attackT: number; attacking: 'tree' | 'throw' | number | null;
  dir: number; flash: number; dead: boolean; fleeing: boolean; curve: number; walk: number;
  litT: number; jumpCd: number; dashT: number; dashX: number; dashY: number;
  chops: number; carrying: boolean; heavy: boolean; // a Carrier walks home with a Log, or with two
  rootHp: number; rootT: number; // trapped by green amber until the roots are chopped or wither
  inTrail: boolean; trailCd: number; spreadT: number;
  frost: number; frostMax: number; // covered in frost: only light gets through, until it has thawed
  glow: AmberKind | null; // came back from the frost gate with your Amber
  shard: AmberKind | null; // carrying a Shard north
  iceT: number; // Frostbite: frozen solid
  late: boolean; // you have used up his last summer: one big move, and then there is nothing to stay for
  handsT: number; // thawed, and he has put down his axe to warm his hands
  paleT: number; // Pale Light has touched it: slow and quiet
  dentT: number; // a hammer has struck it: light gets through its armour
  kx: number; ky: number; kT: number; // thrown through the air
  lureT: number; lureBy: number; // following Master Lykt
  seek: number | null; waits: boolean; // one of the Sleepless: the red spot they walk to, and whether they stand there
  windT: number; powerCd: number; used: boolean; helper: boolean;
  amber: AmberKind | null; digT: number; // a frost digger carrying Amber north, and how long he has dug
  amberOf: FolkId | null; // the Amber he carries is one of the Sleepless' last summers
  calm: boolean; // one of the Sleepless, or a villager: neither friend nor foe, and nobody can hurt them
  rush: number; // raised by the Captain: he runs for a while
  thawT: number; // how long since he thawed: a while before the cold takes him again
  shield: number; shieldMax: number; // a shield of ice
  warmT: number; mood: 'wood' | 'chop' | 'hearth' | 'home'; goal: number; // a villager: how warm, what he is up to, which hearth
  // bosses
  state: BossState; stateT: number; callT: number; calling: number; calls: number; phase: number; splitCd: number;
  move: BossMove | null; moveCd: number;
  homeX: number; homeY: number;
}
export interface Unit {
  id: number; kind: UnitKind; x: number; y: number; hp: number; maxHp: number; target: number | null;
  attackT: number; dir: number; flash: number; dead: boolean; fromBurrow: boolean; spot: number; walk: number; warm: boolean; freezeT: number; chill: number;
  stunT: number; kx: number; ky: number; kT: number; queen: boolean;
  stings: number; restT: number; // bees: stings since the last rest, and how long they rest
  eats: boolean; // badly hurt: on his way to the table, or sitting at it
  healing: boolean; // a fox back at its Den
  lureT: number; lureBy: number; // following Master Lykt
  leapT: number; leapCd: number; lx: number; ly: number; rollHits: number[]; // a fox pouncing, a hedgehog rolling
  downT: number; cold: boolean; // the Winter King's gift: fallen, and getting up again covered in frost
  lifeT: number; torkel: boolean; // a rebel from the lamp: how long he stays (0: for good)
}
export interface DroppedLog { id: number; x: number; y: number; progress: number; t: number; amber?: AmberKind; folk?: FolkId } // a Log, or Amber a frost digger dropped
export interface Shard { id: number; x: number; y: number; vx: number; vy: number; kind: AmberKind; t: number; progress: number }
export interface Mote { id: number; x: number; y: number } // Amber on its way to Hild's cup
export interface Lamp { progress: number; t: number }
export interface Hearth { id: number; x: number; y: number; burn: number; kindle: number; ice: number; pile: number }
export interface Fallen { id: number; x: number; y: number; t: number; enemy: string; free: number }
/** When Uggla points, and how far from the tree. */
export const HIDING = { at: 24, reach: 190 };
export interface DigSpot { id: number; x: number; y: number; progress: number; appearAt: number; expireAt: number; state: 'waiting' | 'open' | 'done' | 'gone'; folk?: FolkId; hidden?: boolean } // hidden: Uggla knew about it
export interface TrailPatch { x: number; y: number; t: number; hot: number; mirror: boolean; cut: boolean }
export interface Memory { id: number; n: number; x: number; y: number; progress: number }
export interface Stone { x0: number; y0: number; x: number; y: number; tx: number; ty: number; t: number }
export interface Beam { x: number; y: number; t: number; tickT: number; land: number }
/** Sunbeams (gold amber): one beam a second falls on the biggest group, and burns there for a few pulses. */
/** Each beam is a copy of the Little Light: same size, same damage, same pulse, same Sunburn. */
export const SUNBEAMS = { beams: 6, every: 1, lasts: 2.5, land: 0.25 };
export interface Axe { x0: number; y0: number; tx: number; ty: number; hearth: number; x: number; y: number; t: number; dur: number; dmg: number; from: string }
export interface Crow { id: number; x: number; y: number; a: number; cx: number; cy: number; born: number }

export type BattleEvent =
  | { t: 'hit'; x: number; y: number; type: DamageType; big?: boolean }
  | { t: 'die'; x: number; y: number; enemy: string; boss: boolean }
  | { t: 'tick'; x: number; y: number }
  | { t: 'firstOf'; enemy: string }
  | { t: 'note'; key: string } // a first-time moment for Uggla to remark on
  | { t: 'logCut'; x: number; y: number }
  | { t: 'logDrop'; x: number; y: number }
  | { t: 'logPick'; x: number; y: number }
  | { t: 'logAway'; x: number; y: number }
  | { t: 'amberDrop'; x: number; y: number } | { t: 'amberPick'; x: number; y: number; kind: AmberKind | null } | { t: 'amberAway'; x: number; y: number }
  | { t: 'putDown'; x: number; y: number } | { t: 'song'; x: number; y: number; r: number } | { t: 'fed'; x: number; y: number }
  | { t: 'thaw'; x: number; y: number } | { t: 'clink'; x: number; y: number }
  | { t: 'burst'; x: number; y: number; kind: AmberKind } | { t: 'shard'; x: number; y: number; full: AmberKind | null } | { t: 'shardLost'; x: number; y: number; kind: AmberKind }
  | { t: 'lamp'; what: 'lit' | 'done' | 'out' }
  | { t: 'folk'; id: FolkId } | { t: 'folkAmber'; id: FolkId; x: number; y: number } | { t: 'folkHome'; id: FolkId }
  | { t: 'power'; id: FolkId; x: number; y: number; r: number; helper: boolean } | { t: 'powerUp'; id: FolkId; x: number; y: number } | { t: 'angry'; id: FolkId } | { t: 'helped'; id: FolkId }
  | { t: 'gathered'; x: number; y: number } | { t: 'woken'; x: number; y: number } | { t: 'shardUp'; x: number; y: number }
  | { t: 'hearth'; what: 'lit' | 'out' | 'fed'; x: number; y: number } | { t: 'villager'; what: 'warm' | 'chop' | 'home'; x: number; y: number }
  | { t: 'ball'; x: number; y: number } | { t: 'shieldMelt'; x: number; y: number } | { t: 'fallen'; x: number; y: number } | { t: 'freed'; x: number; y: number } | { t: 'raise'; x: number; y: number; n: number }
  | { t: 'snuffAll'; x: number; y: number } | { t: 'videWinds'; what: 'raise' | 'snuff' } | { t: 'gift'; id: GiftId; x: number; y: number } | { t: 'owlScreech' } | { t: 'unitUp'; x: number; y: number }
  | { t: 'countered'; x: number; y: number; kind: AmberKind } | { t: 'gather'; x: number; y: number; kind: AmberKind } | { t: 'hail'; x: number; y: number } | { t: 'breath'; x: number; y: number; r: number } | { t: 'stands' } | { t: 'winter'; kind: AmberKind } | { t: 'unitIced'; x: number; y: number } | { t: 'loop'; pts: { x: number; y: number }[]; n: number } | { t: 'heavy'; x: number; y: number } | { t: 'pounce'; x: number; y: number } | { t: 'roll'; x: number; y: number }
  | { t: 'stone'; x: number; y: number } | { t: 'honey'; x: number; y: number } | { t: 'iceTree' } | { t: 'phase'; boss: string; phase: number }
  | { t: 'memory'; x: number; y: number } | { t: 'memoryUp'; x: number; y: number } | { t: 'melt'; x: number; y: number; big: boolean } | { t: 'still'; x: number; y: number; r: number } | { t: 'kingWinds'; x: number; y: number }
  | { t: 'kingPulse'; x: number; y: number } | { t: 'shown'; x: number; y: number } | { t: 'midsummer' } | { t: 'fire' } | { t: 'fireOut'; x: number; y: number } | { t: 'lastStrike' } | { t: 'unitHome'; x: number; y: number; kind: UnitKind }
  | { t: 'rot' } | { t: 'rotBurnt' } | { t: 'motes' } | { t: 'moteDrunk'; x: number; y: number }
  | { t: 'lasting'; id: LastingId; x: number; y: number } | { t: 'feast' }
  | { t: 'lullaby'; x: number; y: number } | { t: 'lure'; x: number; y: number }
  | { t: 'unitSpawn'; x: number; y: number; kind: UnitKind }
  | { t: 'unitDie'; x: number; y: number }
  | { t: 'treeHit'; boss: boolean }
  | { t: 'dig'; x: number; y: number; kind: AmberKind | null; isNew: boolean }
  | { t: 'jump'; x: number; y: number }
  | { t: 'sunburn'; x: number; y: number }
  | { t: 'spread'; x: number; y: number; x2: number; y2: number }
  | { t: 'chop'; x: number; y: number; freed: boolean }
  | { t: 'move'; move: BossMove; x: number; y: number }
  | { t: 'windup'; move: BossMove; x: number; y: number }
  | { t: 'amber'; kind: AmberKind; x: number; y: number; r: number }
  | { t: 'beam'; x: number; y: number; r: number }
  | { t: 'freeze'; x: number; y: number }
  | { t: 'sweep'; x: number; y: number }
  | { t: 'poof'; x: number; y: number }
  | { t: 'mercy'; kind: Mercy['kind']; what: 'start' | 'step' | 'done' | 'wait'; n: number; x: number; y: number }
  | { t: 'bossSpawn' } | { t: 'bossBeaten' } | { t: 'bossCall' } | { t: 'bossStagger'; x: number; y: number }
  | { t: 'bossGuard'; x: number; y: number } | { t: 'bossStuck'; x: number; y: number } | { t: 'split'; x: number; y: number };

export interface BattleOptions { seed?: number; digsSoFar?: number; amberKnown?: AmberKind[] }

export class Battle {
  time = 0;
  readonly rand: () => number;
  tree: { hp: number; max: number };
  light: { x: number; y: number; tx: number; ty: number; tickT: number; trailT: number };
  enemies: Enemy[] = [];
  units: Unit[] = [];
  digs: DigSpot[] = [];
  drops: DroppedLog[] = [];
  trail: TrailPatch[] = [];
  beams: Beam[] = [];
  private beamsLeft = 0;
  /** The Dig spot or Log Mirror Light is staying on, if any. */
  mirrorDig: number | null = null;
  private mirrorTrailAt: { x: number; y: number } | null = null;
  private beamT = 0;
  axes: Axe[] = [];
  shards: Shard[] = [];
  /** Shards in hand (three make one Amber). */
  shardCount = 0;
  private shardKind: AmberKind = 'gold';
  motes: Mote[] = [];
  private moteT = 5;
  /** Rot on the trunk (patches), and how far the next one has burnt off. */
  rot = 0;
  rotBurn = 0;
  private rotT = 6;
  lamp: Lamp | null = null;
  private lampT = LAMP.first;
  /** The Long Table: seconds left in which your light heals the tree and your Friends. */
  tableT = 0;
  /** A last summer is out: it is summer in the Grove, and your light burns stronger. */
  summerT = 0;
  /** Signe's song, sung in anger: your light goes quiet for a moment. */
  hushT = 0;
  /** Early Winter: the hearths, the men lying in the snow, and how close the cold has come to the tree. */
  hearths: Hearth[] = [];
  fallen: Fallen[] = [];
  coldR = Infinity;
  private villageT = VILLAGE.first;
  private militiaT = MILITIA.every;
  private shiftT = 0;
  private hidAt = 0;
  private shields = 0;
  private nightUsed = false;
  private spellBack = false;
  private screeched = false;
  private crewT = CREW.first;
  private shardsNorth = 0;
  private helpT = 0;
  private songAt = 0;
  private lampsLeft = 0; // hearths that Master Lykt's lamp has lit again
  /** The Last Lamp: seconds left in which everyone walks to your light. */
  followT = 0;
  /** Gathering Light: how far the light has come since its last pulse that hit, 0..1. */
  gathered = 0;
  lasting: { id: LastingId; cd: number; left: number; used: number }[]; // left: how many more times this Round
  private noticed = new Set<FolkId>(); // whose summer you have used twice: they come for it, once a Round
  /** 0..1: how thick the fog is right now. */
  fogNow = 0;
  private kinCome = 0;
  crows: Crow[] = [];
  amber: AmberKind[];
  events: BattleEvent[] = [];
  outcome: null | 'win' | 'loss' | 'still' = null;
  /** The Old Machine's stones in the air. */
  stones: Stone[] = [];
  private engineT = 4;
  private saplingT = 0;
  /** Steady Light: how long the light has rested. */
  restT = 0;
  private chainCd = 0;
  /** Captain Vide's last Phase: how dark it is. */
  dark = 0;
  /** Midwinter: what lies out in the fog. */
  memories: Memory[] = [];
  private memoryT = MEMORY.first;
  private memorySeen = 0;
  /** The Winter King holds your light still. */
  stopT = 0;
  private showT = 3;
  /** The great lens: seconds until everything has burned, once you have used it. */
  burningT = 0;
  /** After the Boss: see MERCY. */
  mercy: Mercy | null = null;
  /** The fire is in your light, and it wants to go into the tree. Everything else holds its breath. */
  fire: { t: number; pull: number } | null = null;
  private fireDone = false; private lastPhaseT = 0;
  /** Turned on the tree: it has stopped defending itself, and the last strike is yours. */
  last: number | null = null;
  /** Is a finger on the light? (Only the last strike asks.) */
  held = false;
  private treeSpellT = 9;
  /** A Spell the tree is about to cast. Hold your light on it, and it freezes before it is ready. */
  counter: { kind: 'gold' | 'green'; x: number; y: number; r: number; t: number; progress: number } | null = null;
  private stood = 0;
  private hail = 0; private hailT = 0;
  /** The North Wind: the snow runs, and the Friends are blown off their feet. */
  windT = 0;
  private topsyT = FOGNIGHT.topsy; private topsies = 0;
  boss: Enemy | null = null;
  stats: RoundStats = {
    time: 0, kills: {}, killsBy: {}, treeDamage: {}, damageBy: {}, treeHealed: 0, digs: 0, logsPicked: 0, logsAway: 0, lamps: 0, amberLost: 0, amberDropped: 0, amberAway: 0, shards: 0, shardsLost: 0, shardsLeft: 0, astray: 0, woken: 0, helped: [], thawed: 0, kindled: 0, hearthsOut: 0, warmed: 0, woodGiven: 0, allLit: 0, freed: 0, raised: 0, giftsUsed: {}, memories: 0, iced: 0, countered: 0, shown: 0, loops: 0, heavy: 0, midsummer: false, fireOut: false, folkMet: null, angryMet: null, folkAmber: null, lasting: {}, amberUsed: 0, amberFound: [],
    amberCast: {}, amberHit: {}, digsSeen: 0, lightNearTree: 0,
    rings: 0, reachedBoss: false, bossKilled: false,
  };
  private nextId = 1;
  private openerIdx = 0;
  private streamAcc: number[];
  private pending: { at: number; enemy: string; x: number; y: number; glow?: AmberKind }[] = [];
  private seenTypes = new Set<string>();
  private burrowT = 2;
  private digT = DIG.first;
  private notes = new Set<string>();
  private winT = 0;
  private digsSoFar: number;
  private amberKnown: AmberKind[];

  constructor(readonly chapter: ChapterDef, readonly cfg: RunConfig, opts: BattleOptions = {}) {
    this.rand = rng(opts.seed ?? Date.now());
    this.digsSoFar = opts.digsSoFar ?? 0;
    this.amberKnown = [...(opts.amberKnown ?? [])];
    this.amber = [...cfg.amber];
    this.shardCount = cfg.shards;
    this.lasting = cfg.lasting.map((id) => ({ id, cd: 0, left: id === 'frost' ? Infinity : 1 + cfg.onceMore, used: 0 }));
    this.tree = { hp: cfg.tree.maxHp * cfg.startHp, max: cfg.tree.maxHp };
    this.light = { x: WORLD.cx, y: WORLD.cy - 260, tx: WORLD.cx, ty: WORLD.cy - 260, tickT: 0, trailT: 0 };
    this.streamAcc = chapter.streams.map(() => 0);
    for (let i = 0; i < cfg.hedgehog.start; i++) this.spawnUnit('hedgehog', WORLD.cx + Math.cos(i * 2.1) * 80, WORLD.cy + Math.sin(i * 2.1) * 80, false);
    for (let i = 0; i < cfg.guards; i++) this.spawnUnit('rebel', WORLD.cx - 130 + i * 40, WORLD.cy + 110, false);
    if (cfg.torkel) { const u = this.spawnUnit('rebel', WORLD.cx - 60, WORLD.cy + 90, false); u.torkel = true; u.hp = u.maxHp = u.hp * TORKEL.hp; }
    for (let i = 0; i < cfg.fox.count; i++) this.spawnUnit('fox', FOX_DEN.x + (i ? 30 : -30), FOX_DEN.y, false);
    for (let i = 0; i < cfg.bees.count; i++) this.spawnUnit('bee', HIVE_POS.x, HIVE_POS.y, false);
    for (let i = 0; i < cfg.saplings; i++) this.plant(i);
    if (cfg.engine) this.spawnUnit('engine', ENGINE.x, ENGINE.y, false);
    if (chapter.winter) {
      this.coldR = COLD.from;
      for (let i = 0; i < cfg.hearths; i++) this.hearths.push({ id: i, ...HEARTHS[i], burn: cfg.hearth.burn * (cfg.hearth.pile ? 1 : HEARTH.start), kindle: 0, ice: 0, pile: i === 0 ? cfg.hearth.pile : 0 });
      for (let i = 0; i < cfg.militia; i++) this.spawnUnit('militia', WORLD.cx + 100 + i * 30, WORLD.cy + 90, false);
    }
    if (cfg.bees.queen) this.spawnUnit('bee', HIVE_POS.x, HIVE_POS.y, false, true);
  }

  setTarget(x: number, y: number) { this.light.tx = clamp(x, 0, WORLD.w); this.light.ty = clamp(y, 0, WORLD.h); }

  /** The mirror light shines on the far side of the tree. */
  mirrorPos() {
    // Mirror Light stays on a Dig spot or a Log it has started, until the Amber is out or the Log picked up.
    const lock = this.mirrorDig !== null ? this.digs.find((d) => d.id === this.mirrorDig && d.state === 'open') ?? this.drops.find((d) => d.id === this.mirrorDig && d.t > 0) : undefined;
    if (lock) return { x: lock.x, y: lock.y };
    this.mirrorDig = null;
    return { x: clamp(2 * WORLD.cx - this.light.x, 0, WORLD.w), y: clamp(2 * WORLD.cy - this.light.y, 0, WORLD.h) };
  }

  update(dt: number) {
    if (this.outcome) return;
    dt = Math.min(dt, 0.05);
    if (this.fire) { this.carry(this.fire, dt); return; }
    if (this.mercy) { this.moveLight(dt); this.updateUnits(dt); this.updateEnemies(dt); this.enemies = this.enemies.filter((e) => !e.dead); this.units = this.units.filter((u) => !u.dead); this.spare(this.mercy, dt); return; }
    this.time += dt;
    this.spawn(dt);
    this.moveLight(dt);
    this.tickLight(dt);
    this.updateBeams(dt);
    this.updateUnits(dt);
    this.updateEnemies(dt);
    this.updateAxes(dt);
    this.updateShards(dt);
    this.updateLamp(dt);
    this.updateWalk();
    this.updateHild(dt);
    this.updateEngine(dt);
    if (this.chapter.midwinter) this.updateMidwinter(dt);
    if (this.chapter.winter) this.updateWinter(dt);
    this.updateCrows(dt);
    this.updateDigs(dt);
    this.updateDrops(dt);
    for (const l of this.lasting) if (l.cd > 0 && l.cd < Infinity) l.cd = Math.max(0, l.cd - dt);
    if (this.followT > 0) this.followT -= dt;
    if (this.tableT > 0) this.tableT -= dt;
    if (this.summerT > 0) this.summerT -= dt;
    if (this.hushT > 0) this.hushT -= dt;
    // The fog comes at dusk.
    // It thins when the Boss comes, so you can see what she does.
    const thick = this.boss || this.cfg.stance === 'turned' ? 0 : this.cfg.stance === 'stand' ? 0.5 : 1;
    if (this.cfg.fog) this.fogNow += clamp(thick - this.fogNow, -dt / 4, dt / 4);
    if (dist(this.light.x, this.light.y, WORLD.cx, WORLD.cy) < 220) this.stats.lightNearTree += dt;
    if (this.cfg.tree.regen && this.tree.hp < this.tree.max && this.last === null && !this.iced()) {
      const h = Math.min(this.tree.max - this.tree.hp, this.cfg.tree.regen * dt);
      this.tree.hp += h; this.stats.treeHealed += h;
    }
    this.enemies = this.enemies.filter((e) => !e.dead);
    this.units = this.units.filter((u) => !u.dead);
    if (this.cfg.stance !== 'turned') this.updateChosen(dt);
    if (this.cfg.owlHelps && !this.screeched && this.tree.hp > 0 && this.tree.hp < this.tree.max * 0.5) {
      // Uggla is awake, and she has had enough of this.
      this.screeched = true;
      for (const e of this.enemies) if (!e.dead && !e.calm && !e.fleeing) { this.dropAll(e); e.scareT = e.def.boss ? 1.2 : 3; }
      this.events.push({ t: 'owlScreech' }); this.note('owlScreech');
    }
    if (this.tree.hp <= 0 && this.cfg.gifts.includes('night') && !this.nightUsed) {
      // One more night: everything stops, and the tree stands again.
      this.nightUsed = true; this.stats.giftsUsed.night = 1;
      this.tree.hp = this.tree.max * GIFT.night;
      for (const e of this.enemies) if (!e.dead && !e.calm) { e.iceT = GIFT.ice; e.attacking = null; }
      this.axes = [];
      this.events.push({ t: 'gift', id: 'night', x: WORLD.cx, y: WORLD.cy }); this.note('giftNight');
    }
    if (this.cfg.stance === 'turned' || (this.chapter.midwinter && !this.cfg.stance)) return; // see updateMidwinter
    if (this.tree.hp <= 0) { this.tree.hp = 0; this.finish('loss'); }
    else if (this.stats.bossKilled && (this.winT += dt) > 2.5) this.finish('win');
  }

  retreat() { if (!this.outcome) this.finish('loss'); }

  private finish(o: 'win' | 'loss' | 'still') {
    this.outcome = o;
    this.stats.time = Math.round(this.time * 10) / 10;
    const bossAt = Math.min(this.time, this.chapter.bossAt);
    this.stats.rings = Math.round(this.stats.rings + bossAt * TIME_RINGS.before + (this.time - bossAt) * TIME_RINGS.after + (o === 'win' ? 50 : TIME_RINGS.fall));
    this.stats.shardsLeft = this.shardCount;
    this.stats.treeHealed = Math.round(this.stats.treeHealed);
    this.stats.lightNearTree = Math.round(this.stats.lightNearTree);
  }

  // ── Spawning ──
  private edgePoint() {
    const ch = this.chapter.channels;
    if (ch && this.rand() < 0.4) { const c = ch[Math.floor(this.rand() * ch.length)]; return { x: c[0][0], y: c[0][1] }; }
    const m = 40, W = WORLD.w, H = WORLD.h, side = this.rand() * (2 * W + 2 * H);
    if (side < W) return { x: side, y: 220 };
    if (side < 2 * W) return { x: side - W, y: H + m };
    if (side < 2 * W + H) return { x: -m, y: Math.max(260, side - 2 * W) };
    return { x: W + m, y: Math.max(260, side - 2 * W - H) };
  }

  spawnEnemy(id: string, x?: number, y?: number, glow: AmberKind | null = null) {
    const base = ENEMIES[id], sc = this.chapter.scale;
    let def = sc ? { ...base, hp: base.hp * sc.hp, damage: base.damage * sc.damage, rings: base.rings * sc.rings } : base;
    if (id === 'woodcutter' && this.cfg.camp > 0) def = { ...def, hp: def.hp * (1 + CAMP.tougher * this.cfg.camp) };
    // The log crew always has the breath to get as far as the trunk, however strong your light is.
    if (id === 'logger') def = { ...def, hp: Math.max(def.hp, (this.cfg.light.damage / this.cfg.light.interval) * CREW.stamina) };
    // Hild is less worried for everyone who is already in bed.
    if (id === 'hild') def = { ...def, hp: def.hp * (1 - 0.09 * this.cfg.folkRest.length) };
    if (glow === 'white') def = { ...def, hp: def.hp * 1.6 };
    // Enemies come from every side; the Sleepless out of the hill.
    const p = x !== undefined ? { x, y: y! } : base.folk ? { x: BEDS_POS.x + (this.rand() - 0.5) * 160, y: BEDS_POS.y } : this.edgePoint();
    const frost = this.chapter.frosted && !base.folk && !base.villager && !base.shield && !base.snow && !base.floats && !(base.boss && this.chapter.winter) ? def.hp * this.chapter.frosted * (base.digger ? RACE.frost : 1) : 0;
    const e: Enemy = {
      id: this.nextId++, def, x: p.x, y: p.y, hp: def.hp, maxHp: def.hp, sunT: 0, sunDps: 0, late: false, handsT: 0, holdT: 0, scareT: 0, slowT: 0,
      attackT: def.attackInterval * this.rand(), attacking: null, dir: 1, flash: 0, dead: false, fleeing: false,
      curve: (this.rand() - 0.5) * 0.8, walk: this.rand() * 10, litT: 0, jumpCd: 0, dashT: 0, dashX: 0, dashY: 0,
      chops: 0, carrying: false, heavy: false, rootHp: 0, rootT: 0, inTrail: false, trailCd: 0, spreadT: 0.6,
      frost, frostMax: frost, glow, amber: null, digT: 0, amberOf: null, calm: !!base.villager, thawT: 0, rush: 0,
      shield: (base.shield ?? 0) * (sc?.hp ?? 1), shieldMax: (base.shield ?? 0) * (sc?.hp ?? 1), warmT: 0, mood: 'wood', goal: 0,
      shard: null, iceT: 0, paleT: 0, dentT: 0, kx: 0, ky: 0, kT: 0, lureT: 0, lureBy: 0, seek: null, waits: false, windT: 0, powerCd: 3, used: false, helper: false,
      state: 'walk', stateT: 0, callT: 8, calling: 0, calls: 0, phase: 0, splitCd: 2, move: null, moveCd: 3, homeX: 0, homeY: 0,
    };
    this.enemies.push(e);
    if (!this.seenTypes.has(id)) { this.seenTypes.add(id); this.events.push({ t: 'firstOf', enemy: id }); }
    if (frost > 0) this.note('frost');
    return e;
  }

  private queueGroup(enemy: string[] | string, count: number, split: boolean) {
    const a = this.edgePoint(), b = split ? this.edgePoint() : a;
    for (let k = 0; k < count; k++) {
      const id = Array.isArray(enemy) ? enemy[k % enemy.length] : enemy;
      const p = k % 2 ? b : a;
      this.pending.push({ at: this.time + this.rand() * 2, enemy: id, x: p.x + (this.rand() - 0.5) * 140, y: p.y + (this.rand() - 0.5) * 140 });
    }
  }

  private spawn(dt: number) {
    const ch = this.chapter;
    while (this.openerIdx < ch.openers.length && this.openerIdx <= this.time) this.spawnEnemy(ch.openers[this.openerIdx++]);
    if (!this.boss) {
      ch.streams.forEach((s, i) => {
        if (this.time < s.from) return;
        const more = s.enemy === 'woodcutter' ? 1 + CAMP.more * this.cfg.camp : this.cfg.stance === 'turned' ? (1.05 + 0.3 * this.cfg.tries) * this.cfg.snow.more : 1;
        this.streamAcc[i] += Math.min(s.max, s.perSecond + s.growth * (this.time - s.from)) * more * (ch.midwinter && !this.cfg.stance ? FOGNIGHT.more * (1 + Math.max(0, this.time - FOGNIGHT.from) / FOGNIGHT.worse) : 1) * dt;
        const pack = s.pack ?? 1;
        while (this.streamAcc[i] >= pack) {
          this.streamAcc[i] -= pack;
          if (pack > 1) this.queueGroup(s.enemy, pack, true); else {
            const e = this.spawnEnemy(s.enemy);
            // Frost diggers often work two and two.
            if (e.def.digger && this.time > 25 &&  this.rand() < RACE.pair) this.pending.push({ at: this.time + 0.7, enemy: s.enemy, x: e.x + 26, y: e.y + 18 });
          }
        }
      });
      // The log crew: regular as clockwork, so there is always wood to win back.
      if (!ch.midwinter && (this.crewT -= dt) <= 0) {
        this.crewT = CREW.every * (ch.winter ? 1.3 : 1);
        const a = this.edgePoint();
        for (let i = 0; i < CREW.count; i++) this.pending.push({ at: this.time + i * 0.5, enemy: 'logger', x: a.x + i * 34, y: a.y + i * 20 });
      }
    }
    for (let i = this.pending.length - 1; i >= 0; i--) {
      const q = this.pending[i];
      if (q.at <= this.time) { this.pending.splice(i, 1); this.spawnEnemy(q.enemy, q.x, q.y, q.glow ?? null); }
    }
    if (!this.boss && this.time >= ch.bossAt && !(ch.midwinter && this.cfg.stance !== 'stand')) {
      this.stats.reachedBoss = true;
      this.boss = ch.boss === 'hild' ? this.spawnEnemy(ch.boss, BEDS_POS.x, BEDS_POS.y - 20) : this.spawnEnemy(ch.boss, WORLD.cx, 240);
      // The road you took comes to the Boss fight: her rebels, or the machine he took from her.
      for (let i = 0; i < this.cfg.rebels; i++) this.spawnUnit('rebel', CAMP_POS.x + 40 + i * 14, CAMP_POS.y + 70, false);
      if (this.cfg.machine) this.spawnEnemy('machine', WORLD.w + 30, 560);
      this.events.push({ t: 'bossSpawn' });
    }
    if (this.cfg.burrow) {
      this.burrowT -= dt;
      if (this.burrowT <= 0 && this.last === null) {
        this.burrowT = this.cfg.burrow;
        const n = this.rand() < this.cfg.twins ? 2 : 1, room = 3 + n - this.units.filter((u) => u.fromBurrow).length;
        for (let i = 0; i < Math.min(n, room); i++) this.spawnUnit('hedgehog', BURROW_POS.x + i * 16, BURROW_POS.y, true);
      }
    }
  }

  private spawnUnit(kind: UnitKind, x: number, y: number, fromBurrow: boolean, queen = false) {
    const sc = this.chapter.scale?.damage ?? 1;
    const hp = kind === 'bee' ? 1 : kind === 'fox' ? FOX.hp * Math.sqrt(sc) * sc ** 0.3 : kind === 'sapling' ? SAPLING.hp * sc * (1 + 0.3 * this.cfg.saplings) : kind === 'engine' ? 1 : kind === 'rebel' ? this.cfg.rebel.hp * sc ** 0.5 : kind === 'militia' ? MILITIA.hp * (this.chapter.scale?.damage ?? 1) * 1.15 : this.cfg.hedgehog.hp;
    this.units.push({
      id: this.nextId++, kind, x: x + (this.rand() - 0.5) * 20, y: y + (this.rand() - 0.5) * 20, hp, maxHp: hp, target: null, attackT: 0,
      dir: 1, flash: 0, dead: false, chill: 0, fromBurrow, spot: this.rand() * Math.PI * 2, walk: 0, warm: false, freezeT: 0,
      stunT: 0, kx: 0, ky: 0, kT: 0, queen, stings: 0, restT: 0, eats: false, healing: false, lureT: 0, lureBy: 0, leapT: 0, leapCd: 1 + this.rand() * 3, lx: 0, ly: 0, rollHits: [], downT: 0, cold: false, lifeT: 0, torkel: false,
    });
    this.events.push({ t: 'unitSpawn', x, y, kind });
    return this.units[this.units.length - 1];
  }

  /** A sapling, somewhere on the ring round the tree. */
  private plant(i: number) {
    const a = -0.6 + (i / this.cfg.saplings) * Math.PI * 2;
    const u = this.spawnUnit('sapling', WORLD.cx, WORLD.cy, false);
    u.x = WORLD.cx + Math.cos(a) * SAPLING.ring; u.y = WORLD.cy + Math.sin(a) * SAPLING.ring; u.spot = i;
  }

  // ── The light ──
  private moveLight(dt: number) {
    const l = this.light, c = this.cfg.light;
    const dx = l.tx - l.x, dy = l.ty - l.y, d = Math.hypot(dx, dy), step = c.speed * dt;
    if (this.stopT > 0) { this.stopT -= dt; return; } // the Winter King holds it still
    if (c.gather) this.gathered = Math.min(1, this.gathered + Math.min(d, step) / 640);
    this.restT = d < 14 && dist(l.x, l.y, WORLD.cx, WORLD.cy) > STEADY.away ? this.restT + dt : 0;
    if (this.chainCd > 0) this.chainCd -= dt;
    if (d <= step) { l.x = l.tx; l.y = l.ty; } else { l.x += (dx / d) * step; l.y += (dy / d) * step; }
    if (c.trail > 0) {
      for (const p of this.trail) p.t -= dt;
      this.trail = this.trail.filter((p) => p.t > 0);
      l.trailT -= dt;
      let last: TrailPatch | undefined;
      for (let i = this.trail.length - 1; i >= 0; i--) if (!this.trail[i].mirror) { last = this.trail[i]; break; }
      if (l.trailT <= 0 && (!last || dist(last.x, last.y, l.x, l.y) > c.radius * 0.35)) { l.trailT = 0.03; this.trail.push({ x: l.x, y: l.y, t: c.trail, hot: c.gather ? this.gathered : 0, mirror: false, cut: !last || dist(last.x, last.y, l.x, l.y) > c.radius * 2.5 }); if (c.loop) this.chain(); }
      // Mirror Light leaves a trail of its own.
      if (c.mirror > 0) {
        const m = this.mirrorPos(), lm = this.mirrorTrailAt;
        if (!lm || dist(lm.x, lm.y, m.x, m.y) > c.radius * c.mirror * 0.5) { this.mirrorTrailAt = m; this.trail.push({ x: m.x, y: m.y, t: c.trail, hot: 0, mirror: true, cut: !lm || dist(lm.x, lm.y, m.x, m.y) > c.radius * 2.5 }); }
      }
      // Whoever stands in the trail is hit in time with your pulse: as wide as your light, and harder where you had gathered light.
      const tr = c.radius * 0.72;
      if (this.cfg.stance !== 'turned') for (const e of this.enemies) {
        if (e.dead || e.fleeing || (e.trailCd -= dt) > 0) continue;
        let hot = -1;
        for (const p of this.trail) if (Math.abs(p.x - e.x) < tr && p.hot > hot && dist(p.x, p.y, e.x, e.y) < tr + e.def.radius * 0.5) hot = p.hot;
        if (hot >= 0) { e.trailCd = Math.max(0.45, c.interval * 1.9); this.lightHit(e, c.damage * 0.22 * (1 + c.gather * hot * 0.5), 'trail'); }
      }
    }
    if (c.pull > 0) {
      for (const e of this.enemies) {
        if (e.fleeing || e.dead || (e.def.cls !== 'common' && e.def.cls !== 'swarm') || e.def.boss) continue; // only the light-footed
        const dd = dist(e.x, e.y, l.x, l.y);
        if (dd < c.radius * 1.8 && dd > 6) { e.x += ((l.x - e.x) / dd) * c.pull * dt; e.y += ((l.y - e.y) / dd) * c.pull * dt; }
      }
    }
  }

  /** Daisy Chain: has the trail just crossed itself? Then everything inside the circle flares up. */
  private chain() {
    if (this.chainCd > 0) return;
    const own = this.trail.filter((p) => !p.mirror), n = own.length;
    if (n < 8 || own[n - 1].cut) return;
    const a = own[n - 2], z = own[n - 1], near = this.cfg.light.radius * 0.5;
    for (let i = n - 7; i > 0; i--) {
      if (own[i + 1].cut) return; // the ribbon was broken there
      const p = own[i], q = own[i + 1];
      if (!crosses(a, z, p, q) && dist(p.x, p.y, z.x, z.y) > near) continue;
      const pts = own.slice(i, n).map((o) => ({ x: o.x, y: o.y }));
      let area = 0;
      pts.forEach((o, k) => { const w = pts[(k + 1) % pts.length]; area += o.x * w.y - w.x * o.y; });
      if (Math.abs(area) / 2 < CHAIN.least) continue;
      this.chainCd = CHAIN.cd; this.stats.loops++;
      let hit = 0;
      for (const e of [...this.enemies]) if (!e.dead && !e.fleeing && !e.calm && inside(e, pts)) { this.lightHit(e, this.cfg.light.damage * this.cfg.light.loop, 'loop'); hit++; }
      for (const o of this.trail) if (!o.mirror) o.t = Math.min(o.t, 0.25);
      this.events.push({ t: 'loop', pts, n: hit });
      return;
    }
  }

  /** Turned on the tree: your light drives its Friends home. */
  private zapFriends(x: number, y: number, r: number, dmg: number) {
    let n = 0;
    for (const u of this.units) if (!u.dead && dist(u.x, u.y, x, y) < r + 8) { u.hp -= dmg * TURNED.light * this.cfg.snow.bite * (u.kind === 'bee' ? 0.05 : u.kind === 'engine' ? 0.02 : 1); u.flash = 0.1; n++;
      // Your light is cold now. A few pulses, and they freeze where they stand.
      if (u.kind !== 'sapling' && u.kind !== 'engine' && u.freezeT <= 0 && ++u.chill >= TURNED.chill) { u.chill = 0; u.freezeT = TURNED.ice; u.leapT = 0; this.stats.iced++; this.events.push({ t: 'unitIced', x: u.x, y: u.y }); }
      if (u.hp <= 0) { u.dead = true; this.events.push({ t: 'unitHome', x: u.x, y: u.y, kind: u.kind }); } }
    if (dist(x, y, WORLD.cx, WORLD.cy) < r + 20) { this.hurtTree(dmg * TURNED.trunk * this.cfg.snow.bite, 'light'); n++; }
    return n;
  }

  /** Light hits everything inside a circle (the light itself, the sister light, sunbeams). */
  private zap(x: number, y: number, r: number, dmg: number, source: string) {
    let n = 0;
    for (const e of this.enemies) {
      if (e.dead || e.fleeing || e.calm || dist(e.x, e.y, x, y) > r + e.def.radius * 0.5) continue;
      this.lightHit(e, dmg, source);
      n++;
    }
    // Crows: the light reveals the decoys (they vanish) and hurts the real one.
    for (const cr of this.crows) if (this.time - cr.born > 0.9 && dist(cr.x, cr.y, x, y) < r + 14) { cr.a = -1; this.events.push({ t: 'poof', x: cr.x, y: cr.y }); }
    this.crows = this.crows.filter((cr) => cr.a >= 0);
    return n;
  }

  /** One hit of light: it may set the enemy burning (light slides off helmets, so they cannot catch fire from it). */
  private lightHit(e: Enemy, dmg: number, source: string) {
    if (this.summerT > 0) dmg *= LAST.summer;
    const c = this.cfg.light;
    if (c.sunburnChance > 0 && this.rand() < c.sunburnChance && this.lightMul(e) > 0) this.sunburn(e, c.sunburnDps, 3);
    if (this.cfg.pale) { e.paleT = 1.4; this.note('pale'); }
    this.damage(e, dmg, 'light', source);
  }

  private tickLight(dt: number) {
    const l = this.light, c = this.cfg.light;
    l.tickT -= dt;
    if (l.tickT > 0 || this.hushT > 0) return;
    l.tickT += c.interval;
    this.events.push({ t: 'tick', x: l.x, y: l.y });
    if (this.cfg.stance === 'turned') { if (this.last === null) this.zapFriends(l.x, l.y, c.radius, c.damage); return; }
    // Gathering Light: the pulse carries what the light gathered on its way, and spends it on whoever it hits.
    const rest = c.steady * clamp((this.restT - STEADY.after) / (STEADY.full - STEADY.after), 0, 1);
    const before = this.stats.damageBy.light ?? 0;
    const hit = this.zap(l.x, l.y, c.radius * (this.gathered >= 1 ? 1 + c.gatherWide : 1), c.damage * (1 + c.gather * this.gathered ** 2 + rest), 'light');
    if (hit) { if (c.gather > 0 && this.gathered > 0.8) this.events.push({ t: 'gathered', x: l.x, y: l.y }); this.gathered = 0; }
    if (this.tableT > 0) {
      // The Long Table: what your light takes from them, it gives to the tree, and to every Friend sitting in it.
      const got = Math.min(this.tree.max - this.tree.hp, this.tree.max * LAST.tableMax, ((this.stats.damageBy.light ?? 0) - before) * LAST.tableTree);
      if (got > 0) { this.tree.hp += got; this.stats.treeHealed += got; }
      let fed = got > 0;
      for (const u of this.units) if (!u.dead && u.kind !== 'bee' && dist(u.x, u.y, l.x, l.y) < c.radius * 1.2 && u.hp < u.maxHp) { u.hp = Math.min(u.maxHp, u.hp + u.maxHp * LAST.tableFriend); fed = true; }
      if (fed) this.events.push({ t: 'feast' });
    }
    if (c.mirror > 0) { const m = this.mirrorPos(); this.zap(m.x, m.y, c.radius * c.mirror, c.damage * 0.8, 'mirror'); }
  }

  private updateBeams(dt: number) {
    // The next sunbeam: once a second, on whatever group is biggest right now.
    if (this.beamsLeft > 0 && (this.beamT -= dt) <= 0) {
      const left = this.enemies.filter((e) => !e.dead && !e.fleeing && !e.calm);
      if (left.length) {
        this.beamsLeft--; this.beamT = SUNBEAMS.every;
        let best = left[0], bc = -1;
        for (const e of left) { const n = left.filter((o) => dist(o.x, o.y, e.x, e.y) < 70).length; if (n > bc) { bc = n; best = e; } }
        this.beams.push({ x: best.x, y: best.y, t: SUNBEAMS.lasts, tickT: 0, land: SUNBEAMS.land });
        this.events.push({ t: 'beam', x: best.x, y: best.y, r: this.beamR() });
        this.stats.amberHit.gold = (this.stats.amberHit.gold ?? 0) + bc;
      }
    }
    for (const b of this.beams) {
      if (b.land > 0) { b.land -= dt; continue; }
      b.t -= dt;
      if ((b.tickT -= dt) <= 0) {
        b.tickT = this.cfg.light.interval;
        this.zap(b.x, b.y, this.beamR(), this.cfg.light.damage, 'sunbeams');
        // A better glass gathers more: whoever stands in it goes on burning.
        if (this.cfg.forged.lens >= 2) for (const e of this.enemies) if (!e.dead && !e.fleeing && !e.calm && dist(e.x, e.y, b.x, b.y) < this.beamR()) this.sunburn(e, this.cfg.light.sunburnDps, FORGED.burns);
      }
    }
    this.beams = this.beams.filter((b) => b.t > 0);
  }

  /** How wide a sunbeam is: as your light, or wider through the Forge-master's lens. */
  beamR() { return this.cfg.light.radius * (this.cfg.forged.lens ? FORGED.lens + 0.15 * (this.cfg.forged.lens - 1) : 1); }

  castAmber(index: number) {
    const kind = this.amber[index];
    if (!kind || this.outcome || this.fire) return;
    if (this.cfg.gifts.includes('spells') && !this.spellBack) this.giveSpellBack(); else this.amber.splice(index, 1);
    this.stats.amberUsed++;
    this.stats.amberCast[kind] = (this.stats.amberCast[kind] ?? 0) + 1;
    if (this.cfg.stance === 'turned') { this.castWinter(kind); return; }
    this.amberSpell(kind);
  }

  /** In your light, on that road, the Amber answers with winter. */
  private castWinter(kind: AmberKind) {
    this.events.push({ t: 'winter', kind });
    const near = this.units.filter((u) => !u.dead && u.kind !== 'sapling' && u.kind !== 'engine');
    if (kind === 'gold') { this.hail += WINTER_SPELL.hail; this.hailT = 0; }
    if (kind === 'green') for (const u of near) { u.freezeT = Math.max(u.freezeT, WINTER_SPELL.ice); u.leapT = 0; }
    if (kind === 'white') { this.windT = WINTER_SPELL.wind; for (const u of near) if (u.kind !== 'bee') { const d = dist(u.x, u.y, WORLD.cx, WORLD.cy) || 1; u.kx = ((u.x - WORLD.cx) / d) * 320; u.ky = ((u.y - WORLD.cy) / d) * 320; u.kT = 0.5; u.stunT = 2.5; } }
    this.stats.amberHit[kind] = (this.stats.amberHit[kind] ?? 0) + near.length;
  }

  private amberSpell(kind: AmberKind) {
    const l = this.light, r = this.cfg.light.radius * 2.6, cx = WORLD.cx, cy = WORLD.cy;
    const at = kind === 'green' ? { x: cx, y: cy, r: ROOT.reach } : { x: l.x, y: l.y, r: kind === 'white' ? 2000 : r };
    this.events.push({ t: 'amber', kind, ...at });
    let hit = 0;
    const left = this.enemies.filter((e) => !e.dead && !e.fleeing && !e.calm);
    if (kind === 'gold') {
      // Sunbeams: one a second, each on the biggest group at that moment (see updateBeams).
      this.beamsLeft += SUNBEAMS.beams + (this.cfg.forged.lens >= 3 ? 3 : 0); this.beamT = 0;
    } else {
      for (const e of left) {
        if (kind === 'green' && dist(e.x, e.y, cx, cy) < ROOT.reach + e.def.radius) {
          // Roots burst up around the tree: everyone near it is thrown back a little and trapped.
          hit++;
          if (e.def.boss) { e.holdT = 2; continue; }
          if (e.glow === 'white') continue; // fearless
          const d = dist(e.x, e.y, cx, cy) || 1, push = Math.max(0, 130 - d) + 30;
          e.x += ((e.x - cx) / d) * push; e.y += ((e.y - cy) / d) * push;
          e.rootHp = ROOT.hp * (this.chapter.scale?.hp ?? 1); e.rootT = ROOT.lasts; e.attacking = null; e.dashT = 0;
        }
        if (kind === 'white' && e.glow !== 'white') {
          if (this.cfg.forged.horn) this.dropAll(e);
          e.scareT = (e.def.boss ? 1 : 2.5) * (this.cfg.forged.horn ? FORGED.horn : 1); hit++;
        }
      }
    }
    this.stats.amberHit[kind] = (this.stats.amberHit[kind] ?? 0) + hit;
  }

  /** A lasting Spell: once a Round, or (the blue Amber) again after a while. */
  castLasting(id: LastingId) {
    const sp = this.lasting.find((l) => l.id === id);
    if (!sp || sp.cd > 0 || this.outcome || this.fire) return;
    sp.cd = (LASTING[id].again ?? Infinity) * (id === 'frost' ? this.cfg.frost.again : 1);
    sp.left--; sp.used++;
    // Only Once More: the same day again, after a breath. And whoever it belongs to notices.
    if (id !== 'frost' && sp.left > 0) sp.cd = ONCE_MORE.breath;
    if (id !== 'frost' && this.cfg.onceMore && sp.used === 2) this.notices(id);
    if (this.cfg.gifts.includes('spells') && !this.spellBack) { sp.cd = 1.5; sp.left++; this.giveSpellBack(); }
    this.stats.lasting[id] = (this.stats.lasting[id] ?? 0) + 1;
    const l = this.light, left = this.enemies.filter((e) => !e.dead && !e.fleeing && !e.calm);
    const T = 1 + ONCE_MORE.longer * this.cfg.onceMore; // the day lasts longer, too
    this.events.push({ t: 'lasting', id, x: l.x, y: l.y });
    if (id === 'frost') for (const e of left) { if (dist(e.x, e.y, l.x, l.y) < this.cfg.light.radius * 3.4 * this.cfg.frost.reach) { e.iceT = e.def.boss ? LAST.iceBoss : LAST.ice; e.slowT = 8; e.attacking = null; } }
    if (id === 'halvar') for (const e of left) this.thaw(e); // the whole Grove shakes: frost cracks on everybody
    if (id === 'halvar') for (const e of left) if (dist(e.x, e.y, l.x, l.y) < LAST.hammerReach + e.def.radius) {
      if (!e.def.boss) e.holdT = Math.max(e.holdT, 1.2);
      this.damage(e, LAST.hammer * (e.def.boss ? LAST.hammerBoss : 1) * T * (this.chapter.scale?.hp ?? 1), 'cut', 'hammer', true);
    }
    if (id === 'signe') for (const e of left) e.holdT = Math.max(e.holdT, (e.def.boss ? LAST.stillBoss : LAST.still) * T);
    if (id === 'lykt') { this.followT = LAST.lamp * T; for (const e of left) e.attacking = null; }
    if (id === 'hild') this.tableT = LAST.table * T;
    if (id !== 'frost') this.note('summer');
    if (id !== 'frost') this.summerT = Math.max(this.summerT, { halvar: 6, signe: LAST.still, lykt: LAST.lamp, hild: LAST.table }[id] * T);
  }

  /** Nothing runs out: the first Spell of the Round comes back. */
  /** You have used somebody's last summer twice in one Round: its owner comes to get it, now. Hild sits by the table and sends one of the others. */
  private notices(id: FolkId) {
    if (this.boss?.def.id === 'king') return;
    const here = (f: FolkId) => this.noticed.has(f) || this.enemies.some((e) => !e.dead && e.def.folk === f);
    const who = (id === 'hild' ? this.cfg.folkKept : [id]).find((f) => f !== 'hild' && !here(f));
    if (!who) return;
    this.noticed.add(who);
    if (this.cfg.angry === who) this.stats.angryMet = who; // he would have come later: now he is here
    const e = this.spawnEnemy(who); e.powerCd = 2; e.late = true;
    this.events.push({ t: 'angry', id: who });
  }
  private giveSpellBack() {
    this.spellBack = true; this.stats.giftsUsed.spells = 1;
    this.events.push({ t: 'gift', id: 'spells', x: this.light.x, y: this.light.y }); this.note('giftSpells');
  }

  /** Trapped enemies (green amber) wait for a friend to chop them free. */
  trapped() { return this.enemies.filter((e) => e.rootHp > 0 && !e.dead); }

  // ── Damage ──
  sunburn(e: Enemy, dps: number, dur: number) {
    if (e.dead) return;
    if (e.sunT <= 0) this.events.push({ t: 'sunburn', x: e.x, y: e.y });
    e.sunT = Math.max(e.sunT, dur);
    e.sunDps = Math.max(e.sunDps, dps);
  }

  /** How much light gets through: none past a helmet (unless Piercing Rays). */
  lightMul(e: Enemy, source = '') {
    if (source === 'sunbeams' && this.cfg.forged.lens) return 1; // the lens: iron does not stop it
    if (e.dentT > 0) return 1; // light gets in where the hammer has been
    return e.def.cls === 'helmet' ? this.cfg.light.pierce : DAMAGE_MATRIX.light[e.def.cls];
  }
  /** Burning is heat, not light: a helmet does not stop it. */
  heatMul(e: Enemy) { return e.def.cls === 'helmet' ? 1 : DAMAGE_MATRIX.light[e.def.cls]; }

  /** How much a boss takes right now. */
  bossTakes(e: Enemy) {
    if (e.state === 'stagger') return 0;
    if (e.def.id === 'ironJarl') return e.state === 'stuck' ? BOSS.stuckMul : e.state === 'guard' ? 0.2 : 1;
    if (e.def.id === 'hild') return e.state === 'sing' ? 2 : 1;
    // Captain Vide has been cold for a hundred years. Warmth is what he cannot stand against.
    if (e.def.id === 'vide') return e.phase >= 2 ? VIDE.takes[Math.min(3, this.litHearths())] : e.windT > 0 ? 1.4 : 1;
    if (e.def.id === 'king') return e.state === 'shaken' ? KING.shaken : e.phase === 0 ? 1 : dist(e.x, e.y, this.light.x, this.light.y) < this.cfg.light.radius + 26 ? 1 : e.phase === 1 ? KING.cover : KING.loose;
    return e.state === 'crows' ? 1.5 : 1;
  }

  /** The frost is gone: he blinks, and anyone can drive him off now. */
  private thaw(e: Enemy) {
    if (e.frost <= 0) return;
    e.frost = 0; e.thawT = COLD.after; this.stats.thawed++;
    this.events.push({ t: 'thaw', x: e.x, y: e.y });
    if (this.cfg.asleep.halvar && !e.def.boss && !e.def.folk) { e.handsT = this.cfg.asleep.halvar; this.events.push({ t: 'putDown', x: e.x, y: e.y }); this.note('putDown'); }
  }
  /** Her Song: a Friend has fallen, and everyone near stops to listen. */
  private song(u: Unit) {
    if (!this.cfg.asleep.signe || u.kind === 'bee' || u.kind === 'sapling' || this.time < this.songAt) return;
    this.songAt = this.time + this.cfg.asleep.signe + ASLEEP.songRest;
    for (const e of this.enemies) if (!e.dead && !e.calm && !e.fleeing && dist(e.x, e.y, u.x, u.y) < ASLEEP.song) e.holdT = Math.max(e.holdT, e.def.boss ? 0.8 : this.cfg.asleep.signe);
    this.events.push({ t: 'song', x: u.x, y: u.y, r: ASLEEP.song }); this.note('song');
  }

  damage(e: Enemy, amount: number, type: DamageType, source: string, big = false) {
    if (e.dead || e.calm) return;
    if (this.shields) {
      if (e.shield > 0) {
        // A shield of ice: light melts it, and nothing else does.
        if (type !== 'light') { if (this.rand() < 0.3) this.events.push({ t: 'clink', x: e.x, y: e.y }); return; }
        this.stats.damageBy[source] = (this.stats.damageBy[source] ?? 0) + Math.min(amount, e.shield);
        e.shield -= amount * this.cfg.light.melt; e.flash = 0.06;
        if (e.shield <= 0) this.shieldGone(e);
        return;
      }
      if (this.behindShield(e)) { if (this.rand() < 0.15) this.events.push({ t: 'clink', x: e.x, y: e.y }); return; }
    }
    if (e.frost > 0) {
      // Frost: only light gets through. Friends' bites and iron just clink.
      // With Winter Coats on they bite through it, if not as hard.
      // While it is summer in the Grove, frost is no more than wet clothes.
      const share = Math.max(source === 'rebel' ? REBEL.cracks : 0, this.cfg.coats, this.summerT > 0 ? LAST.soft : 0), bite = type !== 'light' && share > 0 && source !== 'barbs';
      if (type !== 'light' && !bite) { if (this.rand() < 0.3) this.events.push({ t: 'clink', x: e.x, y: e.y }); return; }
      const melt = (bite ? amount * share : amount * this.cfg.light.melt * this.lightMul(e, source)) * (e.slowT > 0 ? 1.5 : 1);
      this.stats.damageBy[source] = (this.stats.damageBy[source] ?? 0) + Math.min(melt, e.frost);
      e.flash = 0.06;
      if (melt >= e.frost) this.thaw(e); else e.frost -= melt;
      return;
    }
    if (e.glow === 'green') amount *= 0.55; // bark for a shield
    let m = type === 'light' ? (source === 'sunburn' ? this.heatMul(e) : this.lightMul(e, source)) : DAMAGE_MATRIX[type][e.def.cls];
    if (e.slowT > 0) m *= 1.5; // frostbitten
    if (this.summerT > 0 && LIVING.has(source)) m *= LAST.lively; // everything that lives wakes up
    if (e.def.numb && type !== 'light') m *= e.def.numb;
    if (e.def.boss) m *= this.bossTakes(e);
    let dealt = amount * m;
    if (dealt <= 0) return;
    // A boss cannot lose more than one third in one go: at each third he staggers.
    if (e.def.boss && e.phase < 2) {
      const floor = (e.maxHp * (2 - e.phase)) / 3;
      if (e.hp - dealt <= floor) {
        dealt = e.hp - floor;
        e.hp = floor;
        e.phase++; e.powerCd = 1; e.used = false; e.windT = 0;
        this.events.push({ t: 'phase', boss: e.def.id, phase: e.phase });
        e.state = 'stagger'; e.stateT = BOSS.stagger; e.calling = 0;
        this.crows = [];
        this.events.push({ t: 'bossStagger', x: e.x, y: e.y });
        this.stats.damageBy[source] = (this.stats.damageBy[source] ?? 0) + dealt;
        return;
      }
    }
    dealt = Math.min(dealt, e.hp);
    e.hp -= dealt;
    this.stats.damageBy[source] = (this.stats.damageBy[source] ?? 0) + dealt;
    if (source !== 'sunburn') { e.flash = 0.1; this.events.push({ t: 'hit', x: e.x, y: e.y, type, big }); }
    if (e.hp <= 0) this.kill(e, source);
  }

  private note(key: string) {
    if (this.notes.has(key)) return;
    this.notes.add(key);
    this.events.push({ t: 'note', key });
  }

  /** Whatever he was carrying falls to the ground: a Log, Amber or a Shard. */
  private dropAll(e: Enemy) {
    if (e.carrying) {
      // Scared off, he drops the Log. The Light can pick it up.
      this.drops.push({ id: this.nextId++, x: e.x, y: e.y, progress: 0, t: LOG.lasts });
      if (e.heavy) { this.drops.push({ id: this.nextId++, x: e.x + 34, y: e.y + 12, progress: 0, t: LOG.lasts }); this.stats.heavy++; }
      this.events.push({ t: 'logDrop', x: e.x, y: e.y });
    }
    if (e.amber) {
      // A frost digger drops the Amber he dug up. The Light can pick it up.
      this.drops.push({ id: this.nextId++, x: e.x, y: e.y, progress: 0, t: LOG.lasts, amber: e.amber, folk: e.amberOf ?? undefined });
      this.stats.amberDropped++;
      this.events.push({ t: 'amberDrop', x: e.x, y: e.y });
      this.note('amberDrop');
    }
    if (e.shard) this.shards.push({ id: this.nextId++, x: e.x, y: e.y, vx: 0, vy: 0, kind: e.shard, t: RACE.lasts, progress: 0 });
    e.carrying = false; e.heavy = false; e.amber = null; e.amberOf = null; e.shard = null; e.chops = 0;
  }

  private kill(e: Enemy, source: string) {
    e.dead = true;
    this.dropAll(e);
    if (e.def.breaks) for (let i = 0; i < 3; i++) this.pending.push({ at: this.time + 0.25 + i * 0.1, enemy: e.def.breaks, x: e.x + (i - 1) * 34, y: e.y + (i === 1 ? 18 : 0) });
    if (e.digT > 0) {
      // Driven off while he dug: the spot stays half open, so you are done sooner.
      const d = this.digs.find((o) => o.state === 'open' && dist(o.x, o.y, e.x, e.y) < 30);
      if (d) d.progress = Math.max(d.progress, Math.min(0.8, e.digT / this.theirDig()) * this.digNeeds(d));
    }
    if (this.boss?.def.id === 'vide' && !this.boss.dead && this.boss.phase >= 1 && ['woodcutter', 'foreman', 'thrower'].includes(e.def.id) && this.fallen.length < VIDE.most && this.isCold(e.x, e.y)) {
      // On frozen ground he lies where he fell, and the Captain can raise him again. Warm him first.
      this.fallen.push({ id: this.nextId++, x: e.x, y: e.y, t: VIDE.fallen, enemy: e.def.id, free: 0 });
      this.events.push({ t: 'fallen', x: e.x, y: e.y }); this.note('fallen');
    }
    const s = this.stats;
    s.kills[e.def.id] = (s.kills[e.def.id] ?? 0) + 1;
    s.killsBy[source] = (s.killsBy[source] ?? 0) + 1;
    s.rings += e.def.rings;
    this.events.push(e.def.snow ? { t: 'melt', x: e.x, y: e.y, big: !!e.def.breaks } : { t: 'die', x: e.x, y: e.y, enemy: e.def.id, boss: !!e.def.boss });
    if (e.def.boss) {
      s.bossKilled = true;
      if (MERCY_FOR[e.def.id]) this.beginMercy(e, MERCY_FOR[e.def.id]);
      this.crows = [];
      this.events.push({ t: 'bossBeaten' });
      this.pending = []; this.fallen = []; this.memories = []; this.dark = 0;
      for (const o of this.enemies) if (!o.dead && !o.calm) { o.fleeing = true; o.sunT = 0; }
    }
  }

  private beginMercy(e: Enemy, kind: Mercy['kind']) {
    // Somewhere the light can reach, and not behind the trunk.
    let x = clamp(e.x, 130, WORLD.w - 130), y = clamp(e.y, 560, WORLD.h - 480);
    if (kind === 'roll') { x = clamp(x, 230, WORLD.w - 230); y = y < WORLD.cy ? Math.min(y, WORLD.cy - 330) : Math.max(y, WORLD.cy + 250); y = clamp(y, 600, 1330); }
    else if (dist(x, y, WORLD.cx, WORLD.cy) < 175) { const d = dist(x, y, WORLD.cx, WORLD.cy) || 1; if (d < 5) y += 175; else { x = WORLD.cx + ((x - WORLD.cx) / d) * 175; y = WORLD.cy + ((y - WORLD.cy) / d) * 175; } }
    const men = kind === 'roll' ? [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + (i / 5) * 2 * Math.PI + 0.35; return { x: clamp(x + Math.cos(a) * MERCY.ring, 50, WORLD.w - 50), y: y + Math.sin(a) * MERCY.ring, p: 0 }; }) : [];
    this.mercy = { kind, x, y, t: 0, p: 0, from: dist(x, y, BEDS_POS.x, BEDS_POS.y), done: 0, walking: false, men };
    this.stopT = 0; this.axes = []; this.motes = []; this.rot = 0;
  }
  private spare(m: Mercy, dt: number) {
    const l = this.light, was = m.p, tell = (what: 'start' | 'step' | 'done' | 'wait', n = 0) => this.events.push({ t: 'mercy', kind: m.kind, what, n, x: m.x, y: m.y });
    const t0 = m.t; m.t += dt;
    if (m.done > 0) { if ((m.done += dt) > MERCY.after) this.finish('win'); return; }
    if (m.t < MERCY.wait) return;
    if (t0 < MERCY.wait) tell('start');
    const near = dist(l.x, l.y, m.x, m.y);
    if (m.kind === 'thaw') { if (near < MERCY.reach) m.p = Math.min(1, m.p + dt / MERCY.thaw); }
    else if (m.kind === 'lead') {
      // She follows the light, and stops when she cannot see it any more. Round the tree, not through it.
      const walks = near < MERCY.follow && near > MERCY.stay;
      if (m.walking && near >= MERCY.follow) tell('wait');
      m.walking = walks;
      if (walks) {
        let nx = m.x + ((l.x - m.x) / near) * MERCY.walk * dt, ny = m.y + ((l.y - m.y) / near) * MERCY.walk * dt;
        const d = dist(nx, ny, WORLD.cx, WORLD.cy);
        if (d < 120) { const side = nx < WORLD.cx ? -1 : 1; nx = WORLD.cx + ((nx - WORLD.cx) / (d || 1)) * 120 + side * MERCY.walk * dt; ny = WORLD.cy + ((ny - WORLD.cy) / (d || 1)) * 120; }
        m.x = nx; m.y = ny;
      }
      const left = dist(m.x, m.y, BEDS_POS.x, BEDS_POS.y);
      m.p = left < MERCY.door ? 1 : Math.max(m.p, Math.min(0.99, 1 - left / Math.max(200, m.from)));
    } else {
      const man = m.men.find((o) => o.p < 1 && dist(o.x, o.y, l.x, l.y) < MERCY.reach);
      if (man) { man.p = Math.min(1, man.p + dt / MERCY.man); if (man.p >= 1) { const n = m.men.filter((o) => o.p >= 1).length; m.p = n / m.men.length; if (n < m.men.length) this.events.push({ t: 'mercy', kind: 'roll', what: 'step', n, x: man.x, y: man.y }); } }
    }
    if (m.kind !== 'roll') [0.33, 0.68].forEach((k, i) => { if (was < k && m.p >= k && m.p < 1) tell('step', i + 1); });
    if (m.t > MERCY.most) { m.p = 1; for (const o of m.men) o.p = 1; } // you went to make tea
    if (m.p >= 1) { m.done = dt; tell('done'); }
  }

  // ── Friends ──
  private updateUnits(dt: number) {
    const l = this.light;
    for (const u of this.units) {
      u.flash = Math.max(0, u.flash - dt);
      u.attackT -= dt;
      u.warm = dist(u.x, u.y, l.x, l.y) < this.cfg.light.radius;
      if (u.kT > 0) {
        // thrown by a boss's big move
        u.kT -= dt; u.x = clamp(u.x + u.kx * dt, 20, WORLD.w - 20); u.y = clamp(u.y + u.ky * dt, 260, WORLD.h - 40);
        continue;
      }
      if (u.downT > 0) {
        // Nobody is gone: he gets up again, covered in frost.
        if ((u.downT -= dt) <= 0) { u.hp = u.maxHp * 0.7; u.cold = true; this.events.push({ t: 'unitUp', x: u.x, y: u.y }); }
        continue;
      }
      if (u.kind === 'sapling' || u.kind === 'engine') { u.kT = u.stunT = u.freezeT = 0; continue; }
      if (this.last !== null) continue; // nobody defends the tree any more
      u.leapCd -= dt;
      if (u.leapT > 0) { this.leaping(u, dt); continue; }
      if (u.stunT > 0) { u.stunT -= dt; continue; }
      if (u.freezeT > 0) { u.freezeT -= dt; continue; }
      if (u.lifeT > 0 && (u.lifeT -= dt) <= 0) { u.dead = true; this.events.push({ t: 'unitDie', x: u.x, y: u.y }); continue; }
      if (u.lureT > 0) {
        // Following Master Lykt home, and forgetting the tree.
        u.lureT -= dt;
        const by = this.enemies.find((e) => e.id === u.lureBy && !e.dead && !e.fleeing);
        if (by && !(this.cfg.warmAllies && u.warm)) { this.step(u, by.x + Math.cos(u.spot) * 30, by.y + Math.sin(u.spot) * 30, 70, dt); continue; }
        u.lureT = 0;
      }
      // Friends are slow on frozen ground, unless the frost is in them already.
      const d = !u.cold && !this.cfg.coats && this.isCold(u.x, u.y) ? dt * COLD.slow : dt;
      if (this.cfg.asleep.hild && u.kind !== 'bee' && this.eating(u, d)) continue;
      if (u.kind === 'bee') this.bee(u, d); else if (u.kind === 'fox') this.fox(u, d); else if (u.kind === 'rebel' || u.kind === 'militia') this.rebel(u, d); else this.hedgehog(u, d);
    }
    // Keep friends apart, so you can see how many there are.
    const us = this.units;
    for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) {
      const a = us[i], b = us[j];
      if (a.kind === 'sapling' || b.kind === 'sapling' || a.kind === 'engine' || b.kind === 'engine') continue;
      if ((a.kind === 'bee') !== (b.kind === 'bee')) continue;
      const min = a.kind === 'bee' ? 16 : 26, dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), push = (min - d) / 2;
      a.x -= (dx / d) * push; a.y -= (dy / d) * push; b.x += (dx / d) * push; b.y += (dy / d) * push;
    }
  }

  private liveTarget(u: Unit) {
    return u.target !== null ? this.enemies.find((e) => e.id === u.target && !e.dead && !e.fleeing) : undefined;
  }

  private melee(u: Unit, tgt: Enemy, speed: number, interval: number, dmg: number, type: DamageType, source: string, dt: number) {
    if (dist(tgt.x, tgt.y, u.x, u.y) > 12 + tgt.def.radius + 4) this.step(u, tgt.x, tgt.y, speed, dt);
    else {
      u.dir = tgt.x >= u.x ? 1 : -1;
      if (u.attackT <= 0) { u.attackT = interval; if (this.cfg.dent && (u.kind === 'rebel' || u.kind === 'hedgehog')) { tgt.dentT = 3; if (tgt.def.cls === 'armored') this.note('dent'); } this.damage(tgt, dmg * (u.warm ? 1.25 : 1) * (this.cfg.shelter && this.atTrunk(u) ? 1 + this.cfg.shelter * 5 : 1) * (u.torkel ? TORKEL.damage : 1), type, source); }
    }
  }

  /** In the air, or rolling: a fox lands on whoever it jumped at; a hedgehog hurts everyone on its way. */
  private leaping(u: Unit, dt: number) {
    u.leapT -= dt;
    u.x = clamp(u.x + u.lx * dt, 20, WORLD.w - 20); u.y = clamp(u.y + u.ly * dt, 260, WORLD.h - 40);
    if (u.kind === 'hedgehog') {
      for (const e of this.enemies) if (!e.dead && !e.fleeing && !e.calm && !e.def.floats && !u.rollHits.includes(e.id) && dist(e.x, e.y, u.x, u.y) < e.def.radius + 18) { u.rollHits.push(e.id); this.damage(e, this.cfg.hedgehog.damage * ROLL.hits, 'crush', 'roll'); }
      return;
    }
    if (u.leapT > 0) return;
    const e = this.enemies.find((o) => o.id === u.target && !o.dead && !o.fleeing);
    if (!e || dist(e.x, e.y, u.x, u.y) > 60) return;
    if (e.frost > 0) this.thaw(e); // the ice cracks under it
    if (!e.def.boss) e.holdT = Math.max(e.holdT, FOX.hold);
    this.events.push({ t: 'pounce', x: e.x, y: e.y });
    this.damage(e, this.cfg.hedgehog.damage * FOX.pounce, 'cut', 'fox');
  }

  private hedgehog(u: Unit, dt: number) {
    if (this.cfg.hedgehog.roll && u.leapCd <= 0) {
      // A crowd in front of it: curl up, and through.
      const at = this.enemies.find((e) => this.fair(e) && !e.def.boss && dist(e.x, e.y, WORLD.cx, WORLD.cy) < 250 && dist(e.x, e.y, u.x, u.y) > ROLL.near && dist(e.x, e.y, u.x, u.y) < ROLL.far && this.enemies.some((o) => o !== e && !o.dead && dist(o.x, o.y, e.x, e.y) < 60));
      if (at) {
        const d = dist(at.x, at.y, u.x, u.y);
        u.lx = ((at.x - u.x) / d) * ROLL.speed; u.ly = ((at.y - u.y) / d) * ROLL.speed; u.leapT = ROLL.lasts; u.leapCd = this.cfg.hedgehog.roll; u.rollHits = []; u.dir = u.lx > 0 ? 1 : -1;
        this.events.push({ t: 'roll', x: u.x, y: u.y });
        return;
      }
    }
    const s = this.cfg.hedgehog, l = this.light, guard = 240;
    let tgt = this.liveTarget(u);
    if (!tgt || dist(tgt.x, tgt.y, WORLD.cx, WORLD.cy) > guard + 40) {
      tgt = undefined; let best = Infinity;
      for (const e of this.enemies) {
        if (!this.fair(e) || dist(e.x, e.y, WORLD.cx, WORLD.cy) > guard) continue;
        const score = dist(e.x, e.y, u.x, u.y) + dist(e.x, e.y, WORLD.cx, WORLD.cy) * 0.6 - (e.def.cls === 'armored' || e.def.cls === 'helmet' ? 80 : 0);
        if (score < best) { best = score; tgt = e; }
      }
      u.target = tgt ? tgt.id : null;
    }
    if (tgt) this.melee(u, tgt, s.speed, s.interval, s.damage, 'crush', 'hedgehog', dt);
    else {
      this.step(u, WORLD.cx + (l.x - WORLD.cx) * 0.3 + Math.cos(u.spot) * 70, WORLD.cy + (l.y - WORLD.cy) * 0.3 + Math.sin(u.spot) * 70, s.speed * 0.6, dt);
    }
  }

  private fox(u: Unit, dt: number) {
    // Hit and run: badly hurt, the fox runs back to its Den and heals before it goes out again.
    if (u.hp < u.maxHp * FOX.flee) u.healing = true;
    if (u.healing) {
      u.target = null;
      if (dist(u.x, u.y, FOX_DEN.x, FOX_DEN.y) > 16) this.step(u, FOX_DEN.x, FOX_DEN.y, 210, dt);
      else { u.hp = Math.min(u.maxHp, u.hp + u.maxHp * FOX.heal * dt); if (u.hp >= u.maxHp) u.healing = false; }
      return;
    }
    // A Shard close by? The fox fetches it.
    let sh: Shard | undefined, sd = 260;
    for (const o of this.shards) { const d = dist(o.x, o.y, u.x, u.y); if (d < sd) { sd = d; sh = o; } }
    if (sh) { this.step(u, sh.x, sh.y, 230, dt); if (sd < 20 && sh.t > 0) this.takeShard(sh); return; }
    let tgt = this.liveTarget(u);
    if (!tgt) {
      let best = Infinity;
      for (const e of this.enemies) {
        // Frost does not worry a fox: it cracks when it lands. Heavy Logs it leaves to you, if you want to wait for them.
        if (e.dead || e.fleeing || e.calm || e.def.floats || e.def.boss) continue;
        const others = this.units.some((o) => o !== u && o.kind === 'fox' && o.target === e.id);
        const score = dist(e.x, e.y, u.x, u.y) - (e.def.thrower ? 1200 : e.def.snuffer ? 700 : 0) - (e.amber ? 1000 : e.shard ? 800 : e.def.digger ? 600 : 0) + (others ? 400 : 0);
        if (score < best) { best = score; tgt = e; }
      }
      u.target = tgt ? tgt.id : null;
    }
    if (tgt && u.leapCd <= 0 && dist(tgt.x, tgt.y, u.x, u.y) < FOX.leap) {
      u.leapT = FOX.leapT; u.leapCd = FOX.cd; u.lx = (tgt.x - u.x) / FOX.leapT; u.ly = (tgt.y - u.y) / FOX.leapT; u.dir = u.lx > 0 ? 1 : -1;
      return;
    }
    if (tgt) this.melee(u, tgt, 215, 0.6, this.cfg.hedgehog.damage * FOX.bite, 'cut', 'fox', dt);
    else this.step(u, WORLD.cx + Math.cos(u.spot) * 120, WORLD.cy + Math.sin(u.spot) * 120, 100, dt);
  }

  /** A rebel: one of the Forge-master's people. Goes for the nearest enemy around the tree with a hammer. */
  private rebel(u: Unit, dt: number) {
    let tgt = this.liveTarget(u);
    if (!tgt || (tgt.frost > 0 && !this.cfg.coats && u.kind !== 'rebel')) {
      tgt = undefined; let best = Infinity;
      for (const e of this.enemies) {
        if (!(this.fair(e) || (u.kind === 'rebel' && e.frost > 0 && !e.dead && !e.fleeing && !e.calm && !e.def.floats)) || dist(e.x, e.y, WORLD.cx, WORLD.cy) > REBEL.reach) continue;
        const d = dist(e.x, e.y, u.x, u.y) - (e.def.id === 'machine' ? 200 : 0);
        if (d < best) { best = d; tgt = e; }
      }
      u.target = tgt ? tgt.id : null;
    }
    if (tgt) this.melee(u, tgt, 100, 0.8, u.kind === 'militia' ? MILITIA.damage * (this.chapter.scale?.damage ?? 1) * 1.15 : this.cfg.rebel.damage * Math.min(this.chapter.winter || this.chapter.midwinter ? 1.5 : 1.9, (this.chapter.scale?.hp ?? 1) ** 0.5), 'crush', u.kind, dt);
    else this.step(u, WORLD.cx + Math.cos(u.spot) * 110, WORLD.cy + Math.sin(u.spot) * 110, 80, dt);
  }

  /** Someone a Friend on the ground can go for: thawed, awake, not one of the Sleepless going home. */
  private fair(e: Enemy) { return !e.dead && !e.fleeing && !e.calm && !e.def.floats && (e.frost <= 0 || this.cfg.coats > 0 || this.summerT > 0); }

  private bee(u: Unit, dt: number) {
    const b = this.cfg.bees;
    // Tired bees fly home and rest in the hive. The queen never tires.
    if (u.restT > 0) {
      u.target = null;
      if (dist(u.x, u.y, HIVE_POS.x, HIVE_POS.y) > 12) this.step(u, HIVE_POS.x, HIVE_POS.y, 200, dt);
      else {
        if (b.honey && u.stings < 0) {
          const h = Math.min(this.tree.max - this.tree.hp, this.tree.max * b.honey);
          u.stings = 0;
          if (h > 0) { this.tree.hp += h; this.stats.treeHealed += h; this.events.push({ t: 'honey', x: u.x, y: u.y }); }
        }
        u.restT -= dt;
      }
      return;
    }
    let tgt = this.liveTarget(u);
    if (!tgt) {
      let best = Infinity;
      for (const e of this.enemies) {
        if (e.dead || e.fleeing || e.calm || e.frost > 0 || dist(e.x, e.y, WORLD.cx, WORLD.cy) > 560) continue;
        const hard = e.def.cls === 'armored' || e.def.cls === 'spirit';
        const score = dist(e.x, e.y, u.x, u.y) * 0.5 + dist(e.x, e.y, WORLD.cx, WORLD.cy) - (e.def.skittish ? 400 : 0) + (hard ? (u.queen ? -200 : 300) : 0);
        if (score < best) { best = score; tgt = e; }
      }
      u.target = tgt ? tgt.id : null;
    }
    if (tgt) {
      if (dist(tgt.x, tgt.y, u.x, u.y) > tgt.def.radius + 6) this.step(u, tgt.x, tgt.y, 250, dt);
      else if (u.attackT <= 0) {
        u.attackT = 0.45;
        // The queen's sting goes through armour.
        if (u.queen) this.damage(tgt, b.damage * 3, 'crush', 'queen');
        else { this.damage(tgt, b.damage, 'sting', 'bee'); if (++u.stings >= BEES.stings) { u.stings = b.honey ? -1 : 0; u.restT = BEES.rest; } }
      }
    } else {
      const home = HIVE_POS;
      const a = this.time * 2.2 + u.spot, r = 28 + (u.id % 4) * 9;
      this.step(u, home.x + Math.cos(a) * r, home.y + Math.sin(a) * r, 200, dt);
    }
  }

  private step(o: { x: number; y: number; dir: number; walk: number }, x: number, y: number, speed: number, dt: number) {
    const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy);
    if (d < 2) return;
    const st = Math.min(d, speed * dt);
    o.x += (dx / d) * st; o.y += (dy / d) * st;
    if (Math.abs(dx) > 1) o.dir = dx > 0 ? 1 : -1;
    o.walk += st;
  }

  private hurtUnit(u: Unit, amount: number) {
    if (u.kind === 'engine') return;
    u.hp -= amount; u.flash = 0.12;
    if (u.hp <= 0 && !u.dead && u.downT <= 0 && this.cfg.gifts.includes('friends') && u.lifeT <= 0 && u.kind !== 'sapling') {
      u.downT = GIFT.friends; u.target = null; this.stats.giftsUsed.friends = (this.stats.giftsUsed.friends ?? 0) + 1;
      this.events.push({ t: 'gift', id: 'friends', x: u.x, y: u.y }); this.note('giftFriends'); this.song(u);
      return;
    }
    if (u.hp <= 0 && !u.dead && u.downT <= 0) { u.dead = true; this.events.push({ t: 'unitDie', x: u.x, y: u.y }); this.song(u); }
  }

  private freezeUnit(u: Unit, dur: number) {
    if (u.kind === 'bee' || u.kind === 'sapling' || u.kind === 'engine' || (this.cfg.warmAllies && u.warm)) return;
    if (u.freezeT <= 0) this.events.push({ t: 'freeze', x: u.x, y: u.y });
    u.freezeT = Math.max(u.freezeT, dur);
  }

  // ── Enemies ──
  private onChannel(x: number, y: number) {
    for (const c of this.chapter.channels ?? []) for (let i = 0; i < c.length - 1; i++) {
      if (segDist(x, y, c[i][0], c[i][1], c[i + 1][0], c[i + 1][1]) < 42) return true;
    }
    return false;
  }

  /** Walking speed, with frostbite and Shards counted in. */
  private pace(e: Enemy) { return e.def.speed * (this.cfg.stance === 'turned' && (this.windT > 0 || dist(e.x, e.y, this.light.x, this.light.y) < this.cfg.light.radius * 2) ? TURNED.lead * (this.windT > 0 ? 1.3 : 1) : 1) * (e.slowT > 0 ? 0.4 : 1) * (e.paleT > 0 && !e.def.boss ? 1 - this.cfg.pale : 1) * (e.glow === 'gold' ? 1.5 : 1) * (e.rush > 0 ? 1.7 : 1); }

  private updateEnemies(dt: number) {
    const cx = WORLD.cx, cy = WORLD.cy, l = this.light, c = this.cfg.light;
    const trapped = this.trapped();
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt);
      e.jumpCd -= dt;
      if (e.slowT > 0) e.slowT -= dt;
      if (e.paleT > 0) e.paleT -= dt;
      if (e.dentT > 0) e.dentT -= dt;
      if (e.rush > 0) e.rush -= dt;
      if (this.chapter.winter) { this.chill(e, dt); if (e.dead) continue; }
      if (e.sunT > 0) {
        e.sunT -= dt;
        this.damage(e, e.sunDps * dt, 'light', 'sunburn');
        if (e.dead) continue;
        if (!e.def.boss && (e.spreadT -= dt) <= 0) this.spreadFire(e);
      }
      if (e.kT > 0) { e.kT -= dt; e.x = clamp(e.x + e.kx * dt, 10, WORLD.w - 10); e.y = clamp(e.y + e.ky * dt, 240, WORLD.h - 20); e.attacking = null; continue; }
      if (e.iceT > 0) { e.iceT -= dt; e.attacking = null; continue; }
      if (this.last !== null || this.burningT > 0) { e.attacking = null; continue; }
      if (e.rootHp > 0) {
        e.rootT -= dt; e.attacking = null;
        // Iron Thorns: the roots bite whoever they hold.
        if (this.cfg.forged.barbs) { if (e.frost > 0) this.thaw(e); this.damage(e, e.maxHp * FORGED.barbs * dt, 'crush', 'barbs'); if (e.dead) continue; }
        if (e.rootT <= 0) e.rootHp = 0;
        continue;
      }
      if (e.fleeing || e.scareT > 0) {
        e.scareT -= dt;
        const a = Math.atan2(e.y - cy, e.x - cx);
        this.step(e, e.x + Math.cos(a) * 100, e.y + Math.sin(a) * 100, e.def.speed * 2.2, dt);
        e.attacking = null;
        if (e.fleeing && (e.x < -80 || e.x > WORLD.w + 80 || e.y < 120 || e.y > WORLD.h + 80)) e.dead = true;
        continue;
      }
      if (e.calm) { if (e.def.villager) this.villager(e, dt); else this.sleepless(e, dt); continue; }
      if (e.holdT > 0) { e.holdT -= dt; e.attacking = null; continue; }
      if (e.handsT > 0) { e.handsT -= dt; e.attacking = null; continue; }
      // The Bosses as well: Master Lykt leads everybody home.
      if (this.followT > 0 && e.def.id !== 'king') { e.attacking = null; this.step(e, l.x, l.y, e.def.speed * 1.15, dt); continue; }
      if (e.lureT > 0) {
        // Master Lykt is leading him home. He seems to think that is where he is going.
        e.lureT -= dt;
        const by = this.enemies.find((o) => o.id === e.lureBy && !o.dead);
        if (by && !e.def.boss) { e.attacking = null; if (dist(e.x, e.y, by.x, by.y) > 40) this.step(e, by.x, by.y, 80, dt); continue; }
        e.lureT = 0;
      }
      if (e.shard) {
        // A Shard goes north like everything else.
        e.attacking = null;
        this.step(e, GATE_POS.x, GATE_POS.y, this.pace(e) * RACE.carrySpeed * (1 - this.cfg.tree.grasp), dt);
        if (dist(e.x, e.y, GATE_POS.x, GATE_POS.y) < 30) {
          e.dead = true; this.stats.shardsLost++;
          this.events.push({ t: 'shardLost', x: e.x, y: e.y, kind: e.shard });
          this.note('shardAway');
          // Three make one, for them as well.
          if (++this.shardsNorth >= RACE.perAmber) { this.shardsNorth = 0; this.pending.push({ at: this.time + 4, enemy: 'foreman', x: GATE_POS.x, y: GATE_POS.y, glow: e.shard }); this.note('amberAway'); }
        }
        continue;
      }
      if (e.carrying) {
        // A Carrier walks home with his Log. He does not fight. In Autumn everything goes to the frost gate.
        const home = this.chapter.frosted ? GATE_POS : CAMP_POS;
        e.attacking = null;
        this.step(e, home.x, home.y, this.pace(e) * LOG.carrySpeed * (1 - this.cfg.tree.grasp), dt);
        if (!e.heavy && dist(e.x, e.y, WORLD.cx, WORLD.cy) > WORLD.treeR + HEAVY * dist(home.x, home.y, WORLD.cx, WORLD.cy)) {
          // He has picked up what the others dropped on the way: two Logs, if you dare to wait for him.
          e.heavy = true; this.events.push({ t: 'heavy', x: e.x, y: e.y }); this.note('heavy');
        }
        if (dist(e.x, e.y, home.x, home.y) < 30) {
          e.dead = true;
          this.stats.logsAway += e.heavy ? 2 : 1;
          this.events.push({ t: 'logAway', x: e.x, y: e.y });
          this.note('logAway');
        }
        continue;
      }
      if (e.def.boss) { if (e.def.id === 'ironJarl') this.jarl(e, dt); else if (e.def.id === 'hild') this.hild(e, dt); else if (e.def.id === 'vide') this.vide(e, dt); else if (e.def.id === 'king') this.king(e, dt); else this.hag(e, dt); continue; }
      if (e.def.digger && this.digger(e, dt)) continue;
      if (e.def.snuffer && this.snuffer(e, dt)) continue;
      if (e.def.shield && this.march(e, dt)) continue;
      if (e.def.folk && this.angry(e, dt)) continue;
      if (this.shards.length && this.grabShard(e, dt)) continue;
      if (e.dashT > 0) { e.dashT -= dt; e.x += e.dashX * 420 * dt; e.y += e.dashY * 420 * dt; e.attacking = null; continue; }
      if (e.def.skittish) {
        const dl = dist(e.x, e.y, l.x, l.y);
        if (dl < c.radius + e.def.radius) e.litT += dt; else e.litT = 0;
        if (e.litT > 0.15 && e.jumpCd <= 0) {
          const ax = (e.x - l.x) / (dl || 1), ay = (e.y - l.y) / (dl || 1), side = this.rand() < 0.5 ? 1 : -1;
          let dx = ax - ay * side * 0.8, dy = ay + ax * side * 0.8;
          const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
          e.dashX = dx; e.dashY = dy; e.dashT = 0.3; e.jumpCd = 1.1; e.litT = 0;
          this.events.push({ t: 'jump', x: e.x, y: e.y });
          continue;
        }
      }
      // Frost wisps freeze any friend they touch.
      if (e.def.chills && (e.powerCd -= dt) <= 0) {
        e.powerCd = FOGNIGHT.breath;
        if (this.units.some((u) => !u.dead && u.kind !== 'bee' && dist(u.x, u.y, e.x, e.y) < e.def.chills!)) {
          this.events.push({ t: 'breath', x: e.x, y: e.y, r: e.def.chills });
          for (const u of this.units) if (dist(u.x, u.y, e.x, e.y) < e.def.chills) this.freezeUnit(u, FOGNIGHT.frozen);
        }
      }
      if (e.def.freezes) for (const u of this.units) if (!u.dead && dist(u.x, u.y, e.x, e.y) < e.def.radius + 14) this.freezeUnit(u, 3);
      const blocker = e.def.floats ? undefined : this.blocker(e);
      // A sapling close by? No woodcutter can walk past a small tree.
      if (!blocker && this.cfg.saplings && !e.def.thrower && !e.def.floats && !e.def.snuffer) {
        const s = this.units.find((u) => u.kind === 'sapling' && !u.dead && dist(u.x, u.y, e.x, e.y) < SAPLING.calls && dist(e.x, e.y, WORLD.cx, WORLD.cy) > SAPLING.ring - 40);
        if (s) { e.attacking = null; this.step(e, s.x, s.y, this.pace(e), dt); continue; }
      }
      const dTree = dist(e.x, e.y, cx, cy);
      // A trapped friend nearby? Chop the roots and free them first.
      if (!blocker && trapped.length && !e.def.floats && !e.def.thrower) {
        let mate: Enemy | undefined, md = 200;
        for (const t of trapped) { const d = dist(t.x, t.y, e.x, e.y); if (t.rootHp > 0 && d < md) { md = d; mate = t; } }
        if (mate) {
          if (md > e.def.radius + mate.def.radius + 4) { e.attacking = null; this.step(e, mate.x, mate.y, this.pace(e), dt); }
          else if ((e.attackT -= dt) <= 0) {
            e.attackT = e.def.attackInterval; e.dir = mate.x >= e.x ? 1 : -1;
            mate.rootHp -= e.def.damage;
            this.events.push({ t: 'chop', x: mate.x, y: mate.y, freed: mate.rootHp <= 0 });
            if (mate.rootHp <= 0) mate.rootHp = 0;
          }
          continue;
        }
      }
      if (blocker) { e.attacking = blocker.id; e.dir = blocker.x >= e.x ? 1 : -1; }
      else if (e.def.thrower && this.aim(e)) { const a = this.aim(e)!; e.attacking = 'throw'; e.dir = a.x >= e.x ? 1 : -1; }
      else if (dTree <= WORLD.treeR + e.def.radius) { e.attacking = 'tree'; e.dir = cx >= e.x ? 1 : -1; }
      else {
        e.attacking = null;
        const a = Math.atan2(cy - e.y, cx - e.x) + e.curve * Math.min(1, (dTree - WORLD.treeR) / 500);
        let sp = this.pace(e);
        if (this.cfg.tree.bramble && dTree < 220) sp *= 1 - this.cfg.tree.bramble;
        if (this.chapter.channels && this.onChannel(e.x, e.y)) sp *= 1.9;
        this.step(e, e.x + Math.cos(a) * 50, e.y + Math.sin(a) * 50, sp, dt);
      }
      if (e.attacking !== null) {
        e.attackT -= dt;
        if (e.attackT <= 0) {
          e.attackT = e.def.attackInterval * (e.slowT > 0 ? 1.6 : 1) * (e.paleT > 0 ? 1 + this.cfg.pale : 1);
          if (e.attacking === 'tree') {
            this.hitTree(e, e.def.damage);
            const crew = e.def.id === 'logger';
            if (!this.chapter.midwinter && (crew || e.def.id === 'woodcutter' || e.def.id === 'foreman') && ++e.chops >= (crew ? 1 : LOG.chops) && !this.outcome) {
              if (crew) e.hp = Math.min(e.hp, e.maxHp * CREW.tired); // that Log is heavy
              // He cuts a Log out of the tree and turns for home.
              this.hitTree(e, LOG.cost);
              e.carrying = true; e.attacking = null;
              this.events.push({ t: 'logCut', x: e.x, y: e.y });
              this.note('logCut');
            }
          }
          else if (e.attacking === 'throw') this.axes.push({ x0: e.x, y0: e.y, ...this.target(e), x: e.x, y: e.y, t: 0, dur: 0.9, dmg: e.def.damage, from: e.def.id });
          else if (blocker) this.hurtUnit(blocker, e.def.damage * e.def.vsHedgehog);
        }
      }
    }
    this.separate();
  }

  /** Fire jumps from a burning enemy to a neighbour. Hounds run in packs and always pass it on. */
  private spreadFire(e: Enemy) {
    e.spreadT = 0.6;
    const chance = e.def.skittish ? 1 : this.cfg.light.sunburnSpread;
    if (this.rand() > chance) return;
    let to: Enemy | undefined, md = 60;
    for (const o of this.enemies) {
      if (o === e || o.dead || o.fleeing || o.calm || o.sunT > 0 || o.def.boss) continue;
      const d = dist(o.x, o.y, e.x, e.y);
      if (d < md + o.def.radius * 0.5) { md = d; to = o; }
    }
    if (!to) return;
    this.sunburn(to, e.sunDps, 3);
    e.spreadT = Infinity; // each burning enemy passes the fire on once
    this.events.push({ t: 'spread', x: e.x, y: e.y, x2: to.x, y2: to.y });
  }

  /** Close enough to the trunk to have room under the tree. */
  /** A Place at the Table: badly hurt, he goes home to the tree and eats, and then he goes out again. */
  private eating(u: Unit, dt: number) {
    if (!u.eats && u.hp < u.maxHp * ASLEEP.hungry && this.tree.hp > 0) { u.eats = true; u.target = null; this.note('table'); }
    if (!u.eats) return false;
    const x = WORLD.cx + Math.cos(u.spot) * ASLEEP.table, y = WORLD.cy + Math.abs(Math.sin(u.spot)) * ASLEEP.table;
    if (dist(u.x, u.y, x, y) > 26) this.step(u, x, y, 105, dt);
    else if ((u.hp = Math.min(u.maxHp, u.hp + u.maxHp * this.cfg.asleep.hild * dt)) >= u.maxHp * ASLEEP.full) { u.eats = false; this.events.push({ t: 'fed', x: u.x, y: u.y }); }
    return true;
  }
  private atTrunk(u: Unit) { return dist(u.x, u.y, WORLD.cx, WORLD.cy) < TREE_HEARTH.reach; }
  private blocker(e: Enemy) {
    for (const u of this.units) if (!u.dead && !u.eats && u.downT <= 0 && u.kind !== 'bee' && dist(u.x, u.y, e.x, e.y) < e.def.radius + 15) return u;
    return undefined;
  }

  /** Harm that no Iron Band can help against: cold, ice, light. */
  private hurtTree(d: number, from: string) { this.tree.hp -= d; this.stats.treeDamage[from] = (this.stats.treeDamage[from] ?? 0) + d; }
  private hitTree(e: Enemy | null, dmg: number, from = e?.def.id ?? '?') {
    dmg *= (1 - this.cfg.tree.band) * (this.cfg.stance === 'turned' ? 0.006 : 1); // the Iron Band takes part of every blow
    this.hurtTree(dmg, from);
    this.events.push({ t: 'treeHit', boss: !!e?.def.boss });
  }

  private updateAxes(dt: number) {
    for (const a of this.axes) {
      a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      a.x = a.x0 + (a.tx - a.x0) * k; a.y = a.y0 + (a.ty - a.y0) * k;
      if (k >= 1 && a.hearth >= 0) {
        const h = this.hearths[a.hearth];
        this.events.push({ t: 'ball', x: h.x, y: h.y });
        if (h.burn > 0) this.cool(h, HEARTH.ball);
      } else if (k >= 1) this.hitTree(null, a.dmg * (1 - this.cfg.tree.axeGuard), a.from);
    }
    this.axes = this.axes.filter((a) => a.t < a.dur);
  }

  // ── Early Winter ──
  litHearths() { return this.hearths.reduce((n, h) => n + (h.burn > 0 ? 1 : 0), 0); }
  /** Is this spot warm: by a burning hearth, or under the tree if the tree is one? */
  private warmAt(x: number, y: number) {
    if (this.cfg.treeHearth && dist(x, y, WORLD.cx, WORLD.cy) < TREE_HEARTH.reach) return true;
    return this.hearths.some((h) => h.burn > 0 && dist(x, y, h.x, h.y) < this.cfg.hearth.reach);
  }
  /** Is the ground frozen here? The cold comes in from the edges; hearths and your light keep it off. */
  isCold(x: number, y: number) {
    if (!this.chapter.winter || dist(x, y, WORLD.cx, WORLD.cy) < this.coldR) return false;
    return !this.warmAt(x, y) && dist(x, y, this.light.x, this.light.y) > this.cfg.light.radius;
  }

  /** Has the ice from a dead hearth reached the tree? */
  iced() { return this.hearths.some((h) => h.ice >= 1); }

  private cool(h: Hearth, by: number) {
    h.burn -= by;
    if (h.burn > 0) return;
    h.burn = 0; h.kindle = 0; this.stats.hearthsOut++;
    const dry = this.hearths[0].pile;
    if (dry > 0 && this.dark <= 0) { this.hearths[0].pile--; h.burn = this.cfg.hearth.burn * HEARTH.pile; this.events.push({ t: 'hearth', what: 'fed', x: h.x, y: h.y }); this.note('pile'); return; }
    if (this.lampsLeft < this.cfg.asleep.lykt && this.dark <= 0) { this.lampsLeft++; h.burn = this.cfg.hearth.burn * ASLEEP.lamp; this.events.push({ t: 'hearth', what: 'fed', x: h.x, y: h.y }); this.note('lampLeft'); return; }
    this.events.push({ t: 'hearth', what: 'out', x: h.x, y: h.y }); this.note('hearthOut');
  }
  private kindle(h: Hearth, burn: number) {
    const was = h.burn > 0;
    h.burn = Math.min(this.cfg.hearth.burn, h.burn + burn); h.kindle = 0;
    if (!was) { this.stats.kindled++; this.events.push({ t: 'hearth', what: 'lit', x: h.x, y: h.y }); this.note('hearthLit'); }
  }

  private updateWinter(dt: number) {
    const H = this.cfg.hearth;
    for (const h of this.hearths) {
      const near = this.lit(h.x, h.y, 0.95);
      if (h.burn > 0) {
        if (near) h.burn = Math.min(H.burn, h.burn + HEARTH.feed * dt);
        else this.cool(h, dt);
        if (h.burn > 0 && h.burn < H.burn * HEARTH.low) this.note('hearthLow');
      } else if (near) { if ((h.kindle += dt) >= H.kindle) this.kindle(h, H.burn * HEARTH.caught); } else h.kindle = Math.max(0, h.kindle - dt * 0.5);
    }
    // Ice creeps from a dead hearth to the tree. When it gets there, the tree freezes.
    for (const h of this.hearths) {
      const was = h.ice;
      h.ice = clamp(h.ice + (h.burn > 0 ? -dt / ICE.melts : dt / ICE.grows), 0, 1);
      if (h.ice < 1 || this.stats.bossKilled) continue;
      if (was < 1) { this.events.push({ t: 'iceTree' }); this.note('iceTree'); }
      this.hurtTree(this.tree.max * ICE.bite * (this.cfg.treeHearth ? 0.5 : 1) * dt, 'cold'); // a tree that is warm inside holds it back
    }
    if (this.hearths.length && this.litHearths() === this.hearths.length) this.stats.allLit += dt;
    // Captain Vide's darkness: it lifts when two hearths burn.
    if (this.dark > 0 && this.dark < 1) this.dark = Math.max(0, this.dark - dt / 1.2); else if (this.dark >= 1 && this.litHearths() >= Math.min(2, this.hearths.length)) this.dark = 0.99;
    // The cold creeps in, or gives way.
    const to = COLD.base + COLD.each * this.litHearths() + (this.cfg.treeHearth ? 90 : 0) + (this.cfg.fire === 'fed' ? 60 : 0);
    this.coldR += clamp(to - this.coldR, -COLD.speed * dt, COLD.speed * 2.2 * dt);
    if (this.coldR < 330) this.note('cold');
    // Friends warm themselves.
    for (const u of this.units) if (!u.dead && u.downT <= 0 && u.kind !== 'bee' && u.hp < u.maxHp && this.warmAt(u.x, u.y)) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * H.heal * dt);
    // Villagers, two by two.
    if (!this.boss && (this.villageT -= dt) <= 0) {
      this.villageT = this.cfg.fire === 'refused' ? VILLAGE.everyRefused : VILLAGE.everyFed;
      const side = this.rand() < 0.5 ? -30 : WORLD.w + 30, y = 560 + this.rand() * 800;
      for (let i = 0; i < 2; i++) this.pending.push({ at: this.time + i * 0.6, enemy: 'villager', x: side, y: y + i * 40 });
    }
    if (this.cfg.militia && (this.militiaT -= dt) <= 0) {
      this.militiaT = MILITIA.every;
      const h = this.hearths.find((o) => o.burn > 0);
      if (h && this.units.filter((u) => u.kind === 'militia').length < this.cfg.militia) this.spawnUnit('militia', h.x, h.y + 30, false);
    }
    // Men lying in the snow: your light, or a hearth, sets them free.
    for (const f of this.fallen) {
      f.t -= dt;
      if (this.lit(f.x, f.y, 1.05)) f.free += dt; else if (this.warmAt(f.x, f.y)) f.free += dt * 0.5;
      if (f.free >= VIDE.free) { f.t = 0; this.stats.freed++; this.stats.rings += 1; this.events.push({ t: 'freed', x: f.x, y: f.y }); }
    }
    this.fallen = this.fallen.filter((f) => f.t > 0);
    this.shields = this.enemies.reduce((n, e) => n + (e.shield > 0 && !e.dead && !e.fleeing ? 1 : 0), 0);
  }

  /** Warmth thaws the frozen men and their shields; the cold takes them back after a while. */
  private chill(e: Enemy, dt: number) {
    if (e.thawT > 0) e.thawT -= dt;
    if (e.calm || e.fleeing || e.def.boss) return;
    if (e.shield > 0) { if (this.warmAt(e.x, e.y)) { e.shield -= e.shieldMax * 0.4 * dt; if (e.shield <= 0) this.shieldGone(e); } return; }
    if (e.frostMax <= 0) return;
    if (this.warmAt(e.x, e.y)) { if (e.frost > 0) { e.frost -= e.frostMax * HEARTH.melt * dt; if (e.frost <= 0) { e.frost = 0.01; this.thaw(e); } } }
    else if (e.thawT <= 0 && e.frost < e.frostMax && this.isCold(e.x, e.y)) e.frost = Math.min(e.frostMax, e.frost + e.frostMax * COLD.refrost * dt);
  }

  private shieldGone(e: Enemy) { e.shield = 0; this.events.push({ t: 'shieldMelt', x: e.x, y: e.y }); }
  /** Everyone close to an ice shield is safe behind it. */
  behindShield(e: Enemy) { return this.enemies.some((o) => o.shield > 0 && o !== e && !o.dead && !o.fleeing && dist(o.x, o.y, e.x, e.y) < VIDE.shieldReach); }

  /** What a thrower can reach from where he stands: a burning hearth, or the tree. */
  private aim(e: Enemy) {
    const r = e.def.thrower!;
    let to: { x: number; y: number; hearth: number } | null = null, md = r;
    this.hearths.forEach((h, i) => { const d = dist(e.x, e.y, h.x, h.y) + 40; if (h.burn > 0 && d < md) { md = d; to = { x: h.x, y: h.y, hearth: i }; } });
    return (to ?? (dist(e.x, e.y, WORLD.cx, WORLD.cy) <= r ? { x: WORLD.cx, y: WORLD.cy, hearth: -1 } : null)) as { x: number; y: number; hearth: number } | null;
  }
  private target(e: Enemy) { const a = this.aim(e); return { tx: a?.x ?? WORLD.cx, ty: a?.y ?? WORLD.cy, hearth: a?.hearth ?? -1 }; }

  /** Small and quick: runs for the nearest burning hearth and throws snow on it. */
  private snuffer(e: Enemy, dt: number): boolean {
    let to: Hearth | undefined, md = Infinity;
    for (const h of this.hearths) if (h.burn > 0) { const d = dist(h.x, h.y, e.x, e.y); if (d < md) { md = d; to = h; } }
    if (!to || this.blocker(e)) return false;
    e.attacking = null;
    if (md > 34) { this.step(e, to.x, to.y, this.pace(e), dt); return true; }
    e.digT = 1; e.dir = to.x >= e.x ? 1 : -1;
    this.cool(to, HEARTH.snuff * dt);
    if (to.burn <= 0) e.digT = 0;
    return true;
  }

  /** A villager with a sled. Never fights, and nobody can hurt him. */
  private villager(e: Enemy, dt: number) {
    e.attacking = null; e.digT = 0;
    if (e.mood !== 'home' && e.mood !== 'hearth') {
      if (this.lit(e.x, e.y, 0.95)) e.warmT += dt; else e.warmT = Math.max(0, e.warmT - dt * 0.4);
      if (e.warmT >= VILLAGE.warm) {
        e.mood = 'home'; this.stats.warmed++; this.stats.rings += VILLAGE.rings * (this.chapter.scale?.rings ?? 1);
        this.events.push({ t: 'villager', what: 'warm', x: e.x, y: e.y }); this.note('villagerWarm');
      } else this.note('villager');
      if (e.warmT > 0.15 && e.mood !== 'home') return; // he stops, and holds his hands out
    }
    const go = (x: number, y: number, near: number) => { if (dist(e.x, e.y, x, y) <= near) return true; this.step(e, x, y, e.def.speed * (e.carrying ? 0.9 : 1), dt); return false; };
    if (e.mood === 'wood') { if (go(WORLD.cx, WORLD.cy, WORLD.treeR + 22)) { e.mood = 'chop'; e.attackT = 1.6; } }
    else if (e.mood === 'chop') {
      e.digT = 1; e.dir = WORLD.cx >= e.x ? 1 : -1;
      if ((e.attackT -= dt) <= 0) {
        const d = this.tree.max * VILLAGE.cost;
        this.tree.hp = Math.max(1, this.tree.hp - d); this.stats.treeDamage.villager = (this.stats.treeDamage.villager ?? 0) + d;
        e.carrying = true; e.mood = 'hearth';
        this.events.push({ t: 'villager', what: 'chop', x: e.x, y: e.y });
        // To the hearth that needs it most.
        e.goal = this.hearths.reduce((b, h, i) => (h.burn < this.hearths[b].burn ? i : b), 0);
      }
    } else if (e.mood === 'hearth') {
      const h = this.hearths[e.goal];
      if (!h || go(h.x, h.y + 14, 30)) {
        e.carrying = false; e.mood = 'home';
        if (h) { this.kindle(h, HEARTH.wood); this.stats.woodGiven++; this.events.push({ t: 'hearth', what: 'fed', x: h.x, y: h.y }); this.note('villagerWood'); }
      }
    } else if (go(e.x < WORLD.cx ? -60 : WORLD.w + 60, e.y, 12)) { e.dead = true; }
  }

  /** The shield bearers walk in front of their Captain, side by side. */
  private march(e: Enemy, dt: number): boolean {
    const b = this.boss;
    if (!b || b.dead || b.def.id !== 'vide') return false;
    // All round him, and turning: there is no way in.
    const a = this.time * 0.55 + (e.goal / VIDE.wall) * Math.PI * 2, x = b.x + Math.cos(a) * 74, y = b.y + Math.sin(a) * 74;
    e.attacking = null;
    this.step(e, x, y, 120, dt);
    return true;
  }

  // ── The Old Machine, and saplings ──
  private updateEngine(dt: number) {
    if (this.cfg.saplings && (this.saplingT += dt) >= SAPLING.regrow) {
      this.saplingT = 0;
      for (let i = 0; i < this.cfg.saplings; i++) if (!this.units.some((u) => u.kind === 'sapling' && u.spot === i && !u.dead)) { this.plant(i); break; }
    }
    for (const s of this.stones) {
      s.t += dt; const k = Math.min(1, s.t / ENGINE.flight);
      s.x = s.x0 + (s.tx - s.x0) * k; s.y = s.y0 + (s.ty - s.y0) * k;
      if (k < 1) continue;
      this.events.push({ t: 'stone', x: s.tx, y: s.ty });
      for (const e of [...this.enemies]) if (!e.dead && !e.fleeing && !e.calm && dist(e.x, e.y, s.tx, s.ty) < ENGINE.reach + e.def.radius * 0.5) {
        if (e.frost > 0) this.thaw(e);
        if (!e.def.boss) e.holdT = Math.max(e.holdT, 0.8);
        this.damage(e, this.cfg.rebel.damage * (4 + 2 * this.cfg.engine), 'crush', 'engine');
      }
    }
    this.stones = this.stones.filter((s) => s.t < ENGINE.flight);
    if (!this.cfg.engine || this.last !== null || !this.units.some((u) => u.kind === 'engine')) return;
    if ((this.engineT -= dt) > 0) return;
    const far = this.enemies.filter((e) => !e.dead && !e.fleeing && !e.calm && !e.def.floats && dist(e.x, e.y, WORLD.cx, WORLD.cy) > 150 && e.x > 0 && e.x < WORLD.w);
    if (!far.length) { this.engineT = 0.5; return; }
    const at = far.find((e) => e.def.thrower) ?? far.reduce((m, e) => (dist(e.x, e.y, WORLD.cx, WORLD.cy) > dist(m.x, m.y, WORLD.cx, WORLD.cy) ? e : m));
    this.engineT = 9 - 1.5 * this.cfg.engine;
    this.stones.push({ x0: ENGINE.x, y0: ENGINE.y, x: ENGINE.x, y: ENGINE.y, tx: at.x, ty: at.y, t: 0 });
  }

  // ── Midwinter ──
  private updateMidwinter(dt: number) {
    if (this.burningT > 0) {
      // Midsummer. It wins, and it burns.
      if ((this.burningT -= dt) <= 0) { this.stats.bossKilled = true; this.tree.hp = 0.01; this.finish('win'); }
      return;
    }
    if (this.cfg.stance === 'turned') { this.turned(dt); return; }
    if (this.boss && !this.boss.dead && !this.fireDone) {
      // When it looks worst, the Forge-master lights the great lens.
      if (this.boss.phase === 2) this.lastPhaseT += dt;
      if (this.lastPhaseT > FIRE.comes || (this.boss.phase > 0 && this.tree.hp < this.tree.max * FIRE.low)) this.lightLens();
    }
    if (!this.cfg.stance) {
      // The tree is about to fall? Then he says stop. He does not want it to fall like that. Not by them.
      if (this.tree.hp <= this.tree.max * FOGNIGHT.stop || this.time > FOGNIGHT.latest) { this.tree.hp = Math.max(this.tree.hp, this.tree.max * 0.01); this.finish('still'); return; }
      if ((this.topsyT -= dt) <= 0) {
        this.topsyT = Math.max(FOGNIGHT.least, FOGNIGHT.topsyEvery - FOGNIGHT.sooner * this.topsies++);
        this.spawnEnemy('topsy');
      }
      if (this.memories.length < MEMORY.atOnce && this.memorySeen < this.cfg.memories && (this.memoryT -= dt) <= 0) {
        this.memoryT = MEMORY.next;
        const l = this.light;
        let x = 0, y = 0;
        // Out in the fog, and never where you already are.
        for (let i = 0; i < 12; i++) { const a = this.rand() * 6.283, r = MEMORY.near + this.rand() * (MEMORY.far - MEMORY.near); x = clamp(WORLD.cx + Math.cos(a) * r, 70, WORLD.w - 70); y = clamp(WORLD.cy + Math.sin(a) * r, 480, WORLD.h - 260); if (dist(x, y, l.x, l.y) > 330) break; }
        this.memories.push({ id: this.nextId++, n: this.memorySeen++, x, y, progress: 0 });
        this.events.push({ t: 'memory', x, y }); this.note('memory');
      }
      for (const m of this.memories) {
        if (dist(m.x, m.y, this.light.x, this.light.y) < this.cfg.light.radius * 0.95) m.progress += dt / this.cfg.recall; else m.progress = Math.max(0, m.progress - dt * 0.12);
        if (m.progress >= 1) { this.stats.memories++; this.stats.rings += 40; this.events.push({ t: 'memoryUp', x: m.x, y: m.y }); this.note('memoryUp'); }
      }
      this.memories = this.memories.filter((m) => m.progress < 1);
    }
  }

  /** The Winter King. First the crown: he walks, and holds everything still. Then a light, like you: he circles the tree, and only your
   *  own light stops his. Last he settles over the tree, and will not let go, until you show him what he has forgotten. */
  private king(b: Enemy, dt: number) {
    if (this.bossCommon(b, dt)) { b.windT = 0; return; }
    const cx = WORLD.cx, cy = WORLD.cy, l = this.light;
    b.powerCd -= dt;
    const over = dist(b.x, b.y, l.x, l.y) < this.cfg.light.radius + 26;
    if (b.phase === 0) {
      if (b.windT > 0) {
        b.attacking = null;
        if ((b.windT -= dt) > 0) return;
        // Everything within reach stops: your Friends, his own snow, and your light.
        this.events.push({ t: 'still', x: b.x, y: b.y, r: KING.stillReach }); this.note('still');
        for (const u of this.units) if (dist(u.x, u.y, b.x, b.y) < KING.stillReach) this.freezeUnit(u, KING.still + 1);
        if (dist(l.x, l.y, b.x, b.y) < KING.stillReach) { this.stopT = KING.still; this.hushT = KING.still; l.tx = l.x; l.ty = l.y; }
        return;
      }
      if (b.powerCd <= 0) { b.powerCd = KING.stillEvery; b.windT = KING.windup; this.events.push({ t: 'kingWinds', x: b.x, y: b.y }); return; }
      if (dist(b.x, b.y, cx, cy) <= WORLD.treeR + b.def.radius + 6) {
        b.state = 'cast'; b.dir = cx >= b.x ? 1 : -1;
        if ((b.attackT -= dt) <= 0) { b.attackT = b.def.attackInterval; this.hitTree(b, b.def.damage); }
      } else { b.state = 'walk'; if (b.calling <= 0) this.step(b, cx, cy, b.def.speed, dt); }
      return;
    }
    if (b.phase === 1) {
      b.state = 'orbit';
      // Round the tree he goes, and turns on his heel now and then. Slower while your light is on him.
      if (b.powerCd <= 0) { b.powerCd = 3 + this.rand() * 3; b.dashX = b.dashX > 0 ? -1 : 1; }
      const a = Math.atan2(b.y - cy, b.x - cx) + (b.dashX || 1) * 0.5, r = KING.orbit + Math.sin(this.time * 0.9) * 60;
      this.step(b, cx + Math.cos(a) * r, cy + Math.sin(a) * r, KING.orbitSpeed * (over ? 0.62 : 1), dt);
      if ((b.attackT -= dt) <= 0) {
        b.attackT = KING.pulse;
        if (!over) { this.hurtTree(this.tree.max * KING.bite, 'king'); this.events.push({ t: 'kingPulse', x: b.x, y: b.y }); this.note('kingLight'); for (const u of this.units) if (dist(u.x, u.y, b.x, b.y) < KING.pulseR) this.freezeUnit(u, 1.5); }
      }
      return;
    }
    // Last Phase.
    if (b.state === 'shaken') { if (b.stateT <= 0) b.state = 'cast'; return; }
    b.state = 'cast';
    if (dist(b.x, b.y, cx, cy - 34) > 6) this.step(b, cx, cy - 34, 130, dt);
    else this.hurtTree(this.tree.max * KING.drain * dt * (over ? 0.6 : 1), 'king');
    if (!this.memories.length && (this.showT -= dt) <= 0) {
      this.showT = KING.showEvery - KING.shows;
      const a = this.rand() * 6.283, r = 230 + this.rand() * 120;
      this.memories.push({ id: this.nextId++, n: 5 + this.stats.shown, x: clamp(cx + Math.cos(a) * r, 80, WORLD.w - 80), y: clamp(cy + Math.sin(a) * r, 520, WORLD.h - 300), progress: 0 });
      this.events.push({ t: 'memory', x: cx, y: cy }); this.note('showHim');
    }
    for (const m of this.memories) {
      if (dist(m.x, m.y, l.x, l.y) < this.cfg.light.radius) m.progress += dt / KING.showHold; else m.progress = Math.max(0, m.progress - dt * 0.2);
      if (m.progress < 1) continue;
      this.stats.shown++; b.state = 'shaken'; b.stateT = KING.shows;
      for (const e of this.enemies) if (!e.def.boss && !e.dead) e.iceT = Math.max(e.iceT, KING.shows);
      this.events.push({ t: 'shown', x: m.x, y: m.y });
    }
    this.memories = this.memories.filter((m) => m.progress < 1);
  }

  /** The great lens on the hill: the fire comes down into your light. The more of it there is in you already, the harder it pulls. */
  lightLens() {
    if (this.fireDone || this.outcome || this.stats.bossKilled) return;
    this.fireDone = true;
    this.fire = { t: -FIRE.caught, pull: Math.min(1, this.cfg.heat + 0.03 * (this.stats.amberCast.gold ?? 0)) };
    this.axes = []; this.stopT = 0;
    this.events.push({ t: 'fire' });
  }
  /** You carry it, and it drags you towards the tree. Out in the snow it goes out; at the trunk, everything burns. */
  private carry(f: { t: number; pull: number }, dt: number) {
    const l = this.light, cx = WORLD.cx, cy = WORLD.cy;
    f.t += dt;
    const d = dist(l.x, l.y, cx, cy) || 1;
    if (f.t < 0) {
      // The beam finds you, and lifts you to a place not far from the trunk.
      const nx = d < 20 ? 0 : (l.x - cx) / d, ny = d < 20 ? 1 : (l.y - cy) / d, k = Math.min(1, dt * 5);
      l.x += (cx + nx * FIRE.from - l.x) * k; l.y += (cy + ny * FIRE.from - l.y) * k; l.tx = l.x; l.ty = l.y;
      return;
    }
    pullStep(l, { x: cx, y: cy }, f.pull, f.t, this.held, dt);
    l.x = clamp(l.x, 20, WORLD.w - 20); l.y = clamp(l.y, 420, WORLD.h - 200);
    const now = dist(l.x, l.y, cx, cy);
    if (now <= FIRE.trunk) { this.fire = null; this.burningT = MIDSUMMER; this.stats.midsummer = true; this.events.push({ t: 'midsummer' }); return; }
    if (now < FIRE.out) return;
    this.fire = null; this.stats.fireOut = true; l.tx = l.x; l.ty = l.y;
    this.events.push({ t: 'fireOut', x: l.x, y: l.y });
    // The snow boils, and even he has to let go for a moment.
    for (const e of this.enemies) if (!e.dead && !e.def.boss) e.iceT = Math.max(e.iceT, FIRE.ice);
    if (this.boss && !this.boss.dead) { this.boss.hp = Math.max(1, this.boss.hp - this.boss.maxHp * FIRE.boil); if (this.boss.phase === 2) { this.boss.state = 'shaken'; this.boss.stateT = FIRE.ice; } }
  }

  /** You lead the snow, and the tree defends itself with everything you ever gave it. */
  private turned(dt: number) {
    const floor = this.tree.max * TURNED.stops;
    if (this.last !== null) {
      // Nobody defends it any more. It takes as long as it takes, and if you move your light away, it stops.
      if (dist(this.light.x, this.light.y, WORLD.cx, WORLD.cy) < 105) this.last += dt / TURNED.strike;
      this.tree.hp = Math.max(0.01, floor * (1 - this.last));
      if (this.last >= 1) { this.stats.bossKilled = true; this.finish('win'); }
      return;
    }
    if (this.tree.hp <= floor) {
      this.tree.hp = floor; this.last = 0; this.pending = []; this.beams = []; this.beamsLeft = 0; this.stones = []; this.axes = []; this.counter = null; this.hail = 0; this.digs = [];
      this.events.push({ t: 'lastStrike' });
      return;
    }
    if (this.time >= this.cfg.snow.night) { this.finish('loss'); return; } // morning almost came
    // More hedgehogs. There are always more hedgehogs.
    if ((this.memoryT -= dt) <= 0) { this.memoryT = TURNED.back; if (this.units.filter((u) => u.kind === 'hedgehog').length < this.cfg.hedgehog.start + 2) this.spawnUnit('hedgehog', BURROW_POS.x, BURROW_POS.y, true); }
    if (this.windT > 0) this.windT -= dt;
    // Twice it gathers itself: everybody comes back out, and it grows a little.
    if (this.stood < TURNED.stands.length && this.tree.hp < this.tree.max * TURNED.stands[this.stood]) {
      this.stood++;
      this.tree.hp += this.tree.max * TURNED.heals;
      const c = this.cfg, have = (k: UnitKind) => this.units.filter((u) => u.kind === k && !u.dead).length;
      for (const [k, n] of [['hedgehog', c.hedgehog.start], ['fox', c.fox.count], ['rebel', c.guards], ['militia', c.militia]] as [UnitKind, number][]) for (let i = have(k); i < n; i++) this.spawnUnit(k, BURROW_POS.x + (this.rand() - 0.5) * 60, BURROW_POS.y + (this.rand() - 0.5) * 30, k === 'hedgehog');
      for (const u of this.units) { u.freezeT = 0; u.chill = 0; }
      for (const e of this.enemies) if (!e.dead && dist(e.x, e.y, WORLD.cx, WORLD.cy) < 190) { const d = dist(e.x, e.y, WORLD.cx, WORLD.cy) || 1; e.x += ((e.x - WORLD.cx) / d) * 90; e.y += ((e.y - WORLD.cy) / d) * 90; e.holdT = 1.6; }
      this.events.push({ t: 'stands' }); this.note('stands' + this.stood);
    }
    // Hail, on the thickest crowd of Friends, and on the tree.
    if (this.hail > 0 && (this.hailT -= dt) <= 0) {
      this.hailT = WINTER_SPELL.hailEvery; this.hail--;
      const us = this.units.filter((u) => !u.dead && u.kind !== 'bee');
      const at = us.length ? us[Math.floor(this.rand() * us.length)] : { x: WORLD.cx, y: WORLD.cy };
      for (const u of us) if (dist(u.x, u.y, at.x, at.y) < WINTER_SPELL.hailR) { u.hp -= u.maxHp * 0.5; u.flash = 0.1; u.stunT = Math.max(u.stunT, 0.8); if (u.hp <= 0) { u.dead = true; this.events.push({ t: 'unitHome', x: u.x, y: u.y, kind: u.kind }); } }
      this.hurtTree(this.tree.max * WINTER_SPELL.hailTree, 'hail');
      this.events.push({ t: 'hail', x: at.x, y: at.y });
    }
    // Your own Spells, from the other side. You can see them gather, and you know them: put your light on them, and they freeze.
    const k = this.counter;
    if (k) {
      if (dist(this.light.x, this.light.y, k.x, k.y) < k.r) k.progress += dt / TURNED.counter; else k.progress = Math.max(0, k.progress - dt * 0.4);
      if (k.progress >= 1) { this.counter = null; this.stats.countered++; this.hurtTree(this.tree.max * TURNED.crack, 'light'); this.events.push({ t: 'countered', x: k.x, y: k.y, kind: k.kind }); this.note('countered'); }
      else if ((k.t -= dt) <= 0) { this.counter = null; if (k.kind === 'green') this.amberSpell('green'); else { this.beamsLeft = SUNBEAMS.beams; this.beamT = 0; } }
    } else if ((this.treeSpellT -= dt) <= 0) {
      this.treeSpellT = TURNED.spell;
      const kind = this.treeSpells++ % 2 ? 'green' : 'gold', side = this.rand() < 0.5 ? -1 : 1;
      // Sunbeams gather above the crown, on one side or the other; the Root Trap at the foot of the trunk.
      this.counter = { kind, x: WORLD.cx + (kind === 'gold' ? side * 175 : side * 40), y: WORLD.cy + (kind === 'gold' ? -215 : 70), r: this.cfg.light.radius + 26, t: TURNED.windup, progress: 0 };
      this.events.push({ t: 'gather', x: this.counter.x, y: this.counter.y, kind }); this.note('gather');
    }
  }
  private treeSpells = 0;

  /** What a Phase of a Boss asks of you, in a few words. */
  bossHint(): string {
    const b = this.boss;
    if (!b || b.dead) return '';
    if (b.def.id === 'vide') return b.phase === 0 ? (this.enemies.some((e) => e.shield > 0) ? 'Melt the shields' : 'The wall is down') : b.phase === 1 ? 'Warm the men in the snow, or he raises them' : this.litHearths() ? (this.litHearths() >= Math.min(2, this.hearths.length) ? 'He is thawing' : 'Light another hearth') : 'Too cold to hurt. Light the hearths';
    if (b.def.id === 'king') return b.phase === 0 ? (b.windT > 0 ? 'Get out of the circle' : 'He holds everything still') : b.phase === 1 ? 'Keep your light on his' : b.state === 'shaken' ? 'He remembers' : this.memories.length ? 'Show him the memory' : 'He will not let go';
    return '';
  }

  /** Captain Vide. First a wall of ice shields; then he raises the men who fell in the snow; then he puts out the hearths. */
  private vide(b: Enemy, dt: number) {
    if (this.bossCommon(b, dt)) { b.windT = 0; return; }
    const cx = WORLD.cx, cy = WORLD.cy;
    if (b.windT > 0) {
      b.attacking = null;
      if ((b.windT -= dt) > 0) return;
      if (b.phase >= 2 && b.used) {
        this.dark = 1;
        for (const h of this.hearths) if (h.burn > 0) this.cool(h, h.burn);
        this.events.push({ t: 'snuffAll', x: b.x, y: b.y }); this.note('snuffAll');
      } else {
        let n = 0;
        for (const f of this.fallen) { f.t = 0; const e = this.spawnEnemy(f.enemy, f.x, f.y); e.scareT = 0; e.dashX = 0; e.rush = VIDE.rush; n++; }
        this.fallen = []; this.stats.raised += n;
        this.events.push({ t: 'raise', x: b.x, y: b.y, n });
        if (n) this.note('raise');
      }
      return;
    }
    b.powerCd -= dt; b.splitCd -= dt;
    if (b.phase === 0 && b.splitCd <= 0 && !this.enemies.some((e) => e.def.shield && !e.dead)) {
      b.splitCd = VIDE.wallEvery;
      for (let i = 0; i < VIDE.wall; i++) this.spawnEnemy('shieldman', b.x + Math.cos((i / VIDE.wall) * 6.283) * 60, b.y + Math.sin((i / VIDE.wall) * 6.283) * 60).goal = i;
      this.note('shields');
    }
    if (b.phase === 1 && b.powerCd <= 0 && !this.fallen.length) {
      // Nobody has fallen? There are always some, under the snow from last time.
      for (let i = 0; i < VIDE.least; i++) { const a = this.rand() * 6.283, r = 190 + this.rand() * 170; this.fallen.push({ id: this.nextId++, x: clamp(WORLD.cx + Math.cos(a) * r, 60, WORLD.w - 60), y: clamp(WORLD.cy + Math.sin(a) * r, 460, WORLD.h - 200), t: VIDE.fallen, enemy: 'woodcutter', free: 0 }); }
      this.note('fallen'); b.powerCd = 4.5;
    }
    if (b.phase >= 1 && b.powerCd <= 0 && (b.phase >= 2 || this.fallen.length > 0)) {
      // In the last Phase he takes turns: the hearths, then the fallen.
      const snuff = b.phase >= 2 && !b.used;
      b.used = snuff; b.windT = VIDE.windup; b.powerCd = b.phase >= 2 ? VIDE.snuffEvery / 2 : VIDE.raiseEvery;
      this.events.push({ t: 'videWinds', what: snuff ? 'snuff' : 'raise' });
      return;
    }
    if (dist(b.x, b.y, cx, cy) <= WORLD.treeR + b.def.radius + 6) {
      b.state = 'cast'; b.dir = cx >= b.x ? 1 : -1;
      if ((b.attackT -= dt) <= 0) { b.attackT = b.def.attackInterval; this.hitTree(b, b.def.damage * (this.dark >= 1 ? VIDE.darkBlow : 1)); }
    } else { b.state = 'walk'; if (b.calling <= 0) this.step(b, cx, cy, b.def.speed * (1 + 0.1 * b.phase + (this.dark >= 1 ? 0.6 : 0)), dt); }
  }

  private separate() {
    const es = this.enemies;
    for (let i = 0; i < es.length; i++) {
      const a = es[i]; if (a.dead) continue;
      for (let j = i + 1; j < es.length; j++) {
        const b = es[j]; if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, min = (a.def.radius + b.def.radius) * 0.85, d2 = dx * dx + dy * dy;
        if (d2 >= min * min || d2 === 0) continue;
        const d = Math.sqrt(d2), push = (min - d) / 2, wa = a.def.boss || a.calm ? 0.05 : 1, wb = b.def.boss || b.calm ? 0.05 : 1;
        a.x -= (dx / d) * push * wa; a.y -= (dy / d) * push * wa;
        b.x += (dx / d) * push * wb; b.y += (dy / d) * push * wb;
      }
    }
  }

  // ── Bosses: every rule has a visible state ──
  /** Shared by both bosses: calling waves, staggering at each third. */
  private bossCommon(b: Enemy, dt: number): boolean {
    b.stateT -= dt;
    if (b.calling > 0) {
      b.calling -= dt;
      // The Jarl catches his breath while he blows his horn.
      if (b.def.id === 'ironJarl') b.hp = Math.min((b.maxHp * (3 - b.phase)) / 3, b.hp + b.maxHp * BREATH.perSecond * dt);
      if (b.calling <= 0) {
        b.calls++;
        const plan = this.chapter.plan, w = [...plan.waves[Math.min(b.phase, 2)]];
        for (let i = 0; i < b.calls && plan.elite; i++) w.splice(i * 3, 0, plan.elite); // one more elite every call
        this.queueGroup(w, w.length, true);
      }
    }
    if (b.state === 'windup') {
      if (b.stateT <= 0 && b.move) { this.resolveMove(b, b.move); b.move = null; b.state = 'walk'; b.moveCd = BOSS.moveCd; }
      return true;
    }
    if (b.state === 'stagger') {
      // staggers back from the tree, then calls a wave
      const a = Math.atan2(b.y - WORLD.cy, b.x - WORLD.cx);
      this.step(b, b.x + Math.cos(a) * 50, b.y + Math.sin(a) * 50, 90, dt);
      if (b.stateT <= 0) { b.state = 'walk'; b.calling = BOSS.call; b.callT = this.chapter.plan.every; this.events.push({ t: 'bossCall' }); }
      return true;
    }
    if (b.state === 'shaken') return false;
    b.callT -= dt;
    if (b.callT <= 0 && b.calling <= 0 && b.state !== 'stuck') { b.callT = this.chapter.plan.every; b.calling = BOSS.call; this.events.push({ t: 'bossCall' }); }
    // Big moves against friends crowding the boss. Never while he is stuck: that is your moment.
    b.moveCd -= dt;
    if (b.moveCd <= 0 && b.state !== 'stuck' && b.state !== 'crows' && b.state !== 'dash') {
      const near = (r: number, bees: boolean | null) => this.units.filter((u) => !u.dead && u.kT <= 0 && (bees === null || (u.kind === 'bee') === bees) && dist(u.x, u.y, b.x, b.y) < r).length;
      let move: BossMove | null = null;
      if (b.def.id === 'ironJarl') move = near(170, true) >= 3 ? 'whirl' : near(150, false) >= 4 ? 'slam' : null;
      else if (b.def.id === 'rimeHag') move = near(170, null) >= 4 ? 'gust' : null;
      if (move) {
        b.move = move; b.state = 'windup'; b.stateT = MOVES[move].windup; b.attacking = null;
        this.events.push({ t: 'windup', move, x: b.x, y: b.y });
        return true;
      }
    }
    return false;
  }

  /** The boss throws crowding friends far away and stuns them. */
  private resolveMove(b: Enemy, move: BossMove) {
    const m = MOVES[move];
    this.events.push({ t: 'move', move, x: b.x, y: b.y });
    for (const u of this.units) {
      if (u.dead) continue;
      if (move === 'whirl' && u.kind !== 'bee') continue;
      if (move === 'slam' && u.kind === 'bee') continue;
      const d = dist(u.x, u.y, b.x, b.y);
      if (d > m.reach) continue;
      // Thrown outwards, bees a little sideways, over half a second.
      let a = Math.atan2(u.y - b.y, u.x - b.x);
      if (move === 'whirl') a += (this.rand() < 0.5 ? 1 : -1) * 0.9;
      const go = Math.max(0, m.throwTo - d);
      u.kx = (Math.cos(a) * go) / 0.5; u.ky = (Math.sin(a) * go) / 0.5; u.kT = 0.5;
      u.target = null;
      u.stunT = u.kind === 'bee' && move === 'gust' ? 3 : m.stun;
      if (move === 'slam') this.hurtUnit(u, MOVES.slam.hurt);
      if (move === 'gust' && u.kind !== 'bee') { u.freezeT = Math.max(u.freezeT, m.stun); u.stunT = 0; this.events.push({ t: 'freeze', x: u.x, y: u.y }); }
    }
  }

  private jarl(b: Enemy, dt: number) {
    if (this.bossCommon(b, dt)) return;
    const l = this.light, cx = WORLD.cx, cy = WORLD.cy;
    const touching = dist(b.x, b.y, l.x, l.y) < this.cfg.light.radius + b.def.radius * 0.6;
    switch (b.state) {
      case 'walk': {
        if (touching && b.jumpCd <= 0) { b.state = 'guard'; b.stateT = BOSS.guard; this.events.push({ t: 'bossGuard', x: b.x, y: b.y }); return; }
        if (dist(b.x, b.y, cx, cy) <= WORLD.treeR + b.def.radius) { b.state = 'swing'; b.stateT = BOSS.swing; b.dir = cx >= b.x ? 1 : -1; return; }
        if (b.calling <= 0) this.step(b, cx, cy, b.def.speed * (1 + 0.15 * b.phase), dt);
        return;
      }
      case 'guard':
        if (b.stateT <= 0) {
          const ax = b.x - l.x, ay = b.y - l.y, al = Math.hypot(ax, ay) || 1, tx = cx - b.x, ty = cy - b.y, tl = Math.hypot(tx, ty) || 1;
          let dx = (ax / al) * 0.8 + (tx / tl) * 0.5, dy = (ay / al) * 0.8 + (ty / tl) * 0.5;
          const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
          b.dashX = dx; b.dashY = dy; b.state = 'dash'; b.stateT = 0.3; b.jumpCd = BOSS.dodgeCd;
        }
        return;
      case 'dash':
        b.x += b.dashX * 400 * dt; b.y += b.dashY * 400 * dt;
        if (b.stateT <= 0) b.state = 'walk';
        return;
      case 'swing':
        if (b.stateT <= 0) { this.hitTree(b, b.def.damage); b.state = 'stuck'; b.stateT = BOSS.stuck; this.events.push({ t: 'bossStuck', x: b.x, y: b.y }); }
        return;
      case 'stuck':
        if (b.stateT <= 0) { b.state = 'pull'; b.stateT = BOSS.pull; }
        return;
      case 'pull':
        if (b.stateT <= 0) {
          if (touching && b.jumpCd <= 0) { b.state = 'guard'; b.stateT = BOSS.guard; this.events.push({ t: 'bossGuard', x: b.x, y: b.y }); }
          else { b.state = 'swing'; b.stateT = BOSS.swing; }
        }
        return;
    }
  }

  /** A frost digger goes for an open Dig spot. If he is done first, he runs north with the big piece and three Shards
   *  scatter. Returns true if it acted. */
  /** They have seen how fast you dig, and brought better spades. */
  private theirDig() { return RACE.dig / (1 + 0.3 * (2.2 / this.cfg.digTime - 1)); }
  private digger(e: Enemy, dt: number): boolean {
    if (e.amber) {
      e.attacking = null;
      this.step(e, GATE_POS.x, GATE_POS.y, this.pace(e) * RACE.carrySpeed * (1 - this.cfg.tree.grasp), dt);
      if (dist(e.x, e.y, GATE_POS.x, GATE_POS.y) < 30) {
        e.dead = true; this.stats.amberAway++;
        this.events.push({ t: 'amberAway', x: e.x, y: e.y }); this.note('amberAway');
        // Something large comes back, glowing with your Amber.
        if (!e.amberOf) this.pending.push({ at: this.time + 4, enemy: 'foreman', x: GATE_POS.x, y: GATE_POS.y, glow: e.amber });
      }
      return true;
    }
    let spot: DigSpot | undefined, md = Infinity;
    for (const d of this.digs) if (d.state === 'open' && !d.hidden) { const dd = dist(d.x, d.y, e.x, e.y) - (d.folk ? 150 : 0); if (dd < md) { md = dd; spot = d; } }
    if (!spot) { e.digT = 0; return false; } // nothing to dig: he walks to the tree like the rest
    e.attacking = null;
    if (dist(spot.x, spot.y, e.x, e.y) > 18) { this.step(e, spot.x, spot.y, this.pace(e), dt); e.digT = 0; return true; }
    e.digT += dt;
    if (e.digT < this.theirDig() * (spot.folk ? 2.2 : 1)) return true;
    e.digT = 0; spot.state = 'gone';
    if (spot.folk) {
      // They took somebody's last summer. He carries it off, and its owner goes home without it.
      e.amber = 'gold'; e.amberOf = spot.folk; this.note('folkLost');
      this.sendHome(spot.folk);
      return true;
    }
    this.stats.amberLost++;
    e.amber = amberFor(this.digsSoFar + this.stats.digs + 1, this.amberKnown, this.rand);
    for (let i = 0; i < RACE.shards; i++) {
      const a = this.rand() * 0.9 + (i * Math.PI * 2) / RACE.shards;
      this.shards.push({ id: this.nextId++, x: spot.x, y: spot.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, kind: e.amber, t: RACE.lasts, progress: 0 });
    }
    this.events.push({ t: 'burst', x: spot.x, y: spot.y, kind: e.amber });
    this.note('burst');
    return true;
  }

  /** Is a Shard close enough to turn aside for? Whoever gets it runs north with it. */
  private grabShard(e: Enemy, dt: number): boolean {
    if (e.glow || e.shard || e.def.id === 'logger' || e.def.boss || e.def.folk || e.def.id === 'machine' || e.dashT > 0) return false;
    let to: Shard | undefined, md = RACE.reach;
    for (const o of this.shards) { const d = dist(o.x, o.y, e.x, e.y); if (d < md) { md = d; to = o; } }
    if (!to) return false;
    e.attacking = null;
    this.step(e, to.x, to.y, this.pace(e), dt);
    if (md < 16 && RACE.lasts - to.t > 0.6) {
      e.shard = to.kind; to.t = 0;
      this.events.push({ t: 'shardUp', x: e.x, y: e.y });
      this.note('shardTaken');
    }
    return true;
  }

  private takeShard(o: { x: number; y: number; kind?: AmberKind; t?: number }) {
    if (o.t !== undefined) o.t = 0;
    if (o.kind) this.shardKind = o.kind;
    this.stats.shards++;
    let full: AmberKind | null = null;
    if (++this.shardCount >= RACE.perAmber) {
      this.shardCount = 0;
      full = this.shardKind;
      if (this.amber.length < AMBER_MAX) this.amber.push(full); else this.stats.rings += 15;
      this.note('shardAmber');
    }
    this.events.push({ t: 'shard', x: o.x, y: o.y, full });
  }

  /** Shards are picked up one at a time, and it takes a moment: the light has to rest on them. */
  private updateShards(dt: number) {
    let near: Shard | undefined, nd = Infinity;
    for (const o of this.shards) {
      o.t -= dt;
      const k = Math.exp(-5 * dt);
      o.x = clamp(o.x + o.vx * dt, 30, WORLD.w - 30); o.y = clamp(o.y + o.vy * dt, 280, WORLD.h - 60); o.vx *= k; o.vy *= k;
      if (o.t <= 0 || !this.hands(o.x, o.y, 0.8)) { o.progress = Math.max(0, o.progress - dt); continue; }
      const m = this.mirrorPos(), d = Math.min(dist(o.x, o.y, this.light.x, this.light.y), this.cfg.light.mirrorDig ? dist(o.x, o.y, m.x, m.y) : Infinity) - o.progress * 200;
      if (d < nd) { nd = d; near = o; }
    }
    if (near && (near.progress += dt) >= RACE.pickup) this.takeShard(near);
    this.shards = this.shards.filter((o) => o.t > 0);
  }

  // ── The Forge-master's lamp ──
  private updateLamp(dt: number) {
    if (!this.cfg.lamp || this.boss) { if (this.lamp) this.lamp = null; return; }
    if (!this.lamp) {
      if ((this.lampT -= dt) <= 0) { this.lamp = { progress: 0, t: LAMP.lasts }; this.events.push({ t: 'lamp', what: 'lit' }); this.note('lampLit'); }
      return;
    }
    const m = this.lamp;
    if (this.hands(LAMP_POS.x, LAMP_POS.y, 0.9)) m.progress += dt; else { m.t -= dt; m.progress = Math.max(0, m.progress - dt * 0.25); }
    if (m.progress >= LAMP.hold) {
      this.lamp = null; this.lampT = LAMP.every; this.stats.lamps++;
      // One of hers comes along to help for a while.
      const u = this.spawnUnit('rebel', LAMP_POS.x, LAMP_POS.y + 20, false);
      u.lifeT = LAMP.stays;
      this.events.push({ t: 'lamp', what: 'done' }); this.note('lampDone');
    } else if (m.t <= 0) { this.lamp = null; this.lampT = LAMP.every; this.events.push({ t: 'lamp', what: 'out' }); this.note('lampOut'); }
  }

  // ── The Sleepless: neither friend nor foe ──
  /** At dusk one of them comes out of the hill, and the Amber they are looking for glows red somewhere in the Grove.
   *  Somebody whose summer you kept comes too, a little later, and not for a walk. */
  private updateWalk() {
    if (this.boss) return;
    const { folk: id, angry } = this.cfg;
    if (id && !this.stats.folkMet && this.time >= WALK.at) {
      this.stats.folkMet = id;
      const a = -Math.PI / 2 + (this.rand() - 0.5) * 2.6, r = 320 + this.rand() * 70; // on the far side of the tree from the hill
      const spot: DigSpot = { id: this.nextId++, x: clamp(WORLD.cx + Math.cos(a) * r, 90, WORLD.w - 90), y: clamp(WORLD.cy + Math.sin(a) * r, 480, WORLD.h - 300), progress: 0, appearAt: this.time + 2, expireAt: this.time + WALK.spotLasts, state: 'waiting', folk: id };
      this.digs.push(spot);
      const e = this.spawnEnemy(id);
      e.calm = true; e.seek = spot.id;
      this.events.push({ t: 'folk', id });
    }
    if (angry && !this.stats.angryMet && this.time >= (id ? WALK.angryAt : WALK.angryAlone)) {
      this.stats.angryMet = angry;
      this.spawnEnemy(angry).powerCd = 2;
      this.events.push({ t: 'angry', id: angry });
    }
  }

  private sendHome(id: FolkId) { for (const e of this.enemies) if (e.def.folk === id && e.calm) e.seek = null; }

  /** Walks to the red glow and waits there: the ground is frozen, and only your light can open it. On the way, one big
   *  move that hits everybody near, on either side. */
  private sleepless(e: Enemy, dt: number) {
    e.attacking = null; e.powerCd -= dt;
    if (e.windT > 0) { if ((e.windT -= dt) <= 0) this.power(e); return; }
    const spot = e.seek !== null ? this.digs.find((d) => d.id === e.seek && (d.state === 'open' || d.state === 'waiting')) : undefined;
    if (!spot || this.boss && !e.helper) e.seek = null;
    if (e.seek === null || !spot) {
      e.waits = false;
      this.step(e, BEDS_POS.x, BEDS_POS.y, 80, dt);
      if (dist(e.x, e.y, BEDS_POS.x, BEDS_POS.y) < 26) { e.dead = true; this.events.push({ t: 'folkHome', id: e.def.folk! }); }
    } else {
      const sx = spot.x + (e.x < spot.x ? -44 : 44), sy = spot.y + 8, d = dist(e.x, e.y, sx, sy);
      e.waits = d < 10;
      if (!e.waits) this.step(e, sx, sy, this.pace(e), dt); else { e.dir = spot.x >= e.x ? 1 : -1; this.note('folkWaits'); }
      const P = POWER[e.def.folk as 'halvar'], near = (o: { x: number; y: number }) => dist(o.x, o.y, e.x, e.y) < P.reach * 0.7;
      const crowd = this.enemies.filter((o) => !o.dead && !o.calm && !o.fleeing && near(o)).length + this.units.filter((u) => !u.dead && u.kind !== 'bee' && near(u)).length;
      if (e.powerCd <= 0 && (crowd >= POWER.crowd || (!e.used && d < 200 && crowd > 0))) this.windUp(e, POWER.every);
    }
    // Round the trunk, not through it.
    const dt0 = dist(e.x, e.y, WORLD.cx, WORLD.cy) || 1;
    if (dt0 < 92) { e.x += ((e.x - WORLD.cx) / dt0) * (92 - dt0) + (e.x >= WORLD.cx ? 1 : -1); e.y += ((e.y - WORLD.cy) / dt0) * (92 - dt0); }
  }

  private windUp(e: Enemy, every: number) {
    e.windT = POWER.windup; e.powerCd = every; e.used = true;
    this.events.push({ t: 'powerUp', id: e.def.folk!, x: e.x, y: e.y });
  }

  /** You kept their last summer. They walk to the tree, and their big move is meant for you. */
  private angry(e: Enemy, dt: number): boolean {
    e.powerCd -= dt;
    if (e.windT > 0) { e.attacking = null; if ((e.windT -= dt) <= 0) { this.power(e); if (e.late) { e.calm = true; e.seek = null; this.note('tooLate'); } } return true; }
    const l = this.light, P = POWER[e.def.folk as 'halvar'];
    const someone = dist(l.x, l.y, e.x, e.y) < P.reach * 0.8 || dist(e.x, e.y, WORLD.cx, WORLD.cy) < 130 || this.units.some((u) => !u.dead && u.kind !== 'bee' && dist(u.x, u.y, e.x, e.y) < P.reach * 0.6);
    if (e.powerCd <= 0 && someone) { this.windUp(e, POWER.angryEvery); return true; }
    return false;
  }

  /** A Friend is led away or sung to sleep, unless Warm Light holds on to it. */
  private astray(u: Unit) {
    if (u.dead || u.kind === 'bee' || u.kind === 'sapling' || u.kind === 'engine' || (this.cfg.warmAllies && u.warm)) return false;
    this.stats.astray++; this.note('astray');
    u.target = null;
    return true;
  }

  private throwUnit(u: Unit, x: number, y: number, to: number, stun: number) {
    const a = Math.atan2(u.y - y, u.x - x), go = Math.max(0, to - dist(u.x, u.y, x, y));
    u.kx = (Math.cos(a) * go) / 0.45; u.ky = (Math.sin(a) * go) / 0.45; u.kT = 0.45; u.stunT = Math.max(u.stunT, stun); u.target = null;
  }

  private power(e: Enemy) {
    const id = e.def.folk as 'halvar' | 'signe' | 'lykt', foe = !e.calm, reach = POWER[id].reach * (e.helper ? 1.9 : 1), l = this.light;
    this.events.push({ t: 'power', id, x: e.x, y: e.y, r: reach, helper: e.helper });
    if (!foe) for (const o of this.enemies) {
      if (o === e || o.dead || o.calm || o.fleeing || dist(o.x, o.y, e.x, e.y) > reach) continue;
      o.attacking = null;
      if (id === 'halvar') {
        const a = Math.atan2(o.y - e.y, o.x - e.x), go = Math.max(0, POWER.halvar.throwTo * (e.helper ? 1.6 : 1) - dist(o.x, o.y, e.x, e.y)) * (o.def.boss ? 0.4 : 1);
        o.kx = (Math.cos(a) * go) / 0.45; o.ky = (Math.sin(a) * go) / 0.45; o.kT = 0.45; o.holdT = Math.max(o.holdT, o.def.boss ? 1 : POWER.halvar.stun);
      } else if (id === 'signe') o.holdT = Math.max(o.holdT, o.def.boss ? 2 : POWER.signe.lasts * (e.helper ? 2 : 1));
      else if (o.def.boss) o.holdT = Math.max(o.holdT, 2);
      else { o.lureT = POWER.lykt.lasts * (e.helper ? 2 : 1); o.lureBy = e.id; }
    }
    if (!e.helper) for (const u of this.units) {
      if (u.dead || u.kind === 'bee' || dist(u.x, u.y, e.x, e.y) > reach) continue;
      if (id === 'halvar') this.throwUnit(u, e.x, e.y, POWER.halvar.throwTo, POWER.halvar.stun);
      else if (this.astray(u)) { if (id === 'signe') u.stunT = Math.max(u.stunT, POWER.signe.lasts); else { u.lureT = POWER.lykt.lasts; u.lureBy = e.id; this.events.push({ t: 'lure', x: u.x, y: u.y }); } }
    }
    if (!foe) return;
    // Angry: the tree feels Halvar's hammer, and your light feels all three of them.
    const dl = dist(l.x, l.y, e.x, e.y);
    if (id === 'halvar') {
      if (dist(e.x, e.y, WORLD.cx, WORLD.cy) < 160) this.hitTree(e, e.def.damage * POWER.halvar.tree);
      if (dl < reach) { const a = Math.atan2(l.y - e.y, l.x - e.x); l.x = clamp(e.x + Math.cos(a) * 330, 0, WORLD.w); l.y = clamp(e.y + Math.sin(a) * 330, 260, WORLD.h - 60); this.hushT = 0.5; }
    } else if (dl < reach) {
      if (id === 'signe') this.hushT = POWER.signe.hush;
      else { l.x += (e.x - l.x) * 0.8; l.y += (e.y - l.y) * 0.8; }
    }
  }

  /** What your decisions have grown into, as far as it happens by itself. */
  private updateChosen(dt: number) {
    const c = this.cfg, calm = this.fire || this.last !== null;
    if (calm) return;
    if (c.mend || c.shelter) for (const u of this.units) if (!u.dead && u.kind !== 'bee' && u.downT <= 0 && u.hp < u.maxHp) {
      const per = (u.warm ? c.mend : 0) + (c.shelter && this.atTrunk(u) ? c.shelter : 0);
      if (per) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * per * dt);
    }
    if (c.shift && this.units.filter((u) => u.kind === 'rebel' && !u.torkel).length < c.guards) { if ((this.shiftT -= dt) <= 0) { this.shiftT = c.shift; this.spawnUnit('rebel', 60, WORLD.cy + 40, false); } } else this.shiftT = c.shift;
  }

  /** Never told: those you gave their summer back to have not forgotten it. If the tree is about to fall in Hild's fight,
   *  they come out once, one after the other, and help. */
  private updateHelp(dt: number) {
    if ((this.helpT -= dt) > 0) return;
    const id = this.cfg.folkRest.find((f) => f !== 'hild' && !this.stats.helped.includes(f)) as 'halvar' | undefined;
    if (!id || (this.tree.hp > this.tree.max * 0.3 && !this.stats.helped.length)) return;
    this.getUp(id, 0.12);
  }
  private getUp(id: 'halvar' | 'signe' | 'lykt', gives: number) {
    this.stats.helped.push(id); this.helpT = 1.6;
    const i = this.stats.helped.length, e = this.spawnEnemy(id, WORLD.cx + (i === 1 ? -110 : i === 2 ? 110 : 0), WORLD.cy + (i === 3 ? 120 : 40));
    e.calm = true; e.helper = true; e.windT = 0.7;
    const h = Math.min(this.tree.max - this.tree.hp, this.tree.max * gives);
    this.tree.hp += h; this.stats.treeHealed += h; this.rot = 0;
    this.events.push({ t: 'helped', id });
  }

  // ── Grandmother Hild's table ──
  private updateHild(dt: number) {
    // Rot on the trunk drains the tree until your light burns it off.
    if (this.rot > 0) {
      const d = this.rot * HILD.rotShare * this.tree.max * dt;
      this.tree.hp -= d; this.stats.treeDamage.rot = (this.stats.treeDamage.rot ?? 0) + d;
      if (dist(this.light.x, this.light.y, WORLD.cx, WORLD.cy) < HILD.burnReach) {
        if ((this.rotBurn += dt / HILD.burn) >= 1) { this.rotBurn = 0; this.rot--; this.events.push({ t: 'rotBurnt' }); }
      } else this.rotBurn = Math.max(0, this.rotBurn - dt * 0.4);
    }
    const q = this.boss && this.boss.def.id === 'hild' && !this.boss.dead ? this.boss : null;
    if (!q) { if (this.stats.bossKilled) { this.rot = 0; this.motes = []; } return; }
    // Amber drifting towards her.
    for (const m of this.motes) {
      const d = dist(m.x, m.y, q.x, q.y) || 1;
      m.x += ((q.x - m.x) / d) * HILD.moteSpeed * dt; m.y += ((q.y - m.y) / d) * HILD.moteSpeed * dt;
      if (this.lit(m.x, m.y, 0.9)) { m.id = -1; this.takeShard(m); }
      else if (d < q.def.radius + 14) {
        m.id = -1;
        q.hp = Math.min((q.maxHp * (3 - q.phase)) / 3, q.hp + q.maxHp * HILD.moteHeals);
        this.events.push({ t: 'moteDrunk', x: q.x, y: q.y });
      }
    }
    this.motes = this.motes.filter((m) => m.id >= 0);
    this.updateHelp(dt);
    if (q.state === 'stagger') return;
    // First Phase: the feast that has stood a hundred years rots. Second: she pours Amber into the cups. Third: both, faster.
    // Everyone whose summer you kept comes to her table.
    if ((this.rotT -= dt) <= 0) {
      this.rotT = HILD.rotEvery - 2 * q.phase;
      this.rot = Math.min(HILD.rotMax, this.rot + (q.phase >= 2 ? 3 : 2));
      this.events.push({ t: 'rot' }); this.note('rot');
    }
    if (q.phase >= 1 && (this.moteT -= dt) <= 0) {
      this.moteT = HILD.moteEvery - 2 * q.phase;
      const a0 = this.rand() * 6.28;
      for (let i = 0; i < HILD.motes; i++) {
        const a = a0 + (i * Math.PI * 2) / HILD.motes;
        this.motes.push({ id: this.nextId++, x: clamp(q.x + Math.cos(a) * 270, 40, WORLD.w - 40), y: clamp(q.y + Math.sin(a) * 270, 320, WORLD.h - 80) });
      }
      this.events.push({ t: 'motes' }); this.note('motes');
    }
    const kin = this.cfg.folkKept.filter((id) => id !== 'hild');
    const due = q.phase === 0 ? 0 : q.phase === 1 ? 1 : kin.length;
    while (this.kinCome < Math.min(due, kin.length)) { this.spawnEnemy(kin[this.kinCome++]); this.note('kin'); }
  }

  /** Grandmother Hild walks to the tree, to fetch the last guest. With each Call she sings: Friends near her fall asleep,
   *  and she stands still. */
  private hild(b: Enemy, dt: number) {
    const wasCalling = b.calling > 0;
    if (this.bossCommon(b, dt)) return;
    const cx = WORLD.cx, cy = WORLD.cy;
    if (b.calling > 0 && !wasCalling && b.state !== 'sing') {
      b.state = 'sing'; b.stateT = HILD.sleep; b.attacking = null;
      this.events.push({ t: 'lullaby', x: b.x, y: b.y });
      for (const u of this.units) if (dist(u.x, u.y, b.x, b.y) < HILD.lullabyReach && this.astray(u)) u.stunT = Math.max(u.stunT, HILD.sleep);
    }
    if (b.state === 'sing') { if (b.stateT <= 0) b.state = 'walk'; return; }
    if (dist(b.x, b.y, cx, cy) <= WORLD.treeR + b.def.radius + 6) {
      b.state = 'cast'; b.dir = cx >= b.x ? 1 : -1;
      if ((b.attackT -= dt) <= 0) { b.attackT = b.def.attackInterval; this.hitTree(b, b.def.damage); }
    } else { b.state = 'walk'; this.step(b, cx, cy, b.def.speed * (1 + 0.1 * b.phase), dt); }
  }

  /** The Rime Hag: frost at the tree; touched by light, she scatters into crows. */
  private hag(b: Enemy, dt: number) {
    if (this.bossCommon(b, dt)) return;
    const l = this.light, cx = WORLD.cx, cy = WORLD.cy;
    b.splitCd -= dt;
    if (b.state === 'crows') {
      const a = this.time * 1.6 + b.id;
      this.step(b, b.homeX + Math.cos(a) * 170, b.homeY + Math.sin(a) * 120, 120, dt);
      if (b.stateT <= 0) { b.state = 'walk'; this.crows = []; this.events.push({ t: 'split', x: b.x, y: b.y }); }
      return;
    }
    const touching = dist(b.x, b.y, l.x, l.y) < this.cfg.light.radius + b.def.radius * 0.6;
    if (touching) b.litT += dt; else b.litT = 0;
    if (b.litT > 0.3 && b.splitCd <= 0) {
      b.state = 'crows'; b.stateT = 5; b.splitCd = 7 - b.phase; b.litT = 0; b.homeX = b.x; b.homeY = b.y;
      for (let i = 0; i < 4 + b.phase; i++) this.crows.push({ id: this.nextId++, x: b.x, y: b.y, a: this.rand() * 6.28, cx: b.x + (this.rand() - 0.5) * 300, cy: b.y + (this.rand() - 0.5) * 240, born: this.time });
      this.events.push({ t: 'split', x: b.x, y: b.y });
      return;
    }
    if (dist(b.x, b.y, cx, cy) <= WORLD.treeR + b.def.radius + 10) {
      b.state = 'cast'; b.dir = cx >= b.x ? 1 : -1;
      b.attackT -= dt;
      if (b.attackT <= 0) {
        b.attackT = b.def.attackInterval;
        this.hitTree(b, b.def.damage);
        this.events.push({ t: 'freeze', x: cx, y: cy });
        for (const u of this.units) if (!u.dead && dist(u.x, u.y, cx, cy) < 170) this.freezeUnit(u, 2.5);
      }
    } else { b.state = 'walk'; if (b.calling <= 0) this.step(b, cx, cy, b.def.speed, dt); }
  }

  private updateCrows(dt: number) {
    for (const c of this.crows) {
      c.a += dt * 1.8;
      const tx = c.cx + Math.cos(c.a) * 140, ty = c.cy + Math.sin(c.a * 1.3) * 100;
      const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy) || 1, st = Math.min(d, 130 * dt);
      c.x += (dx / d) * st; c.y += (dy / d) * st;
    }
  }

  // ── Dig spots ──
  /** Is this spot under the Little Light, or under Mirror Light? (share = how close, as a share of the radius) */
  private lit(x: number, y: number, share: number) {
    const c = this.cfg.light;
    if (dist(x, y, this.light.x, this.light.y) < c.radius * share) return true;
    if (c.mirror > 0) { const m = this.mirrorPos(); if (dist(x, y, m.x, m.y) < c.radius * c.mirror * share) return true; }
    return false;
  }

  /** Can you pick something up or dig here? Mirror Light only once it has learned to (Twin Hands). */
  private hands(x: number, y: number, share: number) {
    return this.cfg.light.mirrorDig ? this.lit(x, y, share) : dist(x, y, this.light.x, this.light.y) < this.cfg.light.radius * share;
  }

  private updateDrops(dt: number) {
    for (const d of this.drops) {
      d.t -= dt;
      const c = this.cfg.light;
      if (c.mirror > 0 && c.mirrorDig && this.mirrorDig === null) { const m = this.mirrorPos(); if (dist(d.x, d.y, m.x, m.y) < c.radius * c.mirror * 0.7) this.mirrorDig = d.id; }
      if (this.mirrorDig === d.id || this.hands(d.x, d.y, 0.7)) d.progress += dt; else d.progress = Math.max(0, d.progress - dt);
      if (d.progress >= LOG.pickup) {
        d.t = 0;
        if (d.folk) {
          // Got it back after all.
          this.stats.folkAmber = d.folk;
          this.events.push({ t: 'folkAmber', id: d.folk, x: d.x, y: d.y });
          continue;
        }
        if (d.amber) {
          // Amber back: into a slot, or rings if the slots are full.
          const room = this.amber.length < AMBER_MAX;
          if (room) this.amber.push(d.amber); else this.stats.rings += 15;
          this.events.push({ t: 'amberPick', x: d.x, y: d.y, kind: room ? d.amber : null });
          continue;
        }
        this.stats.logsPicked++;
        if (this.cfg.tree.woodHeal) {
          // Old Wood: the Log goes back into the tree.
          const h = Math.min(this.tree.max - this.tree.hp, this.cfg.tree.woodHeal);
          this.tree.hp += h; this.stats.treeHealed += h;
        }
        this.events.push({ t: 'logPick', x: d.x, y: d.y });
        this.note('logPick');
      }
    }
    this.drops = this.drops.filter((d) => d.t > 0);
  }

  /** How long this spot takes to dig: the ground over the red Amber is frozen hard. */
  digNeeds(d: DigSpot) { return d.folk ? WALK.dig * Math.sqrt(this.cfg.digTime / 2.2) : this.cfg.digTime; }

  private updateDigs(dt: number) {
    const l = this.light;
    // Glowing spots turn up by chance, now and then.
    const cold = this.cfg.stance === 'turned';
    // Once a Round, Uggla shows you where she used to hide things. Always close to the tree, and on your side of it, where you can see it.
    if (this.cfg.hiding && !this.hidAt && this.time >= HIDING.at && !this.boss && this.last === null) {
      const a = (0.1 + this.rand() * 0.8) * Math.PI, r = HIDING.reach; this.hidAt = this.time;
      this.digs.push({ id: this.nextId++, x: WORLD.cx + Math.cos(a) * r, y: WORLD.cy + Math.sin(a) * r, progress: 0, appearAt: this.time, expireAt: this.time + DIG.lasts * 1.5, state: 'waiting', hidden: true });
      this.stats.digsSeen++; this.note('hiding');
    }
    if (this.cfg.digChance > 0 && !this.boss && this.last === null && (this.digT -= dt) <= 0) {
      this.digT = cold ? TURNED.digEvery : DIG.every;
      const sure = this.cfg.digSure && this.time < DIG.first + 1;
      const open = this.digs.filter((d) => d.state === 'open').length;
      const chance = this.cfg.digChance + (this.chapter.digBonus ?? 0);
      if (open < DIG.maxOpen && (sure || this.rand() < (this.time < DIG.first + 1 ? Math.max(0.6, chance) : chance))) {
        const a0 = this.rand() * Math.PI * 2, race = !!this.chapter.autumn;
        // In Autumn two spots often open at once, far apart, and somebody is already on his way to each of them.
        const two = race && open === 0 && this.rand() < RACE.twoSpots ? 2 : 1;
        for (let i = 0; i < two; i++) {
          const a = a0 + i * (1.9 + this.rand() * 0.9), r = sure ? 210 : (race ? 290 : 240) + this.rand() * 160;
          const d: DigSpot = { id: this.nextId++, x: clamp(WORLD.cx + Math.cos(a) * r, 80, WORLD.w - 80), y: clamp(WORLD.cy + Math.sin(a) * r, 330, WORLD.h - 160), progress: 0, appearAt: this.time, expireAt: this.time + DIG.lasts, state: 'waiting' };
          this.digs.push(d);
          this.stats.digsSeen++;
          if (race && !sure && !this.enemies.some((e) => e.def.digger && !e.fleeing && !e.amber && dist(e.x, e.y, d.x, d.y) < 260)) this.pending.push({ at: this.time + 0.4 + this.rand() * 1.2, enemy: 'digger', x: d.x < WORLD.cx ? -20 : WORLD.w + 20, y: d.y + (this.rand() - 0.5) * 120 });
        }
      }
    }
    for (const s of this.digs) {
      if (s.state === 'waiting' && this.time >= s.appearAt) { s.state = 'open'; if (s.folk) this.note('folkSpot'); }
      if (s.state !== 'open') continue;
      if (this.time > s.expireAt) { s.state = 'gone'; if (s.folk) this.sendHome(s.folk); continue; }
      const byMirror = this.cfg.light.mirror > 0 && this.cfg.light.mirrorDig && (this.mirrorDig === s.id || dist(s.x, s.y, this.mirrorPos().x, this.mirrorPos().y) < this.cfg.light.radius * this.cfg.light.mirror * 0.8);
      if (byMirror && this.mirrorDig === null) this.mirrorDig = s.id;
      if (byMirror || dist(s.x, s.y, l.x, l.y) < this.cfg.light.radius * 0.8) s.progress += dt;
      else s.progress = Math.max(0, s.progress - dt * 0.3);
      if (s.progress >= this.digNeeds(s)) {
        s.state = 'done';
        if (s.folk) {
          // Somebody's last summer. You hold it now; its owner sees that, and goes home. You decide after the Round.
          this.stats.folkAmber = s.folk;
          this.sendHome(s.folk);
          this.events.push({ t: 'folkAmber', id: s.folk, x: s.x, y: s.y });
          continue;
        }
        this.stats.digs++;
        if (this.rand() < this.cfg.wake && this.units.filter((u) => u.kind === 'hedgehog').length < 9) { this.spawnUnit('hedgehog', s.x, s.y, false); this.stats.woken++; this.events.push({ t: 'woken', x: s.x, y: s.y }); this.note('woken'); }
        const kind = amberFor(this.digsSoFar + this.stats.digs, this.amberKnown, this.rand);
        const isNew = !this.amberKnown.includes(kind);
        if (isNew) this.amberKnown.push(kind);
        if (this.amber.length < AMBER_MAX || isNew) {
          if (this.amber.length >= AMBER_MAX) this.amber.shift();
          this.amber.push(kind);
          this.stats.amberFound.push(kind);
          this.events.push({ t: 'dig', x: s.x, y: s.y, kind, isNew });
        } else {
          this.stats.rings += 15;
          this.events.push({ t: 'dig', x: s.x, y: s.y, kind: null, isNew: false });
        }
      }
    }
  }
}

type P = { x: number; y: number };
const crosses = (a: P, b: P, c: P, d: P) => { const s = (p: P, q: P, r: P) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
function inside(p: P, pts: P[]) { let n = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) n = !n; } return n; }
export const dist = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x2 - x1, y2 - y1);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
