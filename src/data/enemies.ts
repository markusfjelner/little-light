import type { EnemyDef } from './types';

export const ENEMIES: Record<string, EnemyDef> = {
  // ── Chapter I: the Guardian Grove ──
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
    hp: 2300, speed: 34, radius: 34, damage: 25, attackInterval: 1.0, rings: 0, vsHedgehog: 2,
  },

  // ── Chapter II: the Frostmarsh ──
  thrower: {
    id: 'thrower', name: 'Axe-thrower', cls: 'common', thrower: 250,
    hp: 22, speed: 62, radius: 14, damage: 6, attackInterval: 2.4, rings: 1, vsHedgehog: 1.4,
  },
  helmet: {
    id: 'helmet', name: 'Helmet-wearer', cls: 'helmet',
    hp: 46, speed: 52, radius: 16, damage: 5, attackInterval: 1.0, rings: 1.4, vsHedgehog: 1.2,
  },
  wisp: {
    id: 'wisp', name: 'Frost wisp', cls: 'spirit', freezes: true, floats: true,
    hp: 18, speed: 85, radius: 12, damage: 2, attackInterval: 1.0, rings: 0.8, vsHedgehog: 0.5,
  },
  rimeHag: {
    id: 'rimeHag', name: 'The Rime Hag', cls: 'common', boss: true,
    hp: 1400, speed: 38, radius: 28, damage: 14, attackInterval: 2.6, rings: 0, vsHedgehog: 1.5,
  },
};
