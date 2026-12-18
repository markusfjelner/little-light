// Uggla's Book: every enemy type you drive off counts toward milestones. The rewards vary:
// a few Growth Rings (and some open buds, see `gate` in skills.ts), a Book page where Uggla
// tells you something about them, and, late and rare, a piece of Amber for the store.

export interface Milestone { count: number; rings?: number; amber?: number; page?: string }
export interface LogDef { enemy: string; name: string; milestones: Milestone[] }

export const LOGS: LogDef[] = [
  { enemy: 'woodcutter', name: 'Woodcutters', milestones: [
    { count: 40, rings: 15 },
    { count: 150, page: 'Most of them are village men. The Ironworks pay in iron coins, and iron coins buy bread. I do not hate them, little light. I hate who pays them.' },
    { count: 400, amber: 1 },
  ] },
  { enemy: 'hound', name: 'Hounds', milestones: [
    { count: 20, rings: 15 },
    { count: 80, page: 'The hounds were bred in the Jarl\'s kennels to hunt wolves. They are afraid of the dark. That is why they keep so close to the men.' },
    { count: 200, amber: 1 },
  ] },
  { enemy: 'foreman', name: 'Foremen', milestones: [
    { count: 5, rings: 20 },
    { count: 25, page: 'Their armour is forged at the camp, from what our wood buys. The more the camp grows, the more iron they wear. Remember that.' },
    { count: 60, amber: 1 },
  ] },
  { enemy: 'walker', name: 'Barrow-walkers', milestones: [
    { count: 10, rings: 25 },
    { count: 50, page: 'Under the grave iron they are farmers, mostly. They dig for amber the way they once dug for turnips: slowly, and without stopping.' },
    { count: 140, amber: 1 },
  ] },
  { enemy: 'barrowLight', name: 'Barrow lights', milestones: [
    { count: 20, rings: 25 },
    { count: 90, page: 'A barrow light is a summer evening that would not end. Pretty, and it never lets you go home.' },
    { count: 220, amber: 1 },
  ] },
  { enemy: 'risen', name: 'The Risen', milestones: [
    { count: 40, rings: 20 },
    { count: 160, page: 'I know some of these faces. Woodcutters from last summer. Whoever digs in the barrows wakes more than amber.' },
    { count: 400, amber: 1 },
  ] },
  { enemy: 'thrower', name: 'Axe-throwers', milestones: [
    { count: 10, rings: 20 },
    { count: 60, page: 'They learned to throw because they are afraid to come close. Fear makes clever enemies.' },
    { count: 160, amber: 1 },
  ] },
  { enemy: 'helmet', name: 'Helmet-wearers', milestones: [
    { count: 10, rings: 20 },
    { count: 50, page: 'These hats come from the same forge as the foremen\'s armour. Someone is selling iron to the cold.' },
    { count: 140, amber: 1 },
  ] },
  { enemy: 'wisp', name: 'Frost wisps', milestones: [
    { count: 20, rings: 20 },
    { count: 90, page: 'A wisp is breath, frozen. Old breath. Something in the north breathes very slowly, and for a very long time.' },
    { count: 220, amber: 1 },
  ] },
];

/** What a milestone gives, in a few words. */
export const milestoneText = (m: Milestone) => [m.rings ? `+${m.rings} rings` : '', m.amber ? `+◆${m.amber} amber` : '', m.page ? 'a page in Uggla\'s Book' : ''].filter(Boolean).join(', ');
