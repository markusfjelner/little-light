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
    name: 'The Empty Barrow', subtitle: 'Chapter II', season: 'Autumn',
    teaser: 'The men from the camp come back covered in frost, digging for amber. And someone walks out of the old barrows.',
    boss: 'barrowQueen', bossAt: 125,
    openers: ['woodcutter', 'digger', 'woodcutter'],
    streams: [
      { enemy: 'woodcutter', from: 3, perSecond: 1.7, growth: 0.012, max: 3.0 },
      { enemy: 'digger', from: 9, perSecond: 0.1, growth: 0.001, max: 0.2 },
      { enemy: 'hound', from: 28, perSecond: 0.45, growth: 0.004, max: 0.85, pack: 4 },
      { enemy: 'foreman', from: 50, perSecond: 0.09, growth: 0.002, max: 0.22 },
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
    fog: true, home: 'barrows', autumn: true, frosted: 0.45, digBonus: 0.3,
    scale: { hp: 2.5, damage: 2.15, rings: 1.6 },
  },
  {
    id: 'earlyWinter', index: 3, playable: false,
    name: 'The Great Fire', subtitle: 'Chapter III', season: 'Early Winter',
    teaser: 'Snow. The village is freezing, and on the hill the Forge-master builds a fire to burn winter away.',
    boss: '', bossAt: 0, openers: [], streams: [], plan: { every: 0, waves: [], elite: '' },
  },
  {
    id: 'midwinter', index: 4, playable: false,
    name: 'The Longest Night', subtitle: 'Chapter IV', season: 'Midwinter',
    teaser: 'One morning Uggla does not wake. And someone who knows her name comes to talk to you.',
    boss: '', bossAt: 0, openers: [], streams: [], plan: { every: 0, waves: [], elite: '' },
  },
  {
    id: 'spring', index: 5, playable: false,
    name: 'The Turning', subtitle: 'Chapter V', season: 'Spring',
    teaser: 'You let go, or you do not.',
    boss: '', bossAt: 0, openers: [], streams: [], plan: { every: 0, waves: [], elite: '' },
  },
];

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id)!;
