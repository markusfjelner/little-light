import type { EnemyDef } from './types';

export const ENEMIES: Record<string, EnemyDef> = {
  woodcutter: {
    id: 'woodcutter', name: 'Woodcutter', cls: 'common',
    hp: 16, speed: 68, radius: 14, damage: 4, attackInterval: 1.0, rings: 0.5, vsHedgehog: 1.6,
  },
  hound: {
    id: 'hound', name: 'Hunting hound', cls: 'swarm',
    hp: 9, speed: 125, radius: 11, damage: 2, attackInterval: 0.6, rings: 0.3, vsHedgehog: 0.6,
  },
  foreman: {
    id: 'foreman', name: 'Armoured foreman', cls: 'armored',
    hp: 110, speed: 34, radius: 20, damage: 10, attackInterval: 1.2, rings: 3, vsHedgehog: 1.2,
  },
  ironJarl: {
    id: 'ironJarl', name: 'The Iron Jarl', cls: 'armored', boss: true,
    hp: 1600, speed: 30, radius: 34, damage: 30, attackInterval: 1.5, rings: 80, vsHedgehog: 2,
  },
};
