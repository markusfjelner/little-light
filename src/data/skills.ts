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
export type Deed = 'woodcutter' | 'hound' | 'foreman' | 'digger' | 'digs' | 'hedgehogDamage' | 'lamps' | 'falls' | 'astray' | 'sunbeams';
export const DEEDS: Record<Deed, (n: number) => string> = {
  woodcutter: (n) => `Opens after driving off ${n} woodcutters`,
  hound: (n) => `Opens after driving off ${n} hounds`,
  foreman: (n) => `Opens after driving off ${n} foremen`,
  digger: (n) => `Opens after driving off ${n} frost diggers`,
  digs: (n) => `Opens after digging ${n} times`,
  hedgehogDamage: (n) => `Opens when your hedgehogs have bitten for ${n}`,
  lamps: (n) => `Opens after answering Ylva's lamp ${n} times`,
  astray: () => 'Opens when you have seen your friends led astray',
  sunbeams: (n) => `Opens after ${n} golden ambers`,
  falls: (n) => `Opens after the tree has fallen ${n} times`,
};

/** Something you have decided. Every decision opens a bud, whichever way you answer: see DEALT in profile.ts for how far it can grow. */
export type Deal = 'took' | 'buried' | 'kept' | 'rest' | 'cold' | 'warm';

export interface SkillDef {
  id: string;
  name: string;
  icon: string;
  branch: Branch;
  maxLevel: number;
  cost: (nextLevel: number) => number;
  parent?: { skill: string; level: number };
  gate?: { deed: Deed; count: number }; // opens when you have done this, all told
  deal?: Deal; // only if you have decided this, and never further than you have gone with it
  turned?: boolean; // Frost Flowers: only if you went with the Winter King, when nothing else on the tree opens to you
  fire?: Fire; // only if you answered the Forge-master this way in Early Winter
  chapterOn?: Partial<Record<Road, string>>; // hidden until this Chapter, but only on that road
  parentOn?: Partial<Record<Road, { skill: string; level: number }>>; // another parent on that road
  chapter?: string; // hidden until this chapter has been reached
  onlyIn?: string; // no use anywhere else: hidden outside this Chapter
  grows?: boolean; // gains 3 more levels in every new chapter you reach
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
    apply: (c, l) => { c.light.radius *= 1 + 0.16 * l; },
  },
  {
    id: 'swift', name: 'Swift Light', icon: '➶', branch: 'light', maxLevel: 3, cost: grow(22, 2.1), spot: [302, 450], parent: { skill: 'wider', level: 1 },
    desc: 'The light keeps up with your finger.',
    show: (c) => [['Speed', n(c.light.speed)]],
    apply: (c, l) => { c.light.speed *= 1 + 0.25 * l; },
  },
  {
    id: 'gather', name: 'Gathering Light', icon: '☀', branch: 'light', maxLevel: 3, cost: grow(34, 2.4), spot: [222, 462], parent: { skill: 'quick', level: 1 },
    desc: 'The light gathers strength as it travels. After a long way, the next pulse hits much harder. At level 3 that pulse also reaches wider.',
    show: (c) => [['After a long way', c.light.gather ? `${n(c.light.damage * (1 + c.light.gather))} damage` : 'no more than usual'], ['Such a pulse', c.light.gatherWide ? 'reaches wider' : 'is as wide as your light']],
    apply: (c, l) => { c.light.gather = [0, 1.2, 2.2, 3.2][l]; c.light.gatherWide = l >= 3 ? 0.45 : 0; },
  },
  {
    id: 'steady', name: 'Steady Light', icon: '⊚', branch: 'light', maxLevel: 3, cost: grow(110, 2.0), spot: [173, 432], parent: { skill: 'gather', level: 1 }, chapter: 'autumn',
    desc: 'Rest your light in one place, and it grows stronger by the second. Not in the shade under the tree.',
    show: (c) => [['After two seconds of rest', c.light.steady ? `${n(c.light.damage * (1 + c.light.steady))} damage` : 'no more than usual']],
    apply: (c, l) => { c.light.steady = 0.3 + 0.3 * l; },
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
    desc: 'The light leaves a shining ribbon. It is as wide as your light, beats as often, and shines brighter the more light you have gathered.',
    show: (c) => [['Trail lasts', c.light.trail ? s(c.light.trail) : 'none']],
    apply: (c, l) => { c.light.trail = 1 + l; },
  },
  {
    id: 'loop', name: 'Daisy Chain', icon: '✾', branch: 'light', maxLevel: 3, cost: grow(170, 2.1), spot: [256, 338], parent: { skill: 'trail', level: 2 }, chapter: 'autumn',
    desc: 'Draw a whole circle with your trail, and everything inside it flares up at once.',
    show: (c) => [['Inside the circle', c.light.loop ? `${n(c.light.damage * c.light.loop)} damage` : 'nothing happens']],
    apply: (c, l) => { c.light.loop = 2 + 1.5 * l; },
  },
  // ── Friends: the right of the crown ──
  {
    id: 'hedgehogs', name: 'A Hedgehog Friend', icon: '🦔', branch: 'friends', maxLevel: 1, currency: 'amber', cost: () => 1, needs: 'dig', spot: [422, 592],
    desc: 'For one piece of amber, a hedgehog moves in under the tree. Its bite cracks armour; axes hurt it.',
    show: (c) => [['Hedgehogs', String(c.hedgehog.start)]],
    apply: (c) => { c.hedgehog.start += 1; },
  },
  {
    id: 'family', name: 'Big Family', icon: '♥', branch: 'friends', maxLevel: 3, cost: grow(30, 2.2), spot: [400, 522], parent: { skill: 'hedgehogs', level: 1 },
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
    id: 'stout', name: 'Fat for Winter', icon: '●', branch: 'friends', maxLevel: 2, grows: true, cost: grow(70, 1.9), spot: [541, 478], parent: { skill: 'quills', level: 2 }, chapter: 'autumn',
    desc: 'They have been eating. Rounder hedgehogs, and much harder to hurt.',
    show: (c) => [['A hedgehog can take', n(c.hedgehog.hp)]],
    apply: (c, l) => { c.hedgehog.hp *= 1 + 0.6 * l; },
  },
  {
    id: 'roll', name: 'Rolling Hedgehogs', icon: '↻', branch: 'friends', maxLevel: 2, currency: 'amber', cost: (l) => 1 + 2 * l, ringCost: (l) => 120 * l, spot: [541, 419], parent: { skill: 'stout', level: 1 }, chapter: 'autumn',
    desc: 'A hedgehog curls up and rolls straight through the crowd, hurting everyone on its way.',
    show: (c) => [['Each one rolls every', c.hedgehog.roll ? s(c.hedgehog.roll) : 'never']],
    apply: (c, l) => { c.hedgehog.roll = l === 1 ? 8 : 5.5; },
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
    id: 'hive', name: 'Beehive', icon: '🐝', branch: 'friends', maxLevel: 1, currency: 'amber', cost: () => 1, ringCost: () => 40, spot: [478, 468], road: 'natural', needs: 'dig',
    desc: 'Your bee gets a real hive, and company. Bees fly anywhere and chase fast enemies. After a few stings they rest. Armour is too hard for them.',
    show: (c) => [['Bees', String(c.bees.count)]],
    apply: (c) => { c.bees.count = 2; },
  },
  {
    id: 'swarm', name: 'Bigger Swarm', icon: '❋', branch: 'friends', maxLevel: 3, cost: grow(45, 2.2), spot: [502, 398], parent: { skill: 'hive', level: 1 }, road: 'natural',
    desc: 'One more bee, and much sharper stings.',
    show: (c) => [['Bees', String(c.bees.count)], ['Sting', n(c.bees.damage)]],
    apply: (c, l) => { c.bees.count += l; c.bees.damage *= 1 + 0.6 * l; },
  },
  {
    id: 'honey', name: 'Honey', icon: '⬡', branch: 'friends', maxLevel: 3, cost: grow(120, 2.0), spot: [541, 362], parent: { skill: 'swarm', level: 1 }, road: 'natural', chapter: 'autumn',
    desc: 'Every bee that flies home to rest leaves a little honey in the bark. The tree heals.',
    show: (c) => [['A bee coming home heals', c.bees.honey ? n(c.tree.maxHp * c.bees.honey) : 'nothing']],
    apply: (c, l) => { c.bees.honey = 0.004 + 0.004 * l; },
  },
  {
    id: 'queen', name: 'The Queen', icon: '♛', branch: 'friends', maxLevel: 1, cost: () => 220, spot: [478, 330], parent: { skill: 'swarm', level: 3 }, road: 'natural',
    desc: 'The queen bee joins the fight. Her sting goes through armour.',
    show: (c) => [['Queen', c.bees.queen ? 'flies' : 'stays home']],
    apply: (c) => { c.bees.queen = true; },
  },
  {
    id: 'fox', name: 'Fox Den', icon: '🦊', branch: 'friends', maxLevel: 2, currency: 'amber', cost: (l) => (l === 1 ? 2 : 4), ringCost: (l) => (l === 1 ? 80 : 160), spot: [538, 612],
    parent: { skill: 'hedgehogs', level: 1 }, gate: { deed: 'foreman', count: 4 }, road: 'natural',
    desc: 'Foxes hunt far out, where nobody else goes: first whoever throws, then whoever carries something away. They pounce, and frost cracks under them. They fetch Shards, too.',
    show: (c) => [['Foxes', String(c.fox.count)], ['A pounce', n(c.hedgehog.damage * 4.5)]],
    apply: (c, l) => { c.fox.count = l; },
  },
  {
    id: 'helmets', name: 'Tin Helmets', icon: '⛑', branch: 'friends', maxLevel: 3, road: 'iron', cost: grow(40, 2.0), spot: [478, 468], parent: { skill: 'hedgehogs', level: 1 },
    desc: 'Ylva has made very small helmets. The hedgehogs pretend not to like them. They can take more, and they bite like somebody who can.',
    show: (c) => [['A hedgehog can take', n(c.hedgehog.hp)], ['Bite', n(c.hedgehog.damage)]],
    apply: (c, l) => { c.hedgehog.hp *= 1 + 0.35 * l; c.hedgehog.damage *= 1 + 0.15 * l; },
  },
  {
    id: 'dent', name: 'Hammer and Light', icon: '⚡', branch: 'friends', maxLevel: 1, currency: 'amber', road: 'iron', cost: () => 2, ringCost: () => 90, spot: [502, 398], parent: { skill: 'helmets', level: 1 }, gate: { deed: 'lamps', count: 2 },
    desc: 'Her people make dents, and you shine in through them. Armour that has been struck by a hammer or bitten by a hedgehog does not keep your light out for a while.',
    show: (c) => [['Your light on dented armour', c.dent ? 'goes right through' : 'glances off']],
    apply: (c) => { c.dent = true; },
  },
  // ── The crown's top: opened in Autumn (Warm Light, Lantern Light); the rest waits for the Winter Court ──
  {
    id: 'warmth', name: 'Warm Light', icon: '♨', branch: 'winter', maxLevel: 1, cost: () => 60, spot: [360, 296], chapter: 'autumn', gate: { deed: 'astray', count: 1 },
    desc: 'Friends inside your light stay with you. Nobody can lead them away or sing them to sleep.',
    show: (c) => [['Friends in the light', c.warmAllies ? 'stay with you' : 'can be led astray']],
    apply: (c) => { c.warmAllies = true; },
  },
  {
    id: 'coats', name: 'Winter Coats', icon: '⌂', branch: 'winter', maxLevel: 2, cost: grow(200, 2.0), spot: [382, 344], parent: { skill: 'warmth', level: 1 }, chapter: 'autumn',
    desc: 'Everybody gets one. The cold does not slow your friends, and they can bite through frost, if not as hard.',
    show: (c) => [['A bite through frost', c.coats ? `${Math.round(c.coats * 100)}%` : 'only clinks']],
    apply: (c, l) => { c.coats = 0.3 * l; },
  },
  // ── Midwinter: searching the fog ──
  {
    id: 'lantern', name: 'Lantern Light', icon: '☼', branch: 'winter', maxLevel: 3, cost: grow(420, 1.8), spot: [212, 284], chapter: 'midwinter', onlyIn: 'midwinter',
    desc: 'Your light shows more through the fog.',
    show: (c) => [['Sees through fog', n(c.light.radius * c.light.reveal)]],
    apply: (c, l) => { c.light.reveal += 0.7 * l; },
  },
  {
    id: 'recall', name: 'Long Memory', icon: '❝', branch: 'winter', maxLevel: 2, cost: grow(500, 1.8), spot: [190, 232], parent: { skill: 'lantern', level: 1 }, chapter: 'midwinter', onlyIn: 'midwinter',
    desc: 'A memory opens sooner under your light.',
    show: (c) => [['A memory takes', s(c.recall)]],
    apply: (c, l) => { c.recall *= 1 - 0.28 * l; },
  },
  // ── Early Winter: the hearths ──
  {
    id: 'kindling', name: 'Quick Kindling', icon: '♦', branch: 'winter', maxLevel: 3, cost: grow(180, 1.9), spot: [286, 262], chapter: 'earlyWinter', onlyIn: 'earlyWinter',
    desc: 'A cold hearth catches sooner under your light.',
    show: (c) => [['A hearth catches in', s(c.hearth.kindle)]],
    apply: (c, l) => { c.hearth.kindle /= 1 + 0.35 * l; },
  },
  {
    id: 'embers', name: 'Deep Embers', icon: '♨', branch: 'winter', maxLevel: 3, cost: grow(220, 1.9), spot: [246, 222], parent: { skill: 'kindling', level: 1 }, chapter: 'earlyWinter', onlyIn: 'earlyWinter',
    desc: 'The hearths burn longer before they have to be lit again.',
    show: (c) => [['A hearth burns for', s(c.hearth.burn)]],
    apply: (c, l) => { c.hearth.burn *= 1 + 0.25 * l; },
  },
  {
    id: 'wide', name: 'A Wider Circle', icon: '◌', branch: 'winter', maxLevel: 2, cost: grow(320, 2.0), spot: [322, 214], parent: { skill: 'kindling', level: 1 }, chapter: 'earlyWinter', onlyIn: 'earlyWinter',
    desc: 'The warmth of a hearth reaches further, and heals your friends faster.',
    show: (c) => [['Warmth reaches', n(c.hearth.reach)], ['Heals a friend', `${n(c.hearth.heal * 100)}% a second`]],
    apply: (c, l) => { c.hearth.reach *= 1 + 0.18 * l; c.hearth.heal *= 1 + 0.5 * l; },
  },
  {
    id: 'axeGuard', name: 'Bark Shield', icon: '⛉', branch: 'winter', maxLevel: 2, cost: grow(260, 2.0), spot: [434, 262], chapter: 'earlyWinter', onlyIn: 'earlyWinter',
    desc: 'The bark thickens. Ice that is thrown at the tree breaks against it.',
    show: (c) => [['Thrown ice does', `${Math.round((1 - c.tree.axeGuard) * 100)}%`]],
    apply: (c, l) => { c.tree.axeGuard = 0.3 * l; },
  },
  {
    id: 'hearth3', name: 'A Third Hearth', icon: '⌘', branch: 'winter', maxLevel: 1, currency: 'logs', cost: () => 9, spot: [500, 222], chapter: 'earlyWinter', onlyIn: 'earlyWinter',
    desc: 'One more fire, south of the tree. It pushes the cold further back, and heals your friends there. It is also one more to look after.',
    show: (c) => [['Hearths', String(c.hearths)]],
    apply: (c) => { if (c.hearths) c.hearths = 3; },
  },
  {
    id: 'woodpile', name: 'Woodpile', icon: '≡', branch: 'winter', maxLevel: 3, currency: 'logs', cost: (l) => 3 + 3 * l, spot: [532, 274], parent: { skill: 'hearth3', level: 1 }, chapter: 'earlyWinter', onlyIn: 'earlyWinter',
    desc: 'Dry wood by the hearths. They start the Round with a full fire, and when one goes out it catches again by itself.',
    show: (c) => [['Catches by itself', c.hearth.pile ? `${c.hearth.pile} time${c.hearth.pile > 1 ? 's' : ''} a Round` : 'never']],
    apply: (c, l) => { c.hearth.pile = l; },
  },
  {
    id: 'sunfire', name: 'Sunburn', icon: '☀', branch: 'winter', maxLevel: 1, currency: 'logs', cost: () => 6, amberCost: 2, spot: [400, 214], fire: 'fed', chapter: 'earlyWinter',
    desc: 'A spark from the great fire, in your own light. Whoever it touches may go on burning.',
    show: (c) => [['Your light sets fire', c.light.sunburnChance ? `${Math.round(c.light.sunburnChance * 100)}% of the time` : 'never']],
    apply: (c) => { c.light.sunburnChance = 0.3; c.light.sunburnSpread = 0.1; },
  },
  {
    id: 'wildfire', name: 'Wildfire', icon: '🔥', branch: 'winter', maxLevel: 3, cost: grow(300, 1.9), spot: [450, 206], parent: { skill: 'sunfire', level: 1 }, fire: 'fed', chapter: 'earlyWinter',
    desc: 'Sunburn catches more often, and jumps from one enemy to the next.',
    show: (c) => [['Your light sets fire', `${Math.round(c.light.sunburnChance * 100)}% of the time`], ['Fire jumps', `${Math.round(c.light.sunburnSpread * 100)}%`]],
    apply: (c, l) => { c.light.sunburnChance += 0.08 * l; c.light.sunburnSpread += 0.2 * l; },
  },
  {
    id: 'heartwood', name: 'Heartwood', icon: '❤', branch: 'winter', maxLevel: 3, cost: grow(300, 1.9), spot: [400, 214], fire: 'refused', chapter: 'earlyWinter',
    desc: 'The tree keeps its warmth at its very heart. It stands firmer, and heals.',
    show: (c) => [['Tree health', n(c.tree.maxHp)], ['Heals a second', n(c.tree.regen)]],
    apply: (c, l) => { c.tree.maxHp *= 1 + 0.12 * l; c.tree.regen += 1.5 * l; },
  },
  {
    id: 'shelter', name: 'Room Under the Tree', icon: '⌂', branch: 'winter', maxLevel: 3, cost: grow(260, 1.9), spot: [450, 206], parent: { skill: 'heartwood', level: 1 }, fire: 'refused', chapter: 'earlyWinter',
    desc: 'Not for everyone, Uggla said. But she keeps moving over. Friends close to the trunk mend, and nobody there gives up easily.',
    show: (c) => [['By the trunk, a Friend mends', c.shelter ? `${n(c.shelter * 100)}% a second` : 'no more than usual'], ['And strikes', `${Math.round(100 + c.shelter * 500)}%`]],
    apply: (c, l) => { c.shelter = 0.03 * l; },
  },
  // ── What you have decided. Both answers open a bud, in the same place on the tree. ──
  {
    id: 'rime', name: 'Deep Frost', icon: '❄', branch: 'roots', maxLevel: 3, cost: grow(90, 2.0), spot: [360, 930], deal: 'took', chapter: 'autumn',
    desc: 'The blue stone has got used to your hand. Frostbite is ready again sooner, and reaches further.',
    show: (c) => [['Frostbite is ready again after', s(40 * c.frost.again)], ['It reaches', n(c.light.radius * 3.4 * c.frost.reach)]],
    apply: (c, l) => { c.frost.again = 1 - 0.18 * l; c.frost.reach = 1 + 0.15 * l; },
  },
  {
    id: 'coldroots', name: 'Blue Roots', icon: '❄', branch: 'roots', maxLevel: 3, cost: grow(90, 2.0), spot: [360, 930], deal: 'buried', chapter: 'autumn',
    desc: 'You buried it, and the tree has grown round it. The cold is still down there, but now it is ours. Whoever strikes the trunk may freeze where he stands.',
    show: (c) => [['Whoever strikes the tree freezes', c.coldRoots ? `${Math.round(c.coldRoots * 100)}% of the time` : 'never']],
    apply: (c, l) => { c.coldRoots = 0.04 + 0.05 * l; },
  },
  {
    id: 'tighter', name: 'Hold It Tighter', icon: '✊', branch: 'roots', maxLevel: 3, cost: grow(100, 2.0), spot: [482, 758], deal: 'kept', chapter: 'autumn',
    desc: 'The last summers you have kept grow stronger, the harder you hold on to them. "You are squeezing it, little light," says Uggla.',
    show: (c) => [['What you kept is', `${Math.round(c.tight * 100)}% as strong`]],
    apply: (c, l) => { c.tight = 1 + 0.3 * l; },
  },
  {
    id: 'beds', name: 'They Get Up', icon: '☾', branch: 'roots', maxLevel: 3, cost: grow(190, 1.8), spot: [482, 758], deal: 'rest', chapter: 'earlyWinter',
    desc: 'You let them go to bed, and they have not forgotten it. Once a Round, when the tree is in trouble, somebody gets up and helps. One more for each level, as long as there is anybody up in the hill who sleeps because of you.',
    show: (c) => [['When the tree is half gone', c.beds.come ? `${c.beds.come} of them get${c.beds.come > 1 ? '' : 's'} up` : 'they sleep on'], ['Each gives the tree', `${Math.round(c.beds.heal * 100)}%`]],
    apply: (c, l) => { c.beds.come = l; },
  },
  {
    id: 'pale', name: 'Pale Light', icon: '✧', branch: 'light', maxLevel: 3, cost: grow(210, 1.8), spot: [180, 506], deal: 'cold', chapter: 'earlyWinter',
    desc: 'There is a little of him in your light now. Whoever it touches gets slow and quiet. It can grow once for every gift you have taken.',
    show: (c) => [['Whoever your light has touched', c.pale ? `is ${Math.round(c.pale * 100)}% slower` : 'walks on']],
    apply: (c, l) => { c.pale = 0.14 * l; },
  },
  {
    id: 'nicewarm', name: 'Nice and Warm', icon: '☀', branch: 'light', maxLevel: 3, cost: grow(210, 1.8), spot: [180, 506], deal: 'warm', chapter: 'earlyWinter',
    desc: 'Tova says that you are good to sit beside. Friends in your light mend, and frost melts faster. It can grow once for every time you have said no to him.',
    show: (c) => [['In your light, a Friend mends', c.mend ? `${n(c.mend * 100)}% a second` : 'no more than usual'], ['Frost melts', `${Math.round(c.light.melt * 100)}%`]],
    apply: (c, l) => { c.mend = 0.035 * l; c.light.melt += 0.2 * l; },
  },
  // ── Frost Flowers: the tree does not open to you any more, but something grows on its bark ──
  {
    id: 'moresnow', name: 'One More Snowman', icon: '☃', branch: 'light', maxLevel: 3, cost: grow(240, 1.7), spot: [290, 560], turned: true,
    desc: 'He rolls them, and you find the hats. There are more of them every night.',
    show: (c) => [['Those you lead', `${Math.round(c.snow.more * 100)}%`]],
    apply: (c, l) => { c.snow.more = 1 + 0.2 * l; },
  },
  {
    id: 'longnight', name: 'A Longer Night', icon: '☾', branch: 'light', maxLevel: 2, cost: grow(260, 1.7), spot: [360, 440], turned: true,
    desc: 'You hold on to the dark with him. It is not hard, when there are two of you.',
    show: (c) => [['Morning almost comes after', s(c.snow.night)]],
    apply: (c, l) => { c.snow.night += 30 * l; },
  },
  {
    id: 'coldhands', name: 'Cold Hands', icon: '❅', branch: 'light', maxLevel: 3, cost: grow(240, 1.7), spot: [430, 560], turned: true,
    desc: 'The bark remembers your light. It lets you closer than it ought to.',
    show: (c) => [['Your light bites', `${Math.round(c.snow.bite * 100)}%`]],
    apply: (c, l) => { c.snow.bite = 1 + 0.3 * l; },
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
    id: 'rebelcamp', name: 'Rebels at the Roots', icon: '⚑', branch: 'iron', maxLevel: 3, currency: 'logs', road: 'iron', cost: (l) => logs(5)(l + 1), spot: [270, 702],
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
    id: 'shift', name: 'The Next Shift', icon: '⇄', branch: 'iron', maxLevel: 2, currency: 'logs', road: 'iron', chapter: 'autumn', cost: (l) => 5 + 4 * l, spot: [298, 764],
    parent: { skill: 'rebelcamp', level: 1 },
    desc: 'When one of her people has had enough and goes home, another comes down the hill.',
    show: (c) => [['Somebody takes over after', c.shift ? s(c.shift) : 'never']],
    apply: (c, l) => { c.shift = 24 - 7 * l; },
  },
  {
    id: 'engine', name: 'The Old Machine', icon: '⚙', branch: 'iron', maxLevel: 3, currency: 'logs', road: 'iron', chapter: 'autumn', cost: (l) => 6 + 6 * l, spot: [178, 754],
    parent: { skill: 'hammers', level: 1 },
    desc: 'The war machine the Jarl wanted, facing the other way. It throws at whoever stands furthest out, and frost cracks where the stone lands.',
    show: (c) => [['Throws every', c.engine ? s(9 - 1.5 * c.engine) : 'never'], ['A stone does', n(c.rebel.damage * (4 + 2 * c.engine))]],
    apply: (c, l) => { c.engine = l; },
  },
  {
    id: 'lens', name: 'The Lens', icon: '◉', branch: 'iron', maxLevel: 3, currency: 'logs', chapterOn: { natural: 'autumn' }, cost: (l) => 4 + 4 * l, amberCost: 1, spot: [190, 598], knows: 'gold',
    parent: { skill: 'ironBand', level: 2 }, parentOn: { natural: { skill: 'oldwood', level: 1 } },
    desc: 'Ylva grinds it out of amber, night after night, and every glass is a little bigger than the last. Sunbeams through it are wider, and iron does not stop them. Then they set fire to things. "Think what a really big one could do," she says.',
    show: (c) => [['Sunbeams', ['as wide as your light', 'wide, and go through iron', 'wider, and set fire', 'wider still, set fire, and three more fall'][c.forged.lens]]],
    apply: (c, l) => { c.forged.lens = l; },
  },
  {
    id: 'barbs', name: 'Iron Thorns', icon: '✣', branch: 'iron', maxLevel: 1, currency: 'logs', chapterOn: { natural: 'autumn' }, parentOn: { natural: { skill: 'oldwood', level: 2 } }, cost: () => 12, amberCost: 1, spot: [176, 650], knows: 'green',
    parent: { skill: 'ironBand', level: 3 },
    desc: 'She has set iron in the sleeping roots. The Root Trap bites whoever it holds.',
    show: (c) => [['The Root Trap', c.forged.barbs ? 'holds and hurts' : 'only holds']],
    apply: (c) => { c.forged.barbs = true; },
  },
  {
    id: 'horn', name: 'The Horn', icon: '⌒', branch: 'iron', maxLevel: 1, currency: 'logs', chapterOn: { natural: 'autumn' }, parentOn: { natural: { skill: 'oldwood', level: 3 } }, cost: () => 16, amberCost: 1, spot: [178, 704], knows: 'white',
    parent: { skill: 'ironBand', level: 3 },
    desc: 'A horn for an owl. Uggla pretends not to like it. The Screech lasts longer, and everyone drops what they are carrying.',
    show: (c) => [['The Screech', c.forged.horn ? 'longer, and they drop everything' : 'they run for a moment']],
    apply: (c) => { c.forged.horn = true; },
  },
  {
    id: 'oldwood', name: 'Old Wood', icon: '❧', branch: 'wood', maxLevel: 4, currency: 'logs', road: 'natural', free: true, grows: true, cost: logs(6), spot: [222, 652],
    desc: 'The tree remembers its own wood. It grows stronger, and every Log you save heals it at once.',
    show: (c) => [['Tree health', n(c.tree.maxHp)], ['A saved Log heals', n(c.tree.woodHeal)]],
    apply: (c, l) => { c.tree.maxHp *= 1.22 + 0.06 * l; c.tree.woodHeal = 3 + 2 * l; },
  },
  {
    id: 'saplings', name: 'Saplings', icon: '♧', branch: 'wood', maxLevel: 3, currency: 'logs', road: 'natural', chapter: 'autumn', cost: (l) => 6 + 5 * l, spot: [240, 750],
    parent: { skill: 'oldwood', level: 2 },
    desc: 'Small trees round the big one. No woodcutter can walk past one. Felled, they come up again.',
    show: (c) => [['Saplings', String(c.saplings)]],
    apply: (c, l) => { c.saplings = l + 1; },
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
