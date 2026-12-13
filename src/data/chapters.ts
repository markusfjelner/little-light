import type { ChapterDef } from './types';

export const CHAPTERS: ChapterDef[] = [
  {
    id: 'emberGrove', index: 1, playable: true,
    name: 'The Ember Grove', subtitle: 'Chapter I', season: 'Late autumn',
    intro:
      'The Hearth Tree keeps the valley warm. Now the Iron Jarl wants its wood for the Winter King. ' +
      'Drag the light to burn his woodcutters. The hedgehogs will help.',
    outro:
      'The Iron Jarl flees north, dropping his iron. Among his things you found a map: the road leads ' +
      'into the Frostmarsh, where the first snow has already fallen. The Hearth Tree gives you a seed ' +
      'of its ember. Plant it in the marsh, and the warmth goes with you.',
    teaser: '',
    enemies: ['woodcutter', 'hound', 'foreman'],
    boss: 'ironJarl',
    bossTrick: 'Dodges the light, braces while chopping, calls hounds when hurt.',
    newCurrency: 'amber',
    newAlly: 'Hedgehog, Badger, Owl',
    mapRule: 'None. Learn the light.',
    waves: [
      { at: 1, enemy: 'woodcutter', count: 8, over: 22 },
      { at: 22, enemy: 'woodcutter', count: 10, over: 25 },
      { at: 30, enemy: 'hound', count: 6, over: 3 },
      { at: 50, enemy: 'woodcutter', count: 12, over: 28 },
      { at: 58, enemy: 'foreman', count: 1, over: 1 },
      { at: 66, enemy: 'hound', count: 8, over: 4 },
      { at: 82, enemy: 'woodcutter', count: 14, over: 28 },
      { at: 90, enemy: 'foreman', count: 2, over: 10 },
      { at: 100, enemy: 'hound', count: 12, over: 5 },
      { at: 114, enemy: 'woodcutter', count: 16, over: 26 },
      { at: 120, enemy: 'foreman', count: 3, over: 16 },
      { at: 132, enemy: 'hound', count: 14, over: 5 },
      { at: 146, enemy: 'woodcutter', count: 18, over: 24 },
      { at: 150, enemy: 'foreman', count: 4, over: 18 },
      { at: 160, enemy: 'hound', count: 16, over: 6 },
    ],
    bossAt: 180,
    digSpotsPerRound: 1,
    palette: {
      ground: '#2d3a23', ground2: '#4d5832', accent: '#ffb347', edge: '#0f1710',
      leaf: ['#c8571b', '#e08a2c', '#a8331c', '#d9b13b', '#7a3b14'],
    },
  },
  {
    id: 'frostmarsh', index: 2, playable: false,
    name: 'The Frostmarsh', subtitle: 'Chapter II', season: 'First snow',
    intro: 'Plant the Hearth Seed among the frozen reeds.',
    teaser: 'Fog over black ice. Wisps that claws cannot touch. Somewhere in the reeds, the Rime Hag.',
    enemies: ['frostWisp', 'bogTroll', 'iceSkater'],
    boss: 'rimeHag',
    bossTrick: 'Splits into crows when the light touches her. Only the real one casts a shadow.',
    newCurrency: 'Frost shards', newAlly: 'Fox, Smithy (needs Iron)',
    mapRule: 'Fog hides the edges. Enemies skate along frozen channels.',
    waves: [], bossAt: 0, digSpotsPerRound: 2,
    palette: { ground: '#1d2b30', ground2: '#2e4248', accent: '#9fe7ff', edge: '#0b1316', leaf: ['#dbe9ee', '#a9c3cc'] },
  },
  {
    id: 'trollheim', index: 3, playable: false,
    name: 'Trollheim Pass', subtitle: 'Chapter III', season: 'Deep winter',
    intro: '', teaser: 'A narrow pass, boulders and blizzards. The Mountain King can freeze the light itself.',
    enemies: ['stoneTroll', 'boulderThrower'], boss: 'mountainKing',
    bossTrick: 'His stomp freezes the light in ice. Tap it to break free.',
    newCurrency: 'Troll gold', newAlly: 'Elk, Hot Spring', mapRule: 'Fewer directions, denser waves.',
    waves: [], bossAt: 0, digSpotsPerRound: 2,
    palette: { ground: '#2a2e36', ground2: '#3c424d', accent: '#ffd27a', edge: '#12151a', leaf: ['#ffffff'] },
  },
  {
    id: 'glacierHalls', index: 4, playable: false,
    name: 'The Glacier Halls', subtitle: 'Chapter IV', season: 'Polar night',
    intro: '', teaser: 'Darkness and aurora. Only what the light touches can be seen.',
    enemies: ['iceSpirit', 'mirrorSentry'], boss: 'auroraSerpent',
    bossTrick: 'Moves in fast ribbons. Predict it, do not chase it.',
    newCurrency: 'Aurora glass', newAlly: 'Snow owl matriarch, Lantern towers', mapRule: 'Darkness.',
    waves: [], bossAt: 0, digSpotsPerRound: 2,
    palette: { ground: '#101a24', ground2: '#1a2b3a', accent: '#7affc8', edge: '#05080c', leaf: ['#7affc8', '#b28cff'] },
  },
  {
    id: 'heartOfWinter', index: 5, playable: false,
    name: 'Heart of Winter', subtitle: 'Chapter V', season: 'The Winter King\'s court',
    intro: '', teaser: 'Everything you have learned, at once. Then, spring.',
    enemies: [], boss: 'winterKing',
    bossTrick: 'Three phases, each using an earlier boss\'s trick.',
    waves: [], bossAt: 0, digSpotsPerRound: 0,
    palette: { ground: '#e8eef2', ground2: '#cfd9e0', accent: '#ffcf5a', edge: '#9aa8b2', leaf: ['#ffffff'] },
  },
];

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id)!;
