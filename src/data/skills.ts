import type { BuildingId, CurrencyId, DiscoveryId, RunConfig } from './types';

export type Branch = 'light' | 'grove' | 'village' | 'amber' | 'iron';

export const BRANCHES: Record<Branch, { name: string; blurb: string; currency: CurrencyId }> = {
  light: { name: 'The Light', blurb: 'Your circle: damage, size, speed and fire.', currency: 'xp' },
  grove: { name: 'The Grove', blurb: 'Animals that defend the tree.', currency: 'xp' },
  village: { name: 'The Village', blurb: 'The tree, buildings and the harvest.', currency: 'xp' },
  amber: { name: 'Amber', blurb: 'Rare gifts bought with amber.', currency: 'amber' },
  iron: { name: 'Iron', blurb: 'The Jarl\'s iron, put to better use.', currency: 'iron' },
};

export interface Cost { xp?: number; amber?: number; iron?: number }

export interface SkillDef {
  id: string;
  name: string;
  icon: string;
  branch: Branch;
  maxLevel: number;
  desc: string; // per level
  cost: (nextLevel: number) => Cost;
  requires?: { skill: string; level?: number }[];
  requiresDiscovery?: DiscoveryId;
  requiresChapter?: string; // chapter id that must be reached (teases future content)
  building?: BuildingId;
  unlocksQuest?: string;
  apply: (cfg: RunConfig, level: number) => void;
}

const grow = (base: number, f = 1.6) => (l: number) => ({ xp: Math.round(base * 1.25 * Math.pow(f * 1.06, l - 1)) });

