import type { RunConfig } from './types';

/**
 * The skill tree IS the guardian tree. Buds sit on the real tree in the scene:
 * Light in the left of the crown, Friends in the right, Roots in the soil below.
 * `spot` is the bud's position in scene coordinates (the tree's trunk is at x 360,
 * the ground under it at y 700; the crown spans about x 190–530, y 350–640).
 *
 * A bud is hidden until its parent is learned, and some also wait for a hunting-log
 * milestone (`gate`). `show` lists the numbers the bud changes; the card shows them
 * as "before → after", computed from the real game config.
 */
export type Branch = 'light' | 'friends' | 'roots' | 'winter';

export interface SkillDef {
  id: string;
  name: string;
  icon: string;
  branch: Branch;
  maxLevel: number;
  cost: (nextLevel: number) => number;
  parent?: { skill: string; level: number };
  gate?: { enemy: string; count: number };
  chapter?: string; // hidden until this chapter has been reached
  grows?: boolean; // gains 2 more levels in every new chapter you reach
  spot: [number, number];
  desc: string;
  show: (c: RunConfig) => [string, string][];
  apply: (cfg: RunConfig, level: number) => void;
}

const grow = (base: number, f: number) => (l: number) => Math.round(base * Math.pow(f, l - 1));
const n = (v: number) => String(Math.round(v * 10) / 10);
const s = (v: number) => `${Math.round(v * 100) / 100} s`;

