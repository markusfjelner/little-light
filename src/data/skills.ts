import type { RunConfig } from './types';

/**
 * The skill tree. Three branches grow from the trunk: Light (up left), Friends (up right)
 * and Roots (below the ground). A skill is hidden until its parent is learned.
 * `pos` places the bud in the tree drawing (a 360-wide space, y grows downward).
 * `info(level)` describes the total effect at that level, in plain numbers.
 */
export type Branch = 'light' | 'friends' | 'roots';

export interface SkillDef {
  id: string;
  name: string;
  icon: string;
  branch: Branch;
  maxLevel: number;
  cost: (nextLevel: number) => number;
  parent?: { skill: string; level: number };
  pos: [number, number];
  info: (level: number) => string;
  apply: (cfg: RunConfig, level: number) => void;
}

const grow = (base: number, f: number) => (l: number) => Math.round(base * Math.pow(f, l - 1));
const pct = (n: number) => `${Math.round(n * 100)}%`;

export const SKILLS: SkillDef[] = [
  // ── Light ──
  {
    id: 'brighter', name: 'Brighter Light', icon: '✦', branch: 'light', maxLevel: 5, cost: grow(12, 1.65), pos: [110, 400],
    info: (l) => `The light hits ${pct(1 + 0.25 * l)} as hard`,
    apply: (c, l) => { c.light.damage *= 1 + 0.25 * l; },
  },
  {
    id: 'quick', name: 'Quick Pulse', icon: '❖', branch: 'light', maxLevel: 4, cost: grow(20, 1.7), pos: [50, 320], parent: { skill: 'brighter', level: 1 },
    info: (l) => `The light pulses every ${(0.55 / (1 + 0.15 * l)).toFixed(2)} s (was 0.55 s)`,
    apply: (c, l) => { c.light.interval /= 1 + 0.15 * l; },
  },
  {
    id: 'wider', name: 'Wider Glow', icon: '◎', branch: 'light', maxLevel: 3, cost: grow(24, 1.8), pos: [140, 320], parent: { skill: 'brighter', level: 1 },
    info: (l) => `The light is ${pct(1 + 0.1 * l)} as wide`,
    apply: (c, l) => { c.light.radius *= 1 + 0.1 * l; },
  },
  {
    id: 'swift', name: 'Swift Light', icon: '➶', branch: 'light', maxLevel: 3, cost: grow(22, 1.8), pos: [150, 230], parent: { skill: 'wider', level: 1 },
    info: (l) => `The light follows your finger ${pct(0.2 * l)} faster`,
    apply: (c, l) => { c.light.speed *= 1 + 0.2 * l; },
  },
  {
    id: 'sunburn', name: 'Sunburn', icon: '☀', branch: 'light', maxLevel: 3, cost: grow(45, 1.8), pos: [40, 230], parent: { skill: 'quick', level: 1 },
    info: (l) => `Each pulse has a ${pct(0.2 + 0.12 * l)} chance to sunburn: ${3 + 2.5 * l} damage a second for 3 s, even after they leave the light`,
    apply: (c, l) => { c.light.sunburnChance = 0.2 + 0.12 * l; c.light.sunburnDps = 3 + 2.5 * l; },
  },
  {
    id: 'trail', name: 'Sun Trail', icon: '〰', branch: 'light', maxLevel: 2, cost: grow(90, 1.8), pos: [140, 140], parent: { skill: 'swift', level: 1 },
    info: (l) => `Where the light moves, the ground keeps shining for ${l === 1 ? 1.2 : 2} s and hurts whoever steps on it`,
    apply: (c, l) => { c.light.trail = l === 1 ? 1.2 : 2; },
  },
  {
    id: 'pull', name: 'Moth Pull', icon: '⊙', branch: 'light', maxLevel: 1, cost: () => 110, pos: [98, 258], parent: { skill: 'wider', level: 2 },
    info: () => 'Enemies near the light are drawn into it (not the Jarl)',
    apply: (c) => { c.light.pull = 55; },
  },
  {
    id: 'twin', name: 'Little Sister', icon: '✧', branch: 'light', maxLevel: 2, cost: grow(130, 1.6), pos: [40, 140], parent: { skill: 'sunburn', level: 1 },
    info: (l) => `A small second light circles yours, ${l === 1 ? 'half' : 'two thirds'} its size`,
    apply: (c, l) => { c.light.twin = l === 1 ? 0.5 : 0.66; },
  },

  // ── Friends ──
  {
    id: 'hedgehogs', name: 'Hedgehog Friends', icon: '🦔', branch: 'friends', maxLevel: 1, cost: () => 18, pos: [250, 400],
    info: () => '2 hedgehogs help you every round. They bite armour well, but axes hurt them.',
    apply: (c) => { c.hedgehog.start += 2; },
  },
  {
    id: 'quills', name: 'Sharp Quills', icon: '✶', branch: 'friends', maxLevel: 3, cost: grow(25, 1.7), pos: [310, 320], parent: { skill: 'hedgehogs', level: 1 },
    info: (l) => `Hedgehogs bite ${pct(1 + 0.35 * l)} as hard`,
    apply: (c, l) => { c.hedgehog.damage *= 1 + 0.35 * l; },
  },
  {
    id: 'family', name: 'Big Family', icon: '♥', branch: 'friends', maxLevel: 3, cost: grow(30, 1.7), pos: [215, 320], parent: { skill: 'hedgehogs', level: 1 },
    info: (l) => `${2 + l} hedgehogs at the start of every round`,
    apply: (c, l) => { c.hedgehog.start += l; },
  },
  {
    id: 'burrow', name: 'The Old Burrow', icon: '◖', branch: 'friends', maxLevel: 1, cost: () => 90, pos: [210, 230], parent: { skill: 'family', level: 1 },
    info: () => 'A new hedgehog comes out of the burrow every 10 s, up to 4 at a time',
    apply: (c) => { c.burrow = true; },
  },
  {
    id: 'hive', name: 'Beehive', icon: '🐝', branch: 'friends', maxLevel: 1, cost: () => 70, pos: [310, 230], parent: { skill: 'quills', level: 1 },
    info: () => '3 bees chase fast enemies, like hounds, wherever they are',
    apply: (c) => { c.bees.count = 3; },
  },
  {
    id: 'swarm', name: 'Bigger Swarm', icon: '❋', branch: 'friends', maxLevel: 3, cost: grow(55, 1.7), pos: [320, 140], parent: { skill: 'hive', level: 1 },
    info: (l) => `${3 + l} bees that sting ${pct(1 + 0.2 * l)} as hard`,
    apply: (c, l) => { c.bees.count += l; c.bees.damage *= 1 + 0.2 * l; },
  },
  {
    id: 'beeLight', name: 'Bees Love Light', icon: '❂', branch: 'friends', maxLevel: 1, cost: () => 120, pos: [268, 70], parent: { skill: 'swarm', level: 1 },
    info: () => 'Bees wait inside your light instead of at the hive, ready to strike',
    apply: (c) => { c.bees.followLight = true; },
  },
  {
    id: 'march', name: 'Follow the Light', icon: '⇢', branch: 'friends', maxLevel: 1, cost: () => 100, pos: [215, 140], parent: { skill: 'burrow', level: 1 },
    info: () => 'Hedgehogs with nothing to bite walk to your light',
    apply: (c) => { c.hedgehog.followLight = true; },
  },

  // ── Roots ──
  {
    id: 'roots', name: 'Deep Roots', icon: '❦', branch: 'roots', maxLevel: 5, cost: grow(10, 1.6), pos: [180, 560],
    info: (l) => `The tree has ${pct(1 + 0.35 * l)} health`,
    apply: (c, l) => { c.tree.maxHp *= 1 + 0.35 * l; },
  },
  {
    id: 'thorns', name: 'Thorn Bark', icon: '⟁', branch: 'roots', maxLevel: 3, cost: grow(30, 1.7), pos: [110, 630], parent: { skill: 'roots', level: 1 },
    info: (l) => `Each axe that hits the tree takes ${3 * l} damage back`,
    apply: (c, l) => { c.tree.thorns = 3 * l; },
  },
  {
    id: 'regrow', name: 'Living Wood', icon: '❀', branch: 'roots', maxLevel: 3, cost: grow(40, 1.7), pos: [250, 630], parent: { skill: 'roots', level: 2 },
    info: (l) => `The tree heals ${l} health a second`,
    apply: (c, l) => { c.tree.regen = l; },
  },
  {
    id: 'bramble', name: 'Bramble Ring', icon: '✿', branch: 'roots', maxLevel: 2, cost: grow(60, 1.7), pos: [80, 710], parent: { skill: 'thorns', level: 1 },
    info: (l) => `Enemies close to the tree walk ${pct(0.2 * l)} slower`,
    apply: (c, l) => { c.tree.bramble = 0.2 * l; },
  },
];

export const skillById = (id: string) => SKILLS.find((s) => s.id === id)!;
