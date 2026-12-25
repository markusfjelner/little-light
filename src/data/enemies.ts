import type { EnemyDef } from './types';

export const ENEMIES: Record<string, EnemyDef> = {
  // ── Chapter I: the Guardian Grove ──
  woodcutter: {
    id: 'woodcutter', name: 'Woodcutter', cls: 'common',
    hp: 20, speed: 70, radius: 14, damage: 4, attackInterval: 1.0, rings: 1.0, vsHedgehog: 1.6,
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
    hp: 2100, speed: 34, radius: 34, damage: 25, attackInterval: 1.0, rings: 0, vsHedgehog: 2,
  },
  machine: {
    id: 'machine', name: 'The war machine', cls: 'armored', thrower: 250,
    hp: 360, speed: 26, radius: 30, damage: 13, attackInterval: 3.4, rings: 12, vsHedgehog: 1,
  },

  // ── Chapter II: Autumn. The Ironworks' men come back covered in frost; one of Winter's men digs. ──
  digger: {
    id: 'digger', name: 'Frost digger', cls: 'common', digger: true,
    hp: 24, speed: 52, radius: 14, damage: 3, attackInterval: 1.2, rings: 1.6, vsHedgehog: 1,
  },
  // The Barrow Folk: four people, not a crowd.
  smith: {
    id: 'smith', name: 'The Old Smith', cls: 'armored', folk: 'smith',
    hp: 210, speed: 27, radius: 24, damage: 9, attackInterval: 1.5, rings: 14, vsHedgehog: 1.2,
  },
  mourner: {
    id: 'mourner', name: 'The Mourner', cls: 'common', folk: 'mourner',
    hp: 120, speed: 62, radius: 18, damage: 5, attackInterval: 0.9, rings: 14, vsHedgehog: 0.6,
  },
  lamplighter: {
    id: 'lamplighter', name: 'The Lamplighter', cls: 'spirit', folk: 'lamplighter',
    hp: 130, speed: 78, radius: 17, damage: 0, attackInterval: 1.0, rings: 14, vsHedgehog: 0.4,
  },
  barrowQueen: {
    id: 'barrowQueen', name: 'The Barrow Queen', cls: 'common', boss: true,
    hp: 1500, speed: 34, radius: 30, damage: 12, attackInterval: 2.0, rings: 0, vsHedgehog: 1.5, folk: 'queen',
  },

  // ── Retired: the Frostmarsh (may return with the Winter Court) ──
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
