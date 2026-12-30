import type { ChapterDef } from './types';

const W = (n: number) => Array.from({ length: n }, () => 'woodcutter');
const S = (n: number) => Array.from({ length: n }, () => 'snowman');

export const CHAPTERS: ChapterDef[] = [
  {
    id: 'grove', index: 1, playable: true,
    name: 'The Guardian Grove', subtitle: 'Chapter I', season: 'Late Summer',
    teaser: 'Defend the guardian tree from the Iron Jarl.',
    boss: 'ironJarl', bossAt: 120,
    openers: ['woodcutter', 'woodcutter', 'woodcutter'],
    streams: [
      { enemy: 'woodcutter', from: 3, perSecond: 1.75, growth: 0.016, max: 3.2 },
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
    id: 'autumn', index: 2, playable: true,
    name: 'The Fifth Bed', subtitle: 'Chapter II', season: 'Autumn',
    teaser: 'The men from the camp come back covered in frost, digging for amber. And in the hill, someone cannot sleep.',
    boss: 'hild', bossAt: 125,
    openers: ['woodcutter', 'digger', 'woodcutter'],
    streams: [
      { enemy: 'woodcutter', from: 3, perSecond: 1.15, growth: 0.008, max: 2.0 },
      { enemy: 'digger', from: 9, perSecond: 0.11, growth: 0.001, max: 0.22 },
      { enemy: 'hound', from: 28, perSecond: 0.28, growth: 0.003, max: 0.55, pack: 3 },
      { enemy: 'foreman', from: 50, perSecond: 0.09, growth: 0.002, max: 0.22 },
      { enemy: 'thrower', from: 72, perSecond: 0.06, growth: 0.0008, max: 0.1 }, // a handful, late: a taste of what is coming
    ],
    plan: {
      every: 17,
      waves: [
        [...W(5), 'foreman', 'hound', 'hound'],
        [...W(6), 'foreman', 'digger', 'hound', 'hound', 'hound'],
        [...W(7), 'foreman', 'foreman', 'hound', 'hound', 'hound'],
      ],
      elite: '',
    },
    home: 'beds', autumn: true, frosted: 0.45, digBonus: 0.3,
    scale: { hp: 3.35, damage: 2.9, rings: 2.2 },
  },
  {
    id: 'earlyWinter', index: 3, playable: true,
    name: 'The Great Fire', subtitle: 'Chapter III', season: 'Early Winter',
    teaser: 'Snow. The village has moved in under the tree, and on the hill the Forge-master wants to build a fire big enough to burn winter away.',
    boss: 'vide', bossAt: 130,
    openers: ['woodcutter', 'woodcutter', 'villager'],
    streams: [
      { enemy: 'woodcutter', from: 3, perSecond: 0.8, growth: 0.009, max: 1.8 },
      { enemy: 'snuffer', from: 14, perSecond: 0.16, growth: 0.002, max: 0.4, pack: 2 },
      { enemy: 'thrower', from: 26, perSecond: 0.1, growth: 0.0013, max: 0.24 },
      { enemy: 'foreman', from: 55, perSecond: 0.07, growth: 0.0015, max: 0.18 },
    ],
    plan: {
      every: 18,
      waves: [
        [...W(5), 'thrower', 'snuffer', 'snuffer'],
        [...W(7), 'foreman', 'thrower', 'thrower', 'snuffer', 'snuffer'],
        [...W(6), 'foreman', 'thrower', 'thrower', 'snuffer', 'snuffer'],
      ],
      elite: '',
    },
    home: 'beds', winter: true, frosted: 0.4, digBonus: 0.12,
    scale: { hp: 8.2, damage: 5.6, rings: 3.9 },
  },
  {
    id: 'midwinter', index: 4, playable: true,
    name: 'The Longest Night', subtitle: 'Chapter IV', season: 'Midwinter',
    teaser: 'Uggla does not wake. Fog has come in over the Grove, and somewhere in it lie the memories of one night, long ago.',
    boss: 'king', bossAt: 105,
    openers: ['snowman', 'snowman', 'snowman'],
    streams: [
      { enemy: 'snowman', from: 3, perSecond: 0.75, growth: 0.009, max: 1.7 },
      { enemy: 'wisp', from: 16, perSecond: 0.1, growth: 0.0015, max: 0.26 },
      { enemy: 'giant', from: 34, perSecond: 0.045, growth: 0.0008, max: 0.12 },
    ],
    plan: {
      every: 19,
      waves: [
        [...S(6), 'wisp', 'giant'],
        [...S(7), 'wisp', 'wisp'],
        [...S(6), 'giant', 'wisp', 'wisp'],
      ],
      elite: '',
    },
    fog: true, midwinter: true, home: 'beds', digBonus: 0.05,
    scale: { hp: 10, damage: 6.7, rings: 5.5 },
  },
];

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id)!;
