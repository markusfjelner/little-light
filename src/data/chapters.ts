import type { ChapterDef } from './types';

export const CHAPTERS: ChapterDef[] = [
  {
    id: 'grove', index: 1, playable: true,
    name: 'The Guardian Grove', subtitle: 'Chapter I', season: 'Late summer',
    teaser: '',
    boss: 'ironJarl', bossAt: 120,
    bossTrick: 'Dodges the light. While he chops he cannot dodge.',
    openers: [0, 1, 2],
    streams: [
      { enemy: 'woodcutter', from: 3, perSecond: 2, growth: 0.012, max: 3.2 },
      { enemy: 'hound', from: 25, perSecond: 0.45, growth: 0.004, max: 0.9, pack: 4 },
      { enemy: 'foreman', from: 50, perSecond: 0.1, growth: 0.002, max: 0.25 },
    ],
    newCurrency: 'Offerings', newAlly: 'Hedgehogs',
  },
  {
    id: 'frostmarsh', index: 2, playable: false,
    name: 'The Frostmarsh', subtitle: 'Chapter II', season: 'First snow',
    teaser: 'Fog over black ice. Wisps that claws cannot touch. Somewhere in the reeds, the Rime Hag.',
    boss: 'rimeHag', bossAt: 0, openers: [], streams: [],
    newCurrency: 'Frost shards', newAlly: 'Fox', mapRule: 'Fog hides the edges.',
    bossTrick: 'Splits into crows when the light touches her.',
  },
  {
    id: 'trollheim', index: 3, playable: false,
    name: 'Trollheim Pass', subtitle: 'Chapter III', season: 'Deep winter',
    teaser: 'A narrow pass, boulders and blizzards. The Mountain King can freeze the light itself.',
    boss: 'mountainKing', bossAt: 0, openers: [], streams: [],
  },
  {
    id: 'glacier', index: 4, playable: false,
    name: 'The Glacier Halls', subtitle: 'Chapter IV', season: 'Polar night',
    teaser: 'Darkness and aurora. Only what the light touches can be seen.',
    boss: 'auroraSerpent', bossAt: 0, openers: [], streams: [],
  },
  {
    id: 'winter', index: 5, playable: false,
    name: 'Heart of Winter', subtitle: 'Chapter V', season: 'The Winter King\'s court',
    teaser: 'Everything you have learned, at once. Then, spring.',
    boss: 'winterKing', bossAt: 0, openers: [], streams: [],
  },
];

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id)!;
