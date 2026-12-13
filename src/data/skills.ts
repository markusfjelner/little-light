import type { DiscoveryId, RunConfig } from './types';

/**
 * The skill tree grows: a skill is hidden until its parent is learned (or a discovery
 * reveals it). Some skills also add items to the shop.
 */
export interface SkillDef {
  id: string;
  name: string;
  icon: string;
  desc: string;
  maxLevel: number;
  cost: (nextLevel: number) => number; // growth rings
  parent?: { skill: string; level: number };
  revealedBy?: DiscoveryId | 'offerings';
  shopItem?: string;
  apply: (cfg: RunConfig, level: number) => void;
}

const grow = (base: number, f: number) => (l: number) => Math.round(base * Math.pow(f, l - 1));

export const SKILLS: SkillDef[] = [
  // ── Roots of the tree: visible after the first round ──
  {
    id: 'brighter', name: 'Brighter Light', icon: '✦', maxLevel: 5, cost: grow(12, 1.7),
    desc: '+25% light damage',
    apply: (c, l) => { c.light.damage *= 1 + 0.25 * l; },
  },
  {
    id: 'wider', name: 'Wider Glow', icon: '◎', maxLevel: 4, cost: grow(14, 1.75),
    desc: '+12% light size', shopItem: 'oil',
    apply: (c, l) => { c.light.radius *= 1 + 0.12 * l; },
  },
  {
    id: 'roots', name: 'Deep Roots', icon: '❦', maxLevel: 5, cost: grow(10, 1.65),
    desc: '+35% tree health',
    apply: (c, l) => { c.tree.maxHp *= 1 + 0.35 * l; },
  },

  // ── Grown from the light ──
  {
    id: 'swift', name: 'Swift Light', icon: '➶', maxLevel: 3, cost: grow(18, 1.8),
    desc: 'The light follows your finger 20% faster', parent: { skill: 'brighter', level: 1 },
    apply: (c, l) => { c.light.speed *= 1 + 0.2 * l; },
  },
  {
    id: 'kindling', name: 'Kindling', icon: '✺', maxLevel: 3, cost: grow(40, 1.8),
    desc: 'The light can set enemies burning', parent: { skill: 'brighter', level: 2 }, shopItem: 'resin',
    apply: (c, l) => { c.light.burnChance = 0.2 + 0.12 * l; c.light.burnDps = 3 + 2.5 * l; },
  },
  {
    id: 'wildfire', name: 'Wildfire', icon: '☄', maxLevel: 1, cost: () => 140,
    desc: 'Burning enemies pass the fire on when they fall', parent: { skill: 'kindling', level: 1 },
    apply: (c) => { c.light.wildfire = true; },
  },
  {
    id: 'pulse', name: 'Heartbeat', icon: '❂', maxLevel: 3, cost: grow(55, 1.7),
    desc: 'Every few beats the light pulses for triple damage', parent: { skill: 'wider', level: 2 },
    apply: (c, l) => { c.light.pulseEvery = 7 - l; },
  },

  // ── Grown from the roots ──
  {
    id: 'thornBark', name: 'Thorn Bark', icon: '⟁', maxLevel: 3, cost: grow(35, 1.7),
    desc: 'Axes that strike the tree get hurt by thorns', parent: { skill: 'roots', level: 2 },
    apply: (c, l) => { c.tree.thorns = 3 * l; },
  },
  {
    id: 'friends', name: 'Village Friendship', icon: '♥', maxLevel: 3, cost: grow(25, 1.8),
    desc: '+4 offerings before every round', revealedBy: 'offerings',
    apply: () => {},
  },

  // ── Revealed by digging up the old burrow ──
  {
    id: 'hedgehogs', name: 'Hedgehog Friends', icon: '🦔', maxLevel: 1, cost: () => 30,
    desc: 'Two hedgehogs defend the tree. Spiny: hounds hurt themselves biting them. Axes hurt them badly.',
    revealedBy: 'burrow', shopItem: 'hedgehog',
    apply: (c) => { c.hedgehog.start += 2; },
  },
  {
    id: 'quills', name: 'Sharp Quills', icon: '✶', maxLevel: 3, cost: grow(30, 1.7),
    desc: '+30% hedgehog damage', parent: { skill: 'hedgehogs', level: 1 },
    apply: (c, l) => { c.hedgehog.damage *= 1 + 0.3 * l; },
  },
  {
    id: 'spines', name: 'Long Spines', icon: '✳', maxLevel: 3, cost: grow(30, 1.7),
    desc: 'Biting a hedgehog hurts more. Good against hounds.', parent: { skill: 'hedgehogs', level: 1 },
    apply: (c, l) => { c.hedgehog.thorns += 3 * l; },
  },
  {
    id: 'family', name: 'Big Family', icon: '⌂', maxLevel: 3, cost: grow(40, 1.7),
    desc: '+1 hedgehog every round', parent: { skill: 'hedgehogs', level: 1 },
    apply: (c, l) => { c.hedgehog.start += l; },
  },
  {
    id: 'burrow', name: 'The Old Burrow', icon: '◖', maxLevel: 1, cost: () => 110,
    desc: 'A new hedgehog comes out of the burrow every 12 seconds', parent: { skill: 'family', level: 1 },
    apply: (c) => { c.burrow = true; },
  },
];

export const skillById = (id: string) => SKILLS.find((s) => s.id === id)!;
