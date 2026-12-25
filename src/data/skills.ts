import type { Road, RunConfig } from './types';

/**
 * The skill tree IS the guardian tree. Buds sit on the real tree in the scene:
 * Light in the left of the crown, Friends in the right, Roots in the soil below.
 * `spot` is the bud's position in scene coordinates (the tree's trunk is at x 360,
 * the ground under it at y 700; the crown spans about x 190–530, y 350–640).
 *
 * A bud is hidden until its parent is learned, and some also wait until you have done
 * something (`gate`): Brighter Light is the only bud at the start. `show` lists the numbers the bud changes; the card shows them
 * as "before → after", computed from the real game config.
 */
export type Branch = 'light' | 'friends' | 'roots' | 'winter' | 'iron' | 'wood';

/** What you have done so far, counted over the whole story. `text` is how a closed bud asks for it. */
export type Deed = 'woodcutter' | 'hound' | 'foreman' | 'digger' | 'digs' | 'hedgehogDamage' | 'lamps' | 'falls';
export const DEEDS: Record<Deed, (n: number) => string> = {
  woodcutter: (n) => `Opens after driving off ${n} woodcutters`,
  hound: (n) => `Opens after driving off ${n} hounds`,
  foreman: (n) => `Opens after driving off ${n} foremen`,
  digger: (n) => `Opens after driving off ${n} frost diggers`,
  digs: (n) => `Opens after digging ${n} times`,
  hedgehogDamage: (n) => `Opens when your hedgehogs have bitten for ${n}`,
  lamps: (n) => `Opens after answering the Forge-master's lamp ${n} times`,
  falls: (n) => `Opens after the tree has fallen ${n} times`,
};

export interface SkillDef {
  id: string;
  name: string;
  icon: string;
  branch: Branch;
  maxLevel: number;
  cost: (nextLevel: number) => number;
  parent?: { skill: string; level: number };
  gate?: { deed: Deed; count: number }; // opens when you have done this, all told
  chapter?: string; // hidden until this chapter has been reached
  chapterOn?: Partial<Record<Road, string>>; // the same, but only on that road
  grows?: boolean; // gains 2 more levels in every new chapter you reach
  currency?: 'amber' | 'logs'; // amber: paid from the Amber store (the big skills); logs: the Iron branch, or Old Wood
  road?: Road; // only on this road (see PACT in deals.ts)
  free?: boolean; // level 1 comes with the Pact
  ringCost?: (nextLevel: number) => number; // an Amber skill also costs Growth Rings
  needs?: 'dig'; // hidden until Uggla has shown you how to dig
  spot: [number, number];
  desc: string;
  show: (c: RunConfig) => [string, string][];
  apply: (cfg: RunConfig, level: number) => void;
}

