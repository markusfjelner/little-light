import type { EnemyDef } from './types';

export const ENEMIES: Record<string, EnemyDef> = {
  woodcutter: {
    id: 'woodcutter', name: 'Woodcutter', cls: 'common',
    hp: 34, speed: 36, radius: 13, damage: 5, attackInterval: 1.0, xp: 1, bread: 1,
    blurb: 'Hired by the Iron Jarl. Not brave, but there are many of them.',
  },
  hound: {
    id: 'hound', name: 'Hunting hound', cls: 'swarm',
    hp: 14, speed: 78, radius: 10, damage: 3, attackInterval: 0.7, xp: 0.5, bread: 0.5,
    blurb: 'Fast and in packs. The light scorches swarms extra hard.',
  },
  foreman: {
    id: 'foreman', name: 'Armoured foreman', cls: 'armored',
    hp: 160, speed: 22, radius: 19, damage: 12, attackInterval: 1.2, xp: 4, bread: 3,
    blurb: 'Iron-plated. Cuts barely scratch him; crushing blows do.',
  },
  ironJarl: {
    id: 'ironJarl', name: 'The Iron Jarl', cls: 'armored', boss: true,
    hp: 3800, speed: 28, radius: 36, damage: 45, attackInterval: 1.6, xp: 80, bread: 40,
    blurb: 'Dodges the light. Braces while chopping: crush him then. Calls his hounds when hurt.',
  },
  // ── Chapter 2 (designed, not yet in play) ──
  frostWisp: {
    id: 'frostWisp', name: 'Frost wisp', cls: 'spirit',
    hp: 40, speed: 50, radius: 11, damage: 5, attackInterval: 1, xp: 3, bread: 1,
    blurb: 'Claws pass through it. Only warmth hurts.',
  },
  bogTroll: {
    id: 'bogTroll', name: 'Bog troll', cls: 'armored',
    hp: 260, speed: 20, radius: 24, damage: 14, attackInterval: 1.4, xp: 10, bread: 4,
    blurb: 'Regenerates unless it is burning.',
  },
};