export const SKILLS: SkillDef[] = [
  // ── The Light ──
  {
    id: 'brighter', name: 'Brighter Flame', icon: '🔥', branch: 'light', maxLevel: 6,
    desc: '+20% light damage', cost: grow(20, 1.55),
    apply: (c, l) => { c.circle.tickDamage *= 1 + 0.2 * l; },
  },
  {
    id: 'wider', name: 'Wider Glow', icon: '◎', branch: 'light', maxLevel: 4,
    desc: '+10% light radius', cost: grow(30, 1.7),
    apply: (c, l) => { c.circle.radius *= 1 + 0.1 * l; },
  },
  {
    id: 'swift', name: 'Swift Light', icon: '➶', branch: 'light', maxLevel: 3,
    desc: '+20% light speed', cost: grow(25, 1.8),
    apply: (c, l) => { c.circle.speed *= 1 + 0.2 * l; },
  },
  {
    id: 'kindling', name: 'Kindling', icon: '✺', branch: 'light', maxLevel: 3,
    desc: 'The light sets enemies burning (more chance and heat per level)', cost: grow(60, 1.8),
    requires: [{ skill: 'brighter', level: 2 }], unlocksQuest: 'burn60',
    apply: (c, l) => { c.circle.burnChance = 0.25 + 0.15 * l; c.circle.burnDps = 4 + 3 * l; },
  },
  {
    id: 'wildfire', name: 'Wildfire', icon: '☄', branch: 'light', maxLevel: 1,
    desc: 'Burning enemies spread the fire when they fall. (Reward from a quest, or buy it.)',
    cost: () => ({ xp: 260 }), requires: [{ skill: 'kindling', level: 1 }],
    apply: (c) => { c.circle.wildfire = true; },
  },
  {
    id: 'pulse', name: 'Hearth Pulse', icon: '❂', branch: 'light', maxLevel: 3,
    desc: 'Every few ticks the light pulses for triple damage (more often per level)', cost: grow(90, 1.7),
    requires: [{ skill: 'wider', level: 2 }],
    apply: (c, l) => { c.circle.pulseEvery = 7 - l; },
  },

  // ── The Grove ──
  {
    id: 'moreHedgehogs', name: 'Hedgehog Family', icon: '🦔', branch: 'grove', maxLevel: 4,
    desc: '+1 hedgehog at the start of every round', cost: grow(25, 1.7),
    apply: (c, l) => { c.start.hedgehog += l; },
  },
  {
    id: 'quills', name: 'Sharper Quills', icon: '✶', branch: 'grove', maxLevel: 4,
    desc: '+25% hedgehog damage', cost: grow(30, 1.6),
    apply: (c, l) => { c.units.hedgehog.damage *= 1 + 0.25 * l; },
  },
  {
    id: 'hide', name: 'Thick Hide', icon: '⛨', branch: 'grove', maxLevel: 4,
    desc: '+20% health for all animals', cost: grow(35, 1.6),
    apply: (c, l) => { for (const u of Object.values(c.units)) u.hp *= 1 + 0.2 * l; },
  },
  {
    id: 'warmHearts', name: 'Warm Hearts', icon: '♥', branch: 'grove', maxLevel: 3,
    desc: 'Animals inside the light deal +25% more damage', cost: grow(45, 1.7),
    apply: (c, l) => { c.warmBonus += 0.25 * l; },
  },
  {
    id: 'badgers', name: 'Badger Sett', icon: '🦡', branch: 'grove', maxLevel: 1,
    desc: 'Badgers join you: crushing bites that break armour. Builds a sett that sends badgers.',
    cost: () => ({ xp: 120 }), requires: [{ skill: 'quills', level: 1 }], building: 'sett', unlocksQuest: 'badgerForemen',
    apply: (c) => { c.units.badger.unlocked = true; c.buildings.push('sett'); },
  },
  {
    id: 'badgerJaws', name: 'Badger Jaws', icon: '⚒', branch: 'grove', maxLevel: 3,
    desc: '+30% badger damage', cost: grow(70, 1.6), requires: [{ skill: 'badgers' }],
    apply: (c, l) => { c.units.badger.damage *= 1 + 0.3 * l; },
  },
  {
    id: 'owls', name: 'Owl Nest', icon: '🦉', branch: 'grove', maxLevel: 1,
    desc: 'Owls fly with the light and mark enemies: marked enemies take +25% damage.',
    cost: () => ({ xp: 150 }), requiresDiscovery: 'owlFeather', building: 'nest', unlocksQuest: 'mark150',
    apply: (c) => { c.units.owl.unlocked = true; c.buildings.push('nest'); },
  },
  {
    id: 'keenEyes', name: 'Keen Eyes', icon: '◉', branch: 'grove', maxLevel: 2,
    desc: 'Marked enemies take +15% more damage', cost: grow(110, 1.7), requires: [{ skill: 'owls' }],
    apply: (c, l) => { c.markBonus += 0.15 * l; },
  },
  {
    id: 'fireQuills', name: 'Fire Quills', icon: '✹', branch: 'grove', maxLevel: 1,
    desc: 'Hedgehogs inside the light set enemies burning.', cost: () => ({ xp: 200 }),
    requires: [{ skill: 'kindling' }, { skill: 'quills', level: 2 }],
    apply: (c) => { c.fireQuills = true; },
  },
  {
    id: 'fox', name: 'Fox Den', icon: '🦊', branch: 'grove', maxLevel: 1,
    desc: 'Foxes hunt glimmering enemies.', cost: () => ({ xp: 300 }), requiresChapter: 'frostmarsh',
    apply: () => {},
  },

  // ── The Village ──
  {
    id: 'bark', name: 'Stout Bark', icon: '🌳', branch: 'village', maxLevel: 6,
    desc: '+20% tree health', cost: grow(20, 1.5),
    apply: (c, l) => { c.tree.maxHp *= 1 + 0.2 * l; },
  },
  {
    id: 'burrow', name: 'Hedgehog Burrow', icon: '⌂', branch: 'village', maxLevel: 1,
    desc: 'A burrow that sends out a new hedgehog every 15 seconds.', cost: () => ({ xp: 70 }),
    requires: [{ skill: 'moreHedgehogs', level: 1 }], building: 'burrow',
    apply: (c) => { c.buildings.push('burrow'); },
  },
  {
    id: 'bakery', name: 'Bakery', icon: '🍞', branch: 'village', maxLevel: 3,
    desc: 'Bakes bread during the round (more per level).', cost: grow(50, 1.8), building: 'bakery', unlocksQuest: 'bread300',
    apply: (c, l) => { c.buildings.push('bakery'); c.bakeryBread = 2 + 2 * l; },
  },
  {
    id: 'elders', name: 'Wise Elders', icon: '✦', branch: 'village', maxLevel: 4,
    desc: '+15% XP from rounds', cost: grow(40, 1.7),
    apply: (c, l) => { c.rewards.xpMul *= 1 + 0.15 * l; },
  },
  {
    id: 'bramble', name: 'Bramble Ring', icon: '❦', branch: 'village', maxLevel: 3,
    desc: 'Thorns around the tree slow enemies by 15%', cost: grow(55, 1.7), requires: [{ skill: 'bark', level: 2 }],
    apply: (c, l) => { c.bramble = 0.15 * l; },
  },
  {
    id: 'shrine', name: 'Ember Shrine', icon: '⛩', branch: 'village', maxLevel: 2,
    desc: 'Every 12 seconds the shrine sets nearby enemies burning.', cost: grow(140, 1.8),
    requiresDiscovery: 'warmStone', building: 'shrine',
    apply: (c, l) => { c.buildings.push('shrine'); c.shrineDamage = 6 + 6 * l; },
  },
  {
    id: 'diggers', name: 'Moles\' Help', icon: '⛏', branch: 'village', maxLevel: 2,
    desc: 'Digging is 20% faster', cost: grow(45, 1.8), requiresDiscovery: 'owlFeather',
    apply: (c, l) => { c.rewards.digTime *= 1 - 0.2 * l; },
  },

  // ── Amber (appears when amber is discovered) ──
  {
    id: 'amberCharm', name: 'Amber Charm', icon: '✧', branch: 'amber', maxLevel: 3,
    desc: 'Glimmering enemies appear more often', cost: (l) => ({ amber: 3 * l }),
    apply: (c, l) => { c.rewards.glimmerChance *= 1 + 0.5 * l; },
  },
  {
    id: 'amberSap', name: 'Amber Sap', icon: '❈', branch: 'amber', maxLevel: 3,
    desc: 'The tree slowly heals itself', cost: (l) => ({ amber: 4 * l }),
    apply: (c, l) => { c.tree.regen = 1.5 * l; },
  },
  {
    id: 'amberLens', name: 'Amber Lens', icon: '◈', branch: 'amber', maxLevel: 3,
    desc: '+15% light damage and +5% radius', cost: (l) => ({ amber: 5 * l }),
    apply: (c, l) => { c.circle.tickDamage *= 1 + 0.15 * l; c.circle.radius *= 1 + 0.05 * l; },
  },

  // ── Iron (appears when iron is discovered: the bridge to chapter II) ──
  {
    id: 'smithy', name: 'Smithy', icon: '⚙', branch: 'iron', maxLevel: 1,
    desc: 'Iron shod claws: +20% damage for all animals. The smith has more to offer in the Frostmarsh.',
    cost: () => ({ iron: 5 }),
    apply: (c) => { for (const u of Object.values(c.units)) u.damage *= 1.2; },
  },
  {
    id: 'ironStove', name: 'Iron Stove', icon: '♨', branch: 'iron', maxLevel: 1,
    desc: 'Keeps the light burning through frost.', cost: () => ({ iron: 8 }), requiresChapter: 'frostmarsh',
    apply: () => {},
  },
];

export const skillById = (id: string) => SKILLS.find((s) => s.id === id)!;