export const SKILLS: SkillDef[] = [
  // ── Light: the left of the crown ──
  {
    id: 'brighter', name: 'Brighter Light', icon: '✦', branch: 'light', maxLevel: 5, grows: true, cost: grow(12, 1.65), spot: [298, 592],
    desc: 'Every pulse of light hits harder.',
    show: (c) => [['Damage', n(c.light.damage)]],
    apply: (c, l) => { c.light.damage *= 1 + 0.25 * l; },
  },
  {
    id: 'quick', name: 'Quick Pulse', icon: '❖', branch: 'light', maxLevel: 4, grows: true, cost: grow(20, 1.7), spot: [232, 540], parent: { skill: 'brighter', level: 1 },
    desc: 'The light pulses more often.',
    show: (c) => [['Pulse every', s(c.light.interval)]],
    apply: (c, l) => { c.light.interval /= 1 + 0.15 * l; },
  },
  {
    id: 'wider', name: 'Wider Glow', icon: '◎', branch: 'light', maxLevel: 3, grows: true, cost: grow(24, 1.8), spot: [322, 518], parent: { skill: 'brighter', level: 1 },
    desc: 'A bigger light.',
    show: (c) => [['Size', n(c.light.radius)]],
    apply: (c, l) => { c.light.radius *= 1 + 0.1 * l; },
  },
  {
    id: 'swift', name: 'Swift Light', icon: '➶', branch: 'light', maxLevel: 3, grows: true, cost: grow(22, 1.8), spot: [302, 450], parent: { skill: 'wider', level: 1 },
    desc: 'The light keeps up with your finger.',
    show: (c) => [['Speed', n(c.light.speed)]],
    apply: (c, l) => { c.light.speed *= 1 + 0.2 * l; },
  },
  {
    id: 'sunburn', name: 'Sunburn', icon: '☀', branch: 'light', maxLevel: 3, grows: true, cost: grow(45, 1.8), spot: [222, 462], parent: { skill: 'quick', level: 1 },
    desc: 'Pulses can sunburn. Sunburnt enemies keep hurting for 3 s, even out of the light.',
    show: (c) => [['Chance', `${Math.round(c.light.sunburnChance * 100)}%`], ['Burn a second', n(c.light.sunburnDps)]],
    apply: (c, l) => { c.light.sunburnChance = 0.2 + 0.12 * l; c.light.sunburnDps = 3 + 2.5 * l; },
  },
  {
    id: 'pull', name: 'Moth Pull', icon: '⊙', branch: 'light', maxLevel: 1, cost: () => 110, spot: [262, 398], parent: { skill: 'wider', level: 2 },
    desc: 'Enemies near the light are drawn into it. Not the Jarl.',
    show: (c) => [['Pull', c.light.pull ? 'yes' : 'no']],
    apply: (c) => { c.light.pull = 55; },
  },
  {
    id: 'twin', name: 'Little Sister', icon: '✧', branch: 'light', maxLevel: 2, cost: grow(130, 1.6), spot: [205, 388], parent: { skill: 'sunburn', level: 1 },
    desc: 'A small second light circles yours.',
    show: (c) => [['Sister size', c.light.twin ? n(c.light.radius * c.light.twin) : 'none']],
    apply: (c, l) => { c.light.twin = l === 1 ? 0.5 : 0.66; },
  },
  {
    id: 'trail', name: 'Sun Trail', icon: '〰', branch: 'light', maxLevel: 2, cost: grow(90, 1.8), spot: [330, 378], parent: { skill: 'swift', level: 1 },
    desc: 'Where the light moves, the ground keeps shining and hurts.',
    show: (c) => [['Trail lasts', c.light.trail ? s(c.light.trail) : 'none']],
    apply: (c, l) => { c.light.trail = l === 1 ? 1.2 : 2; },
  },

  // ── Friends: the right of the crown ──
  {
    id: 'hedgehogs', name: 'Hedgehog Friends', icon: '🦔', branch: 'friends', maxLevel: 1, cost: () => 18, spot: [422, 592],
    desc: 'Hedgehogs guard the tree. Their bite cracks armour; axes hurt them.',
    show: (c) => [['Hedgehogs', String(c.hedgehog.start)]],
    apply: (c) => { c.hedgehog.start += 2; },
  },
  {
    id: 'family', name: 'Big Family', icon: '♥', branch: 'friends', maxLevel: 3, grows: true, cost: grow(30, 1.7), spot: [400, 522], parent: { skill: 'hedgehogs', level: 1 },
    desc: 'More hedgehogs every round.',
    show: (c) => [['Hedgehogs', String(c.hedgehog.start)]],
    apply: (c, l) => { c.hedgehog.start += l; },
  },
  {
    id: 'quills', name: 'Sharp Quills', icon: '✶', branch: 'friends', maxLevel: 3, grows: true, cost: grow(25, 1.7), spot: [488, 540],
    parent: { skill: 'hedgehogs', level: 1 }, gate: { enemy: 'foreman', count: 5 },
    desc: 'Harder hedgehog bites.',
    show: (c) => [['Bite', n(c.hedgehog.damage)]],
    apply: (c, l) => { c.hedgehog.damage *= 1 + 0.35 * l; },
  },
  {
    id: 'burrow', name: 'The Old Burrow', icon: '◖', branch: 'friends', maxLevel: 1, cost: () => 90, spot: [396, 452], parent: { skill: 'family', level: 1 },
    desc: 'A hedgehog comes out of the burrow every 10 s, up to 4 at a time.',
    show: (c) => [['Burrow', c.burrow ? 'open' : 'closed']],
    apply: (c) => { c.burrow = true; },
  },
  {
    id: 'hive', name: 'Beehive', icon: '🐝', branch: 'friends', maxLevel: 1, cost: () => 70, spot: [478, 468],
    parent: { skill: 'hedgehogs', level: 1 }, gate: { enemy: 'hound', count: 20 },
    desc: 'Bees fly anywhere and chase fast enemies. Armour is too hard for them.',
    show: (c) => [['Bees', String(c.bees.count)]],
    apply: (c) => { c.bees.count = 3; },
  },
  {
    id: 'swarm', name: 'Bigger Swarm', icon: '❋', branch: 'friends', maxLevel: 3, grows: true, cost: grow(55, 1.7), spot: [502, 398], parent: { skill: 'hive', level: 1 },
    desc: 'More bees with sharper stings.',
    show: (c) => [['Bees', String(c.bees.count)], ['Sting', n(c.bees.damage)]],
    apply: (c, l) => { c.bees.count += l; c.bees.damage *= 1 + 0.2 * l; },
  },
  {
    id: 'march', name: 'Follow the Light', icon: '⇢', branch: 'friends', maxLevel: 1, cost: () => 100, spot: [420, 384], parent: { skill: 'burrow', level: 1 },
    desc: 'Hedgehogs with nothing to bite walk to your light.',
    show: (c) => [['Idle hedgehogs', c.hedgehog.followLight ? 'follow the light' : 'guard the tree']],
    apply: (c) => { c.hedgehog.followLight = true; },
  },
  {
    id: 'beeLight', name: 'Bees Love Light', icon: '❂', branch: 'friends', maxLevel: 1, cost: () => 120, spot: [478, 330], parent: { skill: 'swarm', level: 1 },
    desc: 'Bees wait inside your light, ready to strike.',
    show: (c) => [['Bees wait', c.bees.followLight ? 'in the light' : 'at the hive']],
    apply: (c) => { c.bees.followLight = true; },
  },

  {
    id: 'fox', name: 'Fox Den', icon: '🦊', branch: 'friends', maxLevel: 2, cost: grow(80, 1.7), spot: [538, 612],
    parent: { skill: 'hedgehogs', level: 1 }, gate: { enemy: 'thrower', count: 10 }, chapter: 'frostmarsh',
    desc: 'Foxes run far out and hunt axe-throwers first.',
    show: (c) => [['Foxes', String(c.fox.count)]],
    apply: (c, l) => { c.fox.count = l; },
  },

  // ── Winter: a new branch on top of the crown, from the Frostmarsh on ──
  {
    id: 'warmth', name: 'Warm Light', icon: '♨', branch: 'winter', maxLevel: 1, cost: () => 60, spot: [360, 296], chapter: 'frostmarsh',
    desc: 'Friends inside your light cannot be frozen.',
    show: (c) => [['Friends in the light', c.warmAllies ? 'safe from frost' : 'can freeze']],
    apply: (c) => { c.warmAllies = true; },
  },
  {
    id: 'pierce', name: 'Piercing Rays', icon: '⟡', branch: 'winter', maxLevel: 2, cost: grow(90, 1.7), spot: [286, 244], parent: { skill: 'warmth', level: 1 },
    desc: 'Light gets past helmets.',
    show: (c) => [['Light through helmets', ['none', 'a third', 'two thirds'][Math.round(c.light.pierce * 3)] ?? 'none']],
    apply: (c, l) => { c.light.pierce = l / 3; },
  },
  {
    id: 'lantern', name: 'Lantern Light', icon: '☼', branch: 'winter', maxLevel: 2, cost: grow(70, 1.7), spot: [434, 244], parent: { skill: 'warmth', level: 1 },
    desc: 'Your light shows more through the fog.',
    show: (c) => [['Sees through fog', n(c.light.radius * c.light.reveal)]],
    apply: (c, l) => { c.light.reveal += 0.8 * l; },
  },
  {
    id: 'axeGuard', name: 'Bark Shield', icon: '⛉', branch: 'winter', maxLevel: 2, cost: grow(80, 1.7), spot: [360, 204], parent: { skill: 'warmth', level: 1 },
    desc: 'Thrown axes bounce off the bark.',
    show: (c) => [['Thrown axe damage', n(6 * (1 - c.tree.axeGuard))]],
    apply: (c, l) => { c.tree.axeGuard = 0.25 * l; },
  },

  // ── Roots: underground ──
  {
    id: 'roots', name: 'Deep Roots', icon: '❦', branch: 'roots', maxLevel: 5, grows: true, cost: grow(10, 1.6), spot: [360, 800],
    desc: 'A tougher tree.',
    show: (c) => [['Tree health', n(c.tree.maxHp)]],
    apply: (c, l) => { c.tree.maxHp *= 1 + 0.35 * l; },
  },
  {
    id: 'thorns', name: 'Thorn Bark', icon: '⟁', branch: 'roots', maxLevel: 3, grows: true, cost: grow(30, 1.7), spot: [262, 878],
    parent: { skill: 'roots', level: 1 }, gate: { enemy: 'woodcutter', count: 40 },
    desc: 'Axes that strike the tree get hurt back.',
    show: (c) => [['Thorns', n(c.tree.thorns)]],
    apply: (c, l) => { c.tree.thorns = 3 * l; },
  },
  {
    id: 'regrow', name: 'Living Wood', icon: '❀', branch: 'roots', maxLevel: 3, grows: true, cost: grow(40, 1.7), spot: [458, 878], parent: { skill: 'roots', level: 2 },
    desc: 'The tree heals during the fight.',
    show: (c) => [['Heals a second', n(c.tree.regen)]],
    apply: (c, l) => { c.tree.regen = l; },
  },
  {
    id: 'bramble', name: 'Bramble Ring', icon: '✿', branch: 'roots', maxLevel: 2, cost: grow(60, 1.7), spot: [228, 968], parent: { skill: 'thorns', level: 1 },
    desc: 'Brambles slow enemies close to the tree.',
    show: (c) => [['Their speed near the tree', `${Math.round((1 - c.tree.bramble) * 100)}%`]],
    apply: (c, l) => { c.tree.bramble = 0.2 * l; },
  },
];

export const skillById = (id: string) => SKILLS.find((s) => s.id === id)!;
