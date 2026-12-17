import type { ChapterDef } from './types';

const W = (n: number) => Array.from({ length: n }, () => 'woodcutter');

export const CHAPTERS: ChapterDef[] = [
  {
    id: 'grove', index: 1, playable: true,
    name: 'The Guardian Grove', subtitle: 'Chapter I', season: 'Late summer',
    teaser: 'Defend the guardian tree from the Iron Jarl.',
    boss: 'ironJarl', bossAt: 120,
    openers: ['woodcutter', 'woodcutter', 'woodcutter'],
    streams: [
      { enemy: 'woodcutter', from: 3, perSecond: 2.3, growth: 0.013, max: 3.6 },
      { enemy: 'hound', from: 25, perSecond: 0.45, growth: 0.004, max: 0.9, pack: 4 },
      { enemy: 'foreman', from: 50, perSecond: 0.1, growth: 0.002, max: 0.25 },
    ],
    plan: {
      every: 16,
      waves: [
        [...W(10), 'foreman', 'hound', 'hound', 'hound'],
        [...W(11), 'foreman', 'foreman', 'hound', 'hound', 'hound', 'hound'],
        [...W(12), 'foreman', 'foreman', 'hound', 'hound', 'hound', 'hound', 'hound'],
      ],
      elite: 'foreman',
    },
  },
  {
    id: 'frostmarsh', index: 2, playable: true,
    name: 'The Frostmarsh', subtitle: 'Chapter II', season: 'First snow',
    teaser: 'Fog over black ice. Wisps that claws cannot touch. Somewhere in the reeds, the Rime Hag.',
    boss: 'rimeHag', bossAt: 130,
    openers: ['woodcutter', 'thrower', 'woodcutter'],
    streams: [
      { enemy: 'woodcutter', from: 3, perSecond: 2.6, growth: 0.017, max: 4.2 },
      { enemy: 'thrower', from: 6, perSecond: 0.45, growth: 0.005, max: 1 },
      { enemy: 'helmet', from: 15, perSecond: 0.4, growth: 0.005, max: 1 },
      { enemy: 'wisp', from: 30, perSecond: 0.6, growth: 0.006, max: 1.2, pack: 3 },
    ],
    plan: {
      every: 16,
      waves: [
        ['wisp', 'wisp', 'wisp', 'wisp', 'wisp', 'wisp', 'helmet', 'helmet', 'thrower', 'thrower'],
        ['wisp', 'wisp', 'wisp', 'wisp', 'wisp', 'wisp', 'wisp', 'helmet', 'helmet', 'helmet', 'thrower', 'thrower'],
        ['wisp', 'wisp', 'wisp', 'wisp', 'wisp', 'wisp', 'wisp', 'wisp', 'helmet', 'helmet', 'helmet', 'thrower', 'thrower', 'thrower'],
      ],
      elite: 'helmet',
    },
    fog: true,
    scale: { hp: 2.1, damage: 1.6, rings: 1.6 },
    channels: [
      [[-40, 520], [140, 640], [230, 800]],
      [[760, 430], [600, 560], [520, 760]],
      [[120, 1820], [220, 1500], [290, 1230]],
      [[700, 1700], [560, 1450], [450, 1230]],
    ],
  },
  {
    id: 'trollheim', index: 3, playable: false,
    name: 'Trollheim Pass', subtitle: 'Chapter III', season: 'Deep winter',
    teaser: 'A narrow pass, boulders and blizzards. The Mountain King can freeze the light itself.',
    boss: 'mountainKing', bossAt: 0, openers: [], streams: [], plan: { every: 0, waves: [], elite: '' },
  },
  {
    id: 'glacier', index: 4, playable: false,
    name: 'The Glacier Halls', subtitle: 'Chapter IV', season: 'Polar night',
    teaser: 'Darkness and aurora. Only what the light touches can be seen.',
    boss: 'auroraSerpent', bossAt: 0, openers: [], streams: [], plan: { every: 0, waves: [], elite: '' },
  },
  {
    id: 'winter', index: 5, playable: false,
    name: 'Heart of Winter', subtitle: 'Chapter V', season: 'The Winter King\'s court',
    teaser: 'Everything you have learned, at once. Then, spring.',
    boss: 'winterKing', bossAt: 0, openers: [], streams: [], plan: { every: 0, waves: [], elite: '' },
  },
];

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id)!;
