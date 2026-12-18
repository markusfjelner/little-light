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
export type Branch = 'light' | 'friends' | 'roots' | 'winter' | 'iron' | 'barrow';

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
  currency?: 'amber' | 'logs'; // amber: paid from the Amber store (the big skills); logs: paid to the Forge-master (the Iron branch)
  deal?: string; // hidden until this Deal is accepted; the Deal gives level 1
  ringCost?: (nextLevel: number) => number; // an Amber skill also costs Growth Rings
  needs?: 'dig'; // hidden until Uggla has shown you how to dig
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
    id: 'brighter', name: 'Brighter Light', icon: '✦', branch: 'light', maxLevel: 5, grows: true, cost: grow(12, 1.95), spot: [298, 592],
    desc: 'Every pulse of light hits harder.',
    show: (c) => [['Damage', n(c.light.damage)]],
    apply: (c, l) => { c.light.damage *= 1 + 0.33 * l; },
  },
  {
    id: 'quick', name: 'Quick Pulse', icon: '❖', branch: 'light', maxLevel: 4, grows: true, cost: grow(20, 2.0), spot: [232, 540], parent: { skill: 'brighter', level: 1 },
    desc: 'The light pulses more often.',
    show: (c) => [['Pulse every', s(c.light.interval)]],
    apply: (c, l) => { c.light.interval /= 1 + 0.2 * l; },
  },
  {
    id: 'wider', name: 'Wider Glow', icon: '◎', branch: 'light', maxLevel: 3, grows: true, cost: grow(24, 2.1), spot: [322, 518], parent: { skill: 'brighter', level: 1 },
    desc: 'A bigger light.',
    show: (c) => [['Size', n(c.light.radius)]],
    apply: (c, l) => { c.light.radius *= 1 + 0.13 * l; },
  },
  {
    id: 'swift', name: 'Swift Light', icon: '➶', branch: 'light', maxLevel: 3, cost: grow(22, 2.1), spot: [302, 450], parent: { skill: 'wider', level: 1 },
    desc: 'The light keeps up with your finger.',
    show: (c) => [['Speed', n(c.light.speed)]],
    apply: (c, l) => { c.light.speed *= 1 + 0.25 * l; },
  },
  {
    id: 'sunburn', name: 'Sunburn', icon: '☀', branch: 'light', maxLevel: 3, cost: grow(40, 2.1), spot: [222, 462], parent: { skill: 'quick', level: 1 },
    desc: 'Pulses can set enemies burning. Fire jumps to their neighbours. Helmets do not stop it.',
    show: (c) => [['Catch fire', `${Math.round(c.light.sunburnChance * 100)}%`], ['Burn a second', n(c.light.sunburnDps)], ['Jumps on', `${Math.round(c.light.sunburnSpread * 100)}%`]],
    apply: (c, l) => { c.light.sunburnChance = 0.15 + 0.1 * l; c.light.sunburnDps = c.light.damage * (0.5 + 0.2 * l); c.light.sunburnSpread = 0.2 + 0.12 * l; },
  },
  {
    id: 'pull', name: 'Moth Pull', icon: '⊙', branch: 'light', maxLevel: 1, cost: () => 320, spot: [262, 398], parent: { skill: 'wider', level: 3 },
    desc: 'Woodcutters and hounds near the light are drawn into it. Armour and bosses are too heavy.',
    show: (c) => [['Pull', c.light.pull ? 'yes' : 'no']],
    apply: (c) => { c.light.pull = 55; },
  },
  {
    id: 'mirror', name: 'Mirror Light', icon: '◐', branch: 'light', maxLevel: 2, currency: 'amber', cost: (l) => (l === 1 ? 4 : 6), ringCost: (l) => (l === 1 ? 80 : 160), spot: [205, 388], parent: { skill: 'sunburn', level: 1 },
    desc: 'A second light shines on the far side of the tree, mirroring yours. It digs, picks up Logs, and stays on a dig spot until the amber is out.',
    show: (c) => [['Mirror size', c.light.mirror ? n(c.light.radius * c.light.mirror) : 'none']],
    apply: (c, l) => { c.light.mirror = l === 1 ? 0.7 : 0.9; },
  },
  {
    id: 'trail', name: 'Sun Trail', icon: '〰', branch: 'light', maxLevel: 3, cost: grow(50, 2.0), spot: [330, 378], parent: { skill: 'swift', level: 1 },
    desc: 'The light leaves a shining trail. An enemy stepping into it is hit as by the light.',
    show: (c) => [['Trail lasts', c.light.trail ? s(c.light.trail) : 'none']],
    apply: (c, l) => { c.light.trail = 1 + l; },
  },
  // ── Friends: the right of the crown ──
  {
    id: 'hedgehogs', name: 'Hedgehog Friends', icon: '🦔', branch: 'friends', maxLevel: 1, cost: () => 18, spot: [422, 592],
    desc: 'Hedgehogs guard the tree. Their bite cracks armour; axes hurt them.',
    show: (c) => [['Hedgehogs', String(c.hedgehog.start)]],
    apply: (c) => { c.hedgehog.start += 1; },
  },
  {
    id: 'family', name: 'Big Family', icon: '♥', branch: 'friends', maxLevel: 3, grows: true, cost: grow(30, 2.0), spot: [400, 522], parent: { skill: 'hedgehogs', level: 1 },
    desc: 'More hedgehogs every round.',
    show: (c) => [['Hedgehogs', String(c.hedgehog.start)]],
    apply: (c, l) => { c.hedgehog.start += l; },
  },
  {
    id: 'quills', name: 'Sharp Quills', icon: '✶', branch: 'friends', maxLevel: 3, grows: true, cost: grow(25, 2.0), spot: [488, 540],
    parent: { skill: 'hedgehogs', level: 1 }, gate: { enemy: 'foreman', count: 5 },
    desc: 'Harder hedgehog bites.',
    show: (c) => [['Bite', n(c.hedgehog.damage)]],
    apply: (c, l) => { c.hedgehog.damage *= 1 + 0.4 * l; },
  },
  {
    id: 'burrow', name: 'The Old Burrow', icon: '◖', branch: 'friends', maxLevel: 1, currency: 'amber', cost: () => 3, ringCost: () => 50, spot: [396, 452], parent: { skill: 'family', level: 1 },
    desc: 'New hedgehogs come out of the burrow during the fight, up to 4 at a time.',
    show: (c) => [['A hedgehog every', c.burrow ? s(c.burrow) : 'never']],
    apply: (c) => { c.burrow = 20; },
  },
  {
    id: 'busy', name: 'Busy Burrow', icon: '◗', branch: 'friends', maxLevel: 2, cost: grow(70, 2.0), spot: [420, 384], parent: { skill: 'burrow', level: 1 },
    desc: 'Hedgehogs come out of the burrow sooner.',
    show: (c) => [['A hedgehog every', c.burrow ? s(c.burrow) : 'never']],
    apply: (c, l) => { c.burrow = 20 - 4 * l; },
  },
  {
    id: 'hive', name: 'Beehive', icon: '🐝', branch: 'friends', maxLevel: 1, currency: 'amber', cost: () => 4, ringCost: () => 70, spot: [478, 468],
    parent: { skill: 'hedgehogs', level: 1 }, gate: { enemy: 'hound', count: 20 },
    desc: 'Bees fly anywhere and chase fast enemies. After a few stings they rest in the hive. Armour is too hard for them.',
    show: (c) => [['Bees', String(c.bees.count)]],
    apply: (c) => { c.bees.count = 3; },
  },
  {
    id: 'swarm', name: 'Bigger Swarm', icon: '❋', branch: 'friends', maxLevel: 3, grows: true, cost: grow(60, 2.0), spot: [502, 398], parent: { skill: 'hive', level: 1 },
    desc: 'One more bee, and sharper stings.',
    show: (c) => [['Bees', String(c.bees.count)], ['Sting', n(c.bees.damage)]],
    apply: (c, l) => { c.bees.count += l; c.bees.damage *= 1 + 0.2 * l; },
  },
  {
    id: 'queen', name: 'The Queen', icon: '♛', branch: 'friends', maxLevel: 1, cost: () => 220, spot: [478, 330], parent: { skill: 'swarm', level: 3 },
    desc: 'The queen bee joins the fight. Her sting goes through armour.',
    show: (c) => [['Queen', c.bees.queen ? 'flies' : 'stays home']],
    apply: (c) => { c.bees.queen = true; },
  },
  {
    id: 'fox', name: 'Fox Den', icon: '🦊', branch: 'friends', maxLevel: 2, currency: 'amber', cost: (l) => (l === 1 ? 4 : 6), ringCost: (l) => (l === 1 ? 80 : 160), spot: [538, 612],
    parent: { skill: 'hedgehogs', level: 1 }, gate: { enemy: 'walker', count: 10 }, chapter: 'autumn',
    desc: 'Foxes run far out and hunt Barrow-walkers first. Hurt, they run back to their den to heal.',
    show: (c) => [['Foxes', String(c.fox.count)]],
    apply: (c, l) => { c.fox.count = l; },
  },
  // ── The crown's top: opened in Autumn (Warm Light, Lantern Light); the rest waits for the Winter Court ──
  {
    id: 'warmth', name: 'Warm Light', icon: '♨', branch: 'winter', maxLevel: 1, cost: () => 60, spot: [360, 296], chapter: 'autumn',
    desc: 'Friends inside your light cannot be lured, lulled or frozen.',
    show: (c) => [['Friends in the light', c.warmAllies ? 'stay awake and stay put' : 'can be lured and lulled']],
    apply: (c) => { c.warmAllies = true; },
  },
  {
    id: 'pierce', name: 'Piercing Rays', icon: '⟡', branch: 'winter', maxLevel: 2, cost: grow(90, 2.0), spot: [286, 244], parent: { skill: 'warmth', level: 1 }, chapter: 'earlyWinter',
    desc: 'Light gets past helmets.',
    show: (c) => [['Light through helmets', ['none', 'a third', 'two thirds'][Math.round(c.light.pierce * 3)] ?? 'none']],
    apply: (c, l) => { c.light.pierce = l / 3; },
  },
  {
    id: 'lantern', name: 'Lantern Light', icon: '☼', branch: 'winter', maxLevel: 2, cost: grow(70, 2.0), spot: [434, 244], parent: { skill: 'warmth', level: 1 },
    desc: 'Your light shows more through the fog.',
    show: (c) => [['Sees through fog', n(c.light.radius * c.light.reveal)]],
    apply: (c, l) => { c.light.reveal += 0.8 * l; },
  },
  {
    id: 'axeGuard', name: 'Bark Shield', icon: '⛉', branch: 'winter', maxLevel: 2, cost: grow(80, 2.0), spot: [360, 204], parent: { skill: 'warmth', level: 1 }, chapter: 'earlyWinter',
    desc: 'Thrown axes bounce off the bark.',
    show: (c) => [['Thrown axe damage', n(6 * (1 - c.tree.axeGuard))]],
    apply: (c, l) => { c.tree.axeGuard = 0.25 * l; },
  },
  // ── Roots: underground ──
  {
    id: 'roots', name: 'Deep Roots', icon: '❦', branch: 'roots', maxLevel: 5, grows: true, cost: grow(10, 1.9), spot: [360, 800],
    desc: 'A tougher tree.',
    show: (c) => [['Tree health', n(c.tree.maxHp)]],
    apply: (c, l) => { c.tree.maxHp *= 1 + 0.45 * l; },
  },
  {
    id: 'thorns', name: 'Thorn Bark', icon: '⟁', branch: 'roots', maxLevel: 3, cost: grow(30, 2.0), spot: [262, 878],
    parent: { skill: 'roots', level: 1 }, gate: { enemy: 'woodcutter', count: 40 },
    desc: 'Whoever strikes the tree gets hurt back.',
    show: (c) => [['Thorns', n(c.tree.thorns)]],
    apply: (c, l) => { c.tree.thorns = 8 * l; },
  },
  {
    id: 'regrow', name: 'Living Wood', icon: '❀', branch: 'roots', maxLevel: 3, cost: grow(40, 2.0), spot: [458, 878], parent: { skill: 'roots', level: 2 },
    desc: 'The tree heals during the fight.',
    show: (c) => [['Heals a second', n(c.tree.regen)]],
    apply: (c, l) => { c.tree.regen = l; },
  },
  {
    id: 'bramble', name: 'Bramble Ring', icon: '✿', branch: 'roots', maxLevel: 2, cost: grow(60, 2.0), spot: [214, 968], parent: { skill: 'thorns', level: 1 },
    desc: 'Brambles slow enemies close to the tree.',
    show: (c) => [['Their speed near the tree', `${Math.round((1 - c.tree.bramble) * 100)}%`]],
    apply: (c, l) => { c.tree.bramble = 0.2 * l; },
  },
  {
    id: 'keen', name: 'Keen Eyes', icon: '◈', branch: 'roots', maxLevel: 3, cost: grow(35, 2.0), spot: [512, 952], parent: { skill: 'roots', level: 1 }, needs: 'dig',
    desc: 'Glowing spots turn up more often.',
    show: (c) => [['Chance of a spot', `${Math.round(c.digChance * 100)}%`]],
    apply: (c, l) => { c.digChance += 0.09 * l; },
  },
  // ── Iron: beside the trunk, on the left, from Deals with the Forge-master. Level 1 comes with the Deal; more costs Logs. ──
  {
    id: 'ironBand', name: 'Iron Band', icon: '⛓', branch: 'iron', maxLevel: 4, currency: 'logs', deal: 'band', cost: (l) => [0, 8, 15, 25, 40][l], spot: [222, 652],
    desc: 'Iron round the trunk. Every blow at the tree bites less. More Logs, more bands.',
    show: (c) => [['A blow at the tree does', `${Math.round((1 - c.tree.band) * 100)}%`]],
    apply: (c, l) => { c.tree.band = 0.1 * l; },
  },
  {
    id: 'tap', name: 'The Tap', icon: '⚱', branch: 'iron', maxLevel: 3, currency: 'logs', deal: 'tap', cost: (l) => [0, 12, 20, 35][l], spot: [176, 696],
    desc: 'An iron tap in the trunk. Logs every Round, and her share goes to the camp. It draws on the tree.',
    show: (c) => [['Logs a Round', String(3 * c.tap)], ['Tree health', n(c.tree.maxHp)]],
    apply: (c, l) => { c.tap = l; c.tree.maxHp *= 1 - 0.06 * l; },
  },
  {
    id: 'risenFriends', name: 'The Risen', icon: '☽', branch: 'barrow', maxLevel: 3, currency: 'amber', deal: 'risen', cost: (l) => [0, 0, 3, 4][l], spot: [540, 690],
    desc: 'The Wakeful\'s gift. Enemies you drive off may rise and fight for the tree a while. The leaves go pale, and Living Wood heals less.',
    show: (c) => [['Rise to fight for you', `${Math.round(c.friendRise * 100)}%`], ['Living Wood heals', n(c.tree.regen)]],
    apply: (c, l) => { c.friendRise = 0.08 * l; c.tree.regen *= 1 - 0.25 * l; },
  },
  {
    id: 'spikes', name: 'Iron Spikes', icon: '⚔', branch: 'iron', maxLevel: 3, currency: 'logs', deal: 'spikes', cost: (l) => [0, 0, 20, 35][l], spot: [262, 700],
    desc: 'Iron spikes in the bark. Whoever strikes the tree is hurt back, and the spikes crack armour.',
    show: (c) => [['Spikes', n(c.tree.spikes)]],
    apply: (c, l) => { c.tree.spikes = 5 * l; },
  },
];
export const skillById = (id: string) => SKILLS.find((s) => s.id === id)!;
