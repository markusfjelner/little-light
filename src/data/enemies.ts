import type { EnemyDef } from './types';

export const ENEMIES: Record<string, EnemyDef> = {
  woodcutter: {
    id: 'woodcutter', name: 'Woodcutter', cls: 'common',
    hp: 16, speed: 70, radius: 14, damage: 4, attackInterval: 1.0, rings: 0.6, vsHedgehog: 1.6,
  },
  hound: {
    id: 'hound', name: 'Hunting hound', cls: 'swarm', skittish: true,
    hp: 14, speed: 150, radius: 11, damage: 3, attackInterval: 0.6, rings: 0.5, vsHedgehog: 1,
  },
  foreman: {
    id: 'foreman', name: 'Armoured foreman', cls: 'armored',
    hp: 110, speed: 34, radius: 20, damage: 10, attackInterval: 1.2, rings: 3, vsHedgehog: 1.2,
  },
  ironJarl: {
    id: 'ironJarl', name: 'The Iron Jarl', cls: 'armored', boss: true,
    hp: 2200, speed: 32, radius: 34, damage: 25, attackInterval: 1.0, rings: 0, vsHedgehog: 2,
  },
};
