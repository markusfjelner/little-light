import type { ChapterDef } from './types';

const W = (n: number) => Array.from({ length: n }, () => 'woodcutter');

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
      { enemy: 'woodcutter', from: 3, perSecond: 1.7, growth: 0.012, max: 3.0 },
      { enemy: 'digger', from: 9, perSecond: 0.11, growth: 0.001, max: 0.22 },
      { enemy: 'hound', from: 28, perSecond: 0.45, growth: 0.004, max: 0.85, pack: 4 },
      { enemy: 'foreman', from: 50, perSecond: 0.09, growth: 0.002, max: 0.22 },
      { enemy: 'thrower', from: 72, perSecond: 0.06, growth: 0.0008, max: 0.1 }, // a handful, late: a taste of what is coming
    ],
    plan: {
      every: 17,
      waves: [
        [...W(8), 'foreman', 'hound', 'hound', 'hound'],
        [...W(9), 'foreman', 'digger', 'hound', 'hound', 'hound', 'hound'],
        [...W(11), 'foreman', 'foreman', 'hound', 'hound', 'hound', 'hound'],
      ],
      elite: '',
    },
    home: 'beds', autumn: true, frosted: 0.45, digBonus: 0.3,
    scale: { hp: 2.75, damage: 2.3, rings: 1.6 },
  },
  {
    id: 'earlyWinter', index: 3, playable: true,
    name: 'The Great Fire', subtitle: 'Chapter III', season: 'Early Winter',
    teaser: 'Snow. The village has moved in under the tree, and on the hill the Forge-master wants to build a fire big enough to burn winter away.',
    boss: 'vide', bossAt: 130,
    openers: ['woodcutter', 'woodcutter', 'villager'],
    streams: [
      { enemy: 'woodcutter', from: 3, perSecond: 1.1, growth: 0.015, max: 2.9 },
      { enemy: 'snuffer', from: 14, perSecond: 0.24, growth: 0.003, max: 0.6, pack: 2 },
      { enemy: 'thrower', from: 26, perSecond: 0.13, growth: 0.0018, max: 0.32 },
      { enemy: 'foreman', from: 55, perSecond: 0.07, growth: 0.0015, max: 0.18 },
    ],
    plan: {
      every: 18,
      waves: [
        [...W(8), 'thrower', 'thrower', 'snuffer', 'snuffer'],
        [...W(10), 'foreman', 'thrower', 'thrower', 'snuffer', 'snuffer', 'snuffer'],
        [...W(10), 'foreman', 'thrower', 'thrower', 'thrower', 'snuffer', 'snuffer', 'snuffer'],
      ],
      elite: '',
    },
    home: 'beds', winter: true, frosted: 0.4, digBonus: 0.12,
    scale: { hp: 5.1, damage: 3.65, rings: 2.8 },
  },
  {
    id: 'midwinter', index: 4, playable: false,
    name: 'The Longest Night', subtitle: 'Chapter IV', season: 'Midwinter',
    teaser: 'One morning Uggla does not wake. And someone who knows her name comes to talk to you.',
    boss: '', bossAt: 0, openers: [], streams: [], plan: { every: 0, waves: [], elite: '' },
  },
];

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id)!;
