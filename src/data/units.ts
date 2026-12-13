import type { UnitId, UnitStats } from './types';

export interface UnitDef {
  id: UnitId;
  name: string;
  blurb: string;
  base: UnitStats;
}

export const UNITS: Record<UnitId, UnitDef> = {
  hedgehog: {
    id: 'hedgehog', name: 'Hedgehog',
    blurb: 'Sturdy guard. Quills cut, so armour shrugs them off.',
    base: { hp: 45, damage: 6, attackInterval: 0.8, range: 6, speed: 60, guard: 170, damageType: 'cut', radius: 11 },
  },
  badger: {
    id: 'badger', name: 'Badger',
    blurb: 'Crushing bites. Answers armoured foes.',
    base: { hp: 90, damage: 16, attackInterval: 1.1, range: 6, speed: 52, guard: 230, damageType: 'crush', radius: 14 },
  },
  owl: {
    id: 'owl', name: 'Owl',
    blurb: 'Flies with the light and marks what it hits, so everything else hits harder.',
    base: { hp: 30, damage: 5, attackInterval: 0.9, range: 150, speed: 160, guard: 9999, damageType: 'cut', radius: 11 },
  },
};
