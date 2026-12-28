import type { AmberKind, Fire, Road, RunConfig } from './types';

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
export type Deed = 'woodcutter' | 'hound' | 'foreman' | 'digger' | 'digs' | 'hedgehogDamage' | 'lamps' | 'falls' | 'astray';
export const DEEDS: Record<Deed, (n: number) => string> = {
  woodcutter: (n) => `Opens after driving off ${n} woodcutters`,
  hound: (n) => `Opens after driving off ${n} hounds`,
  foreman: (n) => `Opens after driving off ${n} foremen`,
  digger: (n) => `Opens after driving off ${n} frost diggers`,
  digs: (n) => `Opens after digging ${n} times`,
  hedgehogDamage: (n) => `Opens when your hedgehogs have bitten for ${n}`,
  lamps: (n) => `Opens after answering the Forge-master's lamp ${n} times`,
  astray: () => 'Opens when you have seen your friends led astray',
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
  fire?: Fire; // only if you answered the Forge-master this way in Early Winter
  chapter?: string; // hidden until this chapter has been reached
  chapterOn?: Partial<Record<Road, string>>; // the same, but only on that road
  grows?: boolean; // gains 2 more levels in every new chapter you reach
  currency?: 'amber' | 'logs'; // amber: paid from the Amber store (the big skills); logs: the Iron branch, or Old Wood
  road?: Road; // only on this road (see PACT in deals.ts)
  free?: boolean; // level 1 comes with the Pact
  amberCost?: number; // a Log skill that also costs Amber (the Forge-master's work on your Spells)
  knows?: AmberKind; // hidden until you have found this kind of Amber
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
    desc: 'A second light shines on the far side of the tree, mirroring yours.',
    show: (c) => [['Mirror size', c.light.mirror ? n(c.light.radius * c.light.mirror) : 'none']],
    apply: (c, l) => { c.light.mirror = l === 1 ? 0.7 : 0.9; },
  },
  {
    id: 'mirrordig', name: 'Twin Hands', icon: '◑', branch: 'light', maxLevel: 1, currency: 'amber', cost: () => 3, ringCost: () => 90, spot: [188, 334], parent: { skill: 'mirror', level: 1 },
    desc: 'The mirror light can dig and pick things up too. It stays where it is until it is done.',
    show: (c) => [['The mirror light', c.light.mirrorDig ? 'digs' : 'only shines']],
    apply: (c) => { c.light.mirrorDig = true; },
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
    id: 'wake', name: 'Something Stirs', icon: '❍', branch: 'friends', maxLevel: 2, currency: 'amber', cost: (l) => l + 1, ringCost: (l) => 40 * l, spot: [538, 536], road: 'natural', needs: 'dig',
    parent: { skill: 'hedgehogs', level: 1 }, gate: { deed: 'digs', count: 6 },
    desc: 'Hedgehogs sleep under the moss. When you dig, one of them may wake and come along for the rest of the round.',
    show: (c) => [['One wakes', c.wake ? (c.wake >= 1 ? 'every time' : 'every other time') : 'never']],
    apply: (c, l) => { c.wake = l === 1 ? 0.5 : 1; },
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
    id: 'warmth', name: 'Warm Light', icon: '♨', branch: 'winter', maxLevel: 1, cost: () => 60, spot: [360, 296], chapter: 'autumn', gate: { deed: 'astray', count: 1 },
    desc: 'Friends inside your light stay with you. Nobody can lead them away or sing them to sleep.',
    show: (c) => [['Friends in the light', c.warmAllies ? 'stay with you' : 'can be led astray']],
    apply: (c) => { c.warmAllies = true; },
  },
  {
    id: 'pierce', name: 'Piercing Rays', icon: '⟡', branch: 'winter', maxLevel: 2, cost: grow(90, 2.0), spot: [286, 184], parent: { skill: 'warmth', level: 1 }, chapter: 'midwinter',
    desc: 'Light gets past helmets.',
    show: (c) => [['Light through helmets', ['none', 'a third', 'two thirds'][Math.round(c.light.pierce * 3)] ?? 'none']],
    apply: (c, l) => { c.light.pierce = l / 3; },
  },
  {
    id: 'lantern', name: 'Lantern Light', icon: '☼', branch: 'winter', maxLevel: 2, cost: grow(70, 2.0), spot: [434, 244], parent: { skill: 'warmth', level: 1 }, chapter: 'midwinter',
    desc: 'Your light shows more through the fog.',
    show: (c) => [['Sees through fog', n(c.light.radius * c.light.reveal)]],
    apply: (c, l) => { c.light.reveal += 0.8 * l; },
  },
  // ── Early Winter: the hearths ──
  {
    id: 'kindling', name: 'Quick Kindling', icon: '♦', branch: 'winter', maxLevel: 3, cost: grow(180, 1.9), spot: [286, 262], chapter: 'earlyWinter',
    desc: 'A cold hearth catches sooner under your light.',
    show: (c) => [['A hearth catches in', s(c.hearth.kindle)]],
    apply: (c, l) => { c.hearth.kindle /= 1 + 0.35 * l; },
  },
  {
    id: 'embers', name: 'Deep Embers', icon: '♨', branch: 'winter', maxLevel: 3, cost: grow(220, 1.9), spot: [246, 222], parent: { skill: 'kindling', level: 1 }, chapter: 'earlyWinter',
    desc: 'The hearths burn longer before they have to be lit again.',
    show: (c) => [['A hearth burns for', s(c.hearth.burn)]],
    apply: (c, l) => { c.hearth.burn *= 1 + 0.25 * l; },
  },
  {
    id: 'wide', name: 'A Wider Circle', icon: '◌', branch: 'winter', maxLevel: 2, cost: grow(320, 2.0), spot: [322, 214], parent: { skill: 'kindling', level: 1 }, chapter: 'earlyWinter',
    desc: 'The warmth of a hearth reaches further, and heals your friends faster.',
    show: (c) => [['Warmth reaches', n(c.hearth.reach)], ['Heals a friend', `${n(c.hearth.heal * 100)}% a second`]],
    apply: (c, l) => { c.hearth.reach *= 1 + 0.18 * l; c.hearth.heal *= 1 + 0.5 * l; },
  },
  {
    id: 'axeGuard', name: 'Bark Shield', icon: '⛉', branch: 'winter', maxLevel: 2, cost: grow(260, 2.0), spot: [434, 262], chapter: 'earlyWinter',
    desc: 'The bark thickens. Ice that is thrown at the tree breaks against it.',
    show: (c) => [['Thrown ice does', `${Math.round((1 - c.tree.axeGuard) * 100)}%`]],
    apply: (c, l) => { c.tree.axeGuard = 0.3 * l; },
  },
  {
    id: 'wildfire', name: 'Wildfire', icon: '🔥', branch: 'winter', maxLevel: 3, cost: grow(300, 1.9), spot: [400, 214], fire: 'fed', chapter: 'earlyWinter',
    desc: 'Sunburn catches more often, and jumps from one enemy to the next.',
    show: (c) => [['Your light sets fire', `${Math.round(c.light.sunburnChance * 100)}% of the time`], ['Fire jumps', `${Math.round(c.light.sunburnSpread * 100)}%`]],
    apply: (c, l) => { c.light.sunburnChance += 0.1 * l; c.light.sunburnSpread += 0.2 * l; },
  },
  {
    id: 'heartwood', name: 'Heartwood', icon: '❤', branch: 'winter', maxLevel: 3, cost: grow(300, 1.9), spot: [400, 214], fire: 'refused', chapter: 'earlyWinter',
    desc: 'The tree keeps its warmth at its very heart. It stands firmer, and heals.',
    show: (c) => [['Tree health', n(c.tree.maxHp)], ['Heals a second', n(c.tree.regen)]],
    apply: (c, l) => { c.tree.maxHp *= 1 + 0.12 * l; c.tree.regen += 1.5 * l; },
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
    id: 'ironBand', name: 'Iron Band', icon: '⛓', branch: 'iron', maxLevel: 4, currency: 'logs', road: 'iron', free: true, grows: true, cost: logs(5), spot: [230, 652],
    desc: 'Iron round the trunk. Every blow at the tree bites less.',
    show: (c) => [['A blow at the tree does', `${Math.round((1 - c.tree.band) * 100)}%`]],
    apply: (c, l) => { c.tree.band = 1 - Math.pow(0.87, l); },
  },
  {
    id: 'rebelcamp', name: 'Rebels at the Roots', icon: '⚑', branch: 'iron', maxLevel: 3, currency: 'logs', road: 'iron', grows: true, cost: (l) => logs(5)(l + 1), spot: [270, 702],
    parent: { skill: 'ironBand', level: 1 }, gate: { deed: 'lamps', count: 1 },
    desc: 'Some of her people sleep under the tree, and are there from the start of every round.',
    show: (c) => [['Rebels from the start', String(c.guards)]],
    apply: (c, l) => { c.guards += l; },
  },
  {
    id: 'hammers', name: 'Better Hammers', icon: '⚒', branch: 'iron', maxLevel: 3, currency: 'logs', road: 'iron', grows: true, cost: (l) => logs(6)(l + 1), spot: [236, 748],
    parent: { skill: 'rebelcamp', level: 1 },
    desc: 'She forges at night. Her people hit harder, and stand longer.',
    show: (c) => [['A hammer blow', n(c.rebel.damage)], ['A rebel stands', n(c.rebel.hp)]],
    apply: (c, l) => { c.rebel.damage *= 1 + 0.4 * l; c.rebel.hp *= 1 + 0.25 * l; },
  },
  {
    id: 'lens', name: 'The Lens', icon: '◉', branch: 'iron', maxLevel: 1, currency: 'logs', road: 'iron', cost: () => 8, amberCost: 1, spot: [190, 598], knows: 'gold',
    parent: { skill: 'ironBand', level: 2 },
    desc: 'She grinds it out of amber, night after night. Sunbeams through it are wider, and iron does not stop them. "Think what a big one could do," she says.',
    show: (c) => [['Sunbeams', c.forged.lens ? 'wide, and go through iron' : 'as wide as your light']],
    apply: (c) => { c.forged.lens = true; },
  },
  {
    id: 'barbs', name: 'Iron Thorns', icon: '✣', branch: 'iron', maxLevel: 1, currency: 'logs', road: 'iron', cost: () => 12, amberCost: 1, spot: [176, 650], knows: 'green',
    parent: { skill: 'ironBand', level: 3 },
    desc: 'She has set iron in the sleeping roots. The Root Trap bites whoever it holds.',
    show: (c) => [['The Root Trap', c.forged.barbs ? 'holds and hurts' : 'only holds']],
    apply: (c) => { c.forged.barbs = true; },
  },
  {
    id: 'horn', name: 'The Horn', icon: '⌒', branch: 'iron', maxLevel: 1, currency: 'logs', road: 'iron', cost: () => 16, amberCost: 1, spot: [178, 704], knows: 'white',
    parent: { skill: 'ironBand', level: 3 },
    desc: 'A horn for an owl. Uggla pretends not to like it. The Screech lasts longer, and everyone drops what they are carrying.',
    show: (c) => [['The Screech', c.forged.horn ? 'longer, and they drop everything' : 'they run for a moment']],
    apply: (c) => { c.forged.horn = true; },
  },
  {
    id: 'oldwood', name: 'Old Wood', icon: '❧', branch: 'wood', maxLevel: 4, currency: 'logs', road: 'natural', free: true, grows: true, cost: logs(6), spot: [222, 652],
    desc: 'The tree remembers its own wood. It grows stronger, and every Log you save heals it at once.',
    show: (c) => [['Tree health', n(c.tree.maxHp)], ['A saved Log heals', n(c.tree.woodHeal)]],
    apply: (c, l) => { c.tree.maxHp *= 1 + 0.08 * l; c.tree.woodHeal = 3 + 2 * l; },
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
