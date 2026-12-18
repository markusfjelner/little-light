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
    id: 'autumn', index: 2, playable: true,
    name: 'The Barrows Wake', subtitle: 'Chapter II', season: 'Autumn',
    teaser: 'Leaves fall, fog comes at dusk, and the barrows open. The Barrow Folk want amber.',
    boss: 'barrowQueen', bossAt: 125,
    openers: ['risen', 'walker', 'risen'],
    streams: [
      // The Ironworks, if they are still here
      { enemy: 'woodcutter', from: 3, perSecond: 1.3, growth: 0.01, max: 2.3, when: ['forge', 'jarl'] },
      { enemy: 'foreman', from: 40, perSecond: 0.1, growth: 0.002, max: 0.22, when: ['jarl'] },
      { enemy: 'hound', from: 25, perSecond: 0.3, growth: 0.003, max: 0.6, pack: 4, when: ['jarl'] },
      // The Barrow Folk
      { enemy: 'risen', from: 2, perSecond: 4.2, growth: 0.026, max: 7.5, when: ['drive', 'none'] },
      { enemy: 'walker', from: 15, perSecond: 0.25, growth: 0.004, max: 0.6, when: ['drive', 'none'] },
      { enemy: 'barrowLight', from: 30, perSecond: 0.3, growth: 0.004, max: 0.7, pack: 3, when: ['drive', 'none'] },
      { enemy: 'risen', from: 6, perSecond: 0.7, growth: 0.008, max: 1.6, when: ['forge', 'jarl'] },
      { enemy: 'walker', from: 8, perSecond: 0.22, growth: 0.003, max: 0.5 },
      { enemy: 'barrowLight', from: 20, perSecond: 0.35, growth: 0.004, max: 0.8, pack: 3 },
    ],
    plan: {
      every: 15,
      waves: [
        ['risen', 'risen', 'risen', 'risen', 'risen', 'risen', 'walker', 'barrowLight', 'barrowLight'],
        ['risen', 'risen', 'risen', 'risen', 'risen', 'risen', 'risen', 'walker', 'walker', 'barrowLight', 'barrowLight', 'barrowLight'],
        ['risen', 'risen', 'risen', 'risen', 'risen', 'risen', 'risen', 'risen', 'walker', 'walker', 'barrowLight', 'barrowLight', 'barrowLight', 'barrowLight'],
      ],
      elite: 'walker',
    },
    fog: true, home: 'barrows', autumn: true,
    scale: { hp: 2.8, damage: 2.2, rings: 1.7 },
  },
  {
    id: 'earlyWinter', index: 3, playable: false,
    name: 'The Frost Gate', subtitle: 'Chapter III', season: 'Early Winter',
    teaser: 'The Winter Court\'s envoys come through the frost gate. The Sun Wardens arrive as saviours.',
    boss: '', bossAt: 0, openers: [], streams: [], plan: { every: 0, waves: [], elite: '' },
  },
  {
    id: 'midwinter', index: 4, playable: false,
    name: 'The Longest Night', subtitle: 'Chapter IV', season: 'Midwinter',
    teaser: 'Every Faction you made strong comes back, as friend or enemy.',
    boss: '', bossAt: 0, openers: [], streams: [], plan: { every: 0, waves: [], elite: '' },
  },
  {
    id: 'spring', index: 5, playable: false,
    name: 'The Turning', subtitle: 'Chapter V', season: 'Spring',
    teaser: 'How the Year ends, or goes on.',
    boss: '', bossAt: 0, openers: [], streams: [], plan: { every: 0, waves: [], elite: '' },
  },
];

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id)!;