const grow = (base: number, f: number) => (l: number) => Math.round(base * Math.pow(f, l - 1));
/** Logs for the skills of your road: the first level comes with the Pact, or costs `a`. */
const logs = (a: number) => (l: number) => (l < 2 ? 0 : Math.round(a * Math.pow(1.7, l - 2)));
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
    id: 'quick', name: 'Quick Pulse', icon: '❖', branch: 'light', maxLevel: 4, grows: true, cost: grow(18, 2.0), spot: [232, 540], parent: { skill: 'brighter', level: 1 },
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
    id: 'gather', name: 'Gathering Light', icon: '☀', branch: 'light', maxLevel: 3, grows: true, cost: grow(34, 2.0), spot: [222, 462], parent: { skill: 'quick', level: 1 },
    desc: 'The light gathers strength as it travels. After a long way, the next pulse hits much harder.',
    show: (c) => [['After a long way', c.light.gather ? `${n(c.light.damage * (1 + c.light.gather))} damage` : 'no more than usual']],
    apply: (c, l) => { c.light.gather = 0.5 + 0.4 * l; },
  },
  {
    id: 'pull', name: 'Moth Pull', icon: '⊙', branch: 'light', maxLevel: 1, cost: () => 320, spot: [262, 398], parent: { skill: 'wider', level: 3 },
    desc: 'Woodcutters and hounds near the light are drawn into it. Armour and bosses are too heavy.',
    show: (c) => [['Pull', c.light.pull ? 'yes' : 'no']],
    apply: (c) => { c.light.pull = 55; },
  },
  {
    id: 'mirror', name: 'Mirror Light', icon: '◐', branch: 'light', maxLevel: 2, currency: 'amber', cost: (l) => (l === 1 ? 4 : 6), ringCost: (l) => (l === 1 ? 80 : 160), spot: [205, 388], parent: { skill: 'gather', level: 1 },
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
    id: 'hedgehogs', name: 'A Hedgehog Friend', icon: '🦔', branch: 'friends', maxLevel: 1, currency: 'amber', cost: () => 1, needs: 'dig', spot: [422, 592],
    desc: 'For one piece of amber, a hedgehog moves in under the tree. Its bite cracks armour; axes hurt it.',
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
    parent: { skill: 'hedgehogs', level: 1 }, gate: { deed: 'hedgehogDamage', count: 300 },
    desc: 'Harder hedgehog bites.',
    show: (c) => [['Bite', n(c.hedgehog.damage)]],
    apply: (c, l) => { c.hedgehog.damage *= 1 + 0.5 * l; },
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
    id: 'hive', name: 'Beehive', icon: '🐝', branch: 'friends', maxLevel: 1, currency: 'amber', cost: () => 0, spot: [478, 468], road: 'natural', free: true,
    desc: 'The bees build a real hive. They fly anywhere and chase fast enemies. After a few stings they rest in the hive. Armour is too hard for them.',
    show: (c) => [['Bees', String(c.bees.count)]],
    apply: (c) => { c.bees.count = 3; },
  },
  {
    id: 'swarm', name: 'Bigger Swarm', icon: '❋', branch: 'friends', maxLevel: 3, grows: true, cost: grow(60, 2.0), spot: [502, 398], parent: { skill: 'hive', level: 1 }, road: 'natural',
    desc: 'One more bee, and sharper stings.',
    show: (c) => [['Bees', String(c.bees.count)], ['Sting', n(c.bees.damage)]],
    apply: (c, l) => { c.bees.count += l; c.bees.damage *= 1 + 0.2 * l; },
  },
  {
    id: 'queen', name: 'The Queen', icon: '♛', branch: 'friends', maxLevel: 1, cost: () => 220, spot: [478, 330], parent: { skill: 'swarm', level: 3 }, road: 'natural',
    desc: 'The queen bee joins the fight. Her sting goes through armour.',
    show: (c) => [['Queen', c.bees.queen ? 'flies' : 'stays home']],
    apply: (c) => { c.bees.queen = true; },
  },
  {
    id: 'fox', name: 'Fox Den', icon: '🦊', branch: 'friends', maxLevel: 2, currency: 'amber', cost: (l) => (l === 1 ? 4 : 6), ringCost: (l) => (l === 1 ? 80 : 160), spot: [538, 612],
    parent: { skill: 'hedgehogs', level: 1 }, gate: { deed: 'foreman', count: 4 }, chapterOn: { iron: 'autumn' },
    desc: 'Foxes run far out. They hunt whoever carries something away, and fetch Shards. Hurt, they run back to their den to heal.',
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
    id: 'roots', name: 'Deep Roots', icon: '❦', branch: 'roots', maxLevel: 5, grows: true, cost: grow(12, 1.9), spot: [360, 800], gate: { deed: 'falls', count: 2 },
    desc: 'A tougher tree.',
    show: (c) => [['Tree health', n(c.tree.maxHp)]],
    apply: (c, l) => { c.tree.maxHp *= 1 + 0.45 * l; },
  },
  {
    id: 'regrow', name: 'Living Wood', icon: '❀', branch: 'roots', maxLevel: 3, cost: grow(40, 2.0), spot: [458, 878], parent: { skill: 'roots', level: 2 },
    desc: 'The tree heals during the fight.',
    show: (c) => [['Heals a second', n(c.tree.regen)]],
    apply: (c, l) => { c.tree.regen = l; },
  },
  {
    id: 'bramble', name: 'Bramble Ring', icon: '✿', branch: 'roots', maxLevel: 2, cost: grow(45, 2.0), spot: [262, 878], parent: { skill: 'roots', level: 1 }, gate: { deed: 'woodcutter', count: 80 },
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
  {
    id: 'fastdig', name: 'Nimble Digging', icon: '⛏', branch: 'roots', maxLevel: 3, cost: grow(24, 2.0), spot: [214, 968], parent: { skill: 'roots', level: 1 }, gate: { deed: 'digs', count: 3 }, needs: 'dig',
    desc: 'The light digs faster.',
    show: (c) => [['A dig takes', s(c.digTime)]],
    apply: (c, l) => { c.digTime *= 1 - 0.2 * l; },
  },
  // ── The road you took in Late Summer, beside the trunk. Paid with Logs. ──
  {
    id: 'ironBand', name: 'Iron Band', icon: '⛓', branch: 'iron', maxLevel: 4, currency: 'logs', road: 'iron', free: true, grows: true, cost: logs(5), spot: [222, 652],
    desc: 'Iron round the trunk. Every blow at the tree bites less.',
    show: (c) => [['A blow at the tree does', `${Math.round((1 - c.tree.band) * 100)}%`]],
    apply: (c, l) => { c.tree.band = 1 - Math.pow(0.87, l); },
  },
  {
    id: 'spikes', name: 'Iron Spikes', icon: '⚔', branch: 'iron', maxLevel: 3, currency: 'logs', road: 'iron', grows: true, cost: (l) => logs(6)(l + 1), spot: [262, 700],
    parent: { skill: 'ironBand', level: 1 }, gate: { deed: 'lamps', count: 2 },
    desc: 'Spikes in the bark. Whoever strikes the tree is hurt back, and the spikes crack armour.',
    show: (c) => [['Spikes', n(c.tree.spikes)]],
    apply: (c, l) => { c.tree.spikes = 3 + 4 * l; },
  },
  {
    id: 'oldwood', name: 'Old Wood', icon: '❧', branch: 'wood', maxLevel: 4, currency: 'logs', road: 'natural', free: true, grows: true, cost: logs(6), spot: [222, 652],
    desc: 'The tree remembers its own wood. It grows stronger, and every Log you save heals it at once.',
    show: (c) => [['Tree health', n(c.tree.maxHp)], ['A saved Log heals', n(c.tree.woodHeal)]],
    apply: (c, l) => { c.tree.maxHp *= 1 + 0.05 * l; c.tree.woodHeal = 3 + 2 * l; },
  },
  {
    id: 'grasp', name: 'Grasping Roots', icon: '⟁', branch: 'wood', maxLevel: 3, currency: 'logs', road: 'natural', cost: (l) => logs(8)(l + 1), spot: [262, 700],
    parent: { skill: 'oldwood', level: 1 },
    desc: 'Roots catch at the feet of anyone who carries something away from the tree.',
    show: (c) => [['Carriers walk at', `${Math.round((1 - c.tree.grasp) * 100)}%`]],
    apply: (c, l) => { c.tree.grasp = 0.15 + 0.15 * l; },
  },
];
export const skillById = (id: string) => SKILLS.find((s) => s.id === id)!;
