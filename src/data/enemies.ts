import type { EnemyDef } from './types';

export const ENEMIES: Record<string, EnemyDef> = {
  // ── Chapter I: the Guardian Grove ──
  woodcutter: {
    id: 'woodcutter', name: 'Woodcutter', cls: 'common',
    hp: 20, speed: 70, radius: 14, damage: 4, attackInterval: 1.0, rings: 1.0, vsHedgehog: 1.6,
  },
  // The log crew: they come for the tree's wood, not to fight. Always tough enough to get as far as the trunk (see spawnEnemy).
  logger: {
    id: 'logger', name: 'Log crew', cls: 'common',
    hp: 60, speed: 74, radius: 16, damage: 3, attackInterval: 0.8, rings: 2, vsHedgehog: 1,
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
    hp: 290, speed: 26, radius: 30, damage: 11, attackInterval: 3.4, rings: 12, vsHedgehog: 1,
  },

  // ── Chapter II: Autumn. The Ironworks' men come back covered in frost; one of Winter's men digs. ──
  digger: {
    id: 'digger', name: 'Frost digger', cls: 'common', digger: true,
    hp: 26, speed: 88, radius: 14, damage: 3, attackInterval: 1.2, rings: 1.6, vsHedgehog: 1,
  },
  // The Sleepless: four people, not a crowd. Nobody can hurt them, unless you kept what is theirs and they come for it.
  halvar: {
    id: 'halvar', name: 'The old smith', cls: 'armored', folk: 'halvar',
    hp: 190, speed: 58, radius: 24, damage: 8, attackInterval: 1.5, rings: 10, vsHedgehog: 1.2,
  },
  signe: {
    id: 'signe', name: 'The singer', cls: 'common', folk: 'signe',
    hp: 150, speed: 60, radius: 18, damage: 5, attackInterval: 1.0, rings: 10, vsHedgehog: 0.6,
  },
  lykt: {
    id: 'lykt', name: 'The lamplighter', cls: 'common', folk: 'lykt',
    hp: 150, speed: 66, radius: 17, damage: 4, attackInterval: 1.0, rings: 10, vsHedgehog: 0.4,
  },
  hild: {
    id: 'hild', name: 'Grandmother Hild', cls: 'common', boss: true, folk: 'hild',
    hp: 1700, speed: 34, radius: 32, damage: 12, attackInterval: 2.0, rings: 0, vsHedgehog: 1.5,
  },

  // ── Chapter III: Early Winter. The frozen men, and the village that is freezing. ──
  // Stops far out, where the hedgehogs do not go, and throws ice at the tree and at burning hearths. A few come late in Autumn.
  thrower: {
    id: 'thrower', name: 'Frost thrower', cls: 'common', thrower: 330,
    hp: 24, speed: 62, radius: 14, damage: 5, attackInterval: 2.6, rings: 1.4, vsHedgehog: 1.2,
  },
  snuffer: {
    id: 'snuffer', name: 'Snuffer', cls: 'swarm', snuffer: true,
    hp: 15, speed: 122, radius: 11, damage: 2, attackInterval: 0.8, rings: 0.8, vsHedgehog: 0.8,
  },
  villager: {
    id: 'villager', name: 'Villager', cls: 'common', villager: true,
    hp: 40, speed: 62, radius: 14, damage: 0, attackInterval: 1.2, rings: 0, vsHedgehog: 0,
  },
  shieldman: {
    id: 'shieldman', name: 'Shield bearer', cls: 'common', shield: 26,
    hp: 34, speed: 40, radius: 17, damage: 5, attackInterval: 1.2, rings: 2, vsHedgehog: 1.2,
  },
  vide: {
    id: 'vide', name: 'The Captain', cls: 'common', boss: true,
    hp: 2300, speed: 33, radius: 30, damage: 9, attackInterval: 1.7, rings: 0, vsHedgehog: 1.5,
  },

  // ── Chapter IV: Midwinter. The watch has gone home, so the Winter King makes his own men, out of snow. ──
  snowman: {
    id: 'snowman', name: 'Snowman', cls: 'common', snow: true,
    hp: 20, speed: 62, radius: 15, damage: 4, attackInterval: 1.1, rings: 1, vsHedgehog: 1.3,
  },
  giant: {
    id: 'giant', name: 'Big snowman', cls: 'common', snow: true, breaks: 'snowman',
    hp: 105, speed: 34, radius: 26, damage: 11, attackInterval: 1.5, rings: 3, vsHedgehog: 1.5,
  },
  topsy: {
    id: 'topsy', name: 'Upside-down snowman', cls: 'common', snow: true, chills: 165, numb: 0.3,
    hp: 210, speed: 30, radius: 27, damage: 15, attackInterval: 1.5, rings: 6, vsHedgehog: 1.6,
  },
  king: {
    id: 'king', name: 'The Winter King', cls: 'common', boss: true,
    hp: 2300, speed: 32, radius: 30, damage: 9, attackInterval: 1.8, rings: 0, vsHedgehog: 1.5,
  },

  // ── Retired (the wisps came back in Midwinter) ──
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
