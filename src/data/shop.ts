import type { RunConfig } from './types';

/** Bought with offerings before a round. Lasts that round only. */
export interface ShopItem {
  id: string;
  name: string;
  icon: string;
  desc: string;
  cost: number;
  max: number;
  apply: (cfg: RunConfig, count: number) => void;
}

export const SHOP: ShopItem[] = [
  {
    id: 'milk', name: 'Bowl of milk', icon: '🥛', desc: 'Poured at the roots: +40% tree health', cost: 6, max: 1,
    apply: (c, n) => { if (n) c.tree.maxHp *= 1.4; },
  },
  {
    id: 'oil', name: 'Lantern oil', icon: '🏮', desc: '+20% light size', cost: 8, max: 1,
    apply: (c, n) => { if (n) c.light.radius *= 1.2; },
  },
  {
    id: 'resin', name: 'Pine resin', icon: '🌲', desc: 'Things catch fire more easily', cost: 8, max: 1,
    apply: (c, n) => { if (n) c.light.burnChance += 0.25; },
  },
  {
    id: 'hedgehog', name: 'Extra hedgehog', icon: '🦔', desc: 'Joins you for this round', cost: 5, max: 4,
    apply: (c, n) => { c.hedgehog.start += n; },
  },
];

/** Shop items that are there as soon as offerings are. */
export const SHOP_BASE = ['milk'];
