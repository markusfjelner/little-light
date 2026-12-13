import type { RunConfig } from './types';

export interface ShopItem {
  id: string;
  name: string;
  icon: string;
  desc: string;
  cost: number; // bread
  max: number;
  needs?: { unit?: 'badger' | 'owl'; quest?: string };
  apply: (cfg: RunConfig, count: number) => void;
}

/** Bought with bread before a round. Lasts one round only. */
export const SHOP: ShopItem[] = [
  {
    id: 'hedgehog', name: 'Extra hedgehog', icon: '🦔', desc: 'Starts the round with you', cost: 8, max: 6,
    apply: (c, n) => { c.start.hedgehog += n; },
  },
  {
    id: 'badger', name: 'Extra badger', icon: '🦡', desc: 'Starts the round with you', cost: 18, max: 4,
    needs: { unit: 'badger' }, apply: (c, n) => { c.start.badger += n; },
  },
  {
    id: 'owl', name: 'Extra owl', icon: '🦉', desc: 'Starts the round with you', cost: 20, max: 3,
    needs: { unit: 'owl' }, apply: (c, n) => { c.start.owl += n; },
  },
  {
    id: 'stew', name: 'Warm stew', icon: '🍲', desc: '+30% light damage this round', cost: 25, max: 1,
    apply: (c, n) => { if (n) c.circle.tickDamage *= 1.3; },
  },
  {
    id: 'oil', name: 'Lantern oil', icon: '🏮', desc: '+20% light radius this round', cost: 22, max: 1,
    apply: (c, n) => { if (n) c.circle.radius *= 1.2; },
  },
  {
    id: 'salve', name: 'Bark salve', icon: '🌿', desc: '+30% tree health this round', cost: 18, max: 1,
    apply: (c, n) => { if (n) c.tree.maxHp *= 1.3; },
  },
  {
    id: 'honey', name: 'Honey cakes', icon: '🍯', desc: 'Animals +40% health this round', cost: 26, max: 1,
    needs: { quest: 'bread300' }, apply: (c, n) => { if (n) for (const u of Object.values(c.units)) u.hp *= 1.4; },
  },
];
