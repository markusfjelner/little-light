// Uggla's Book: every enemy type you drive off counts toward milestones. The rewards vary:
// a few Growth Rings (and some open buds, see `gate` in skills.ts), a Book page where Uggla
// tells you something about them, and, late and rare, a piece of Amber for the store.

export interface Milestone { count: number; rings?: number; amber?: number; page?: string }
export interface LogDef { enemy: string; name: string; about: string; milestones: Milestone[] }

export const LOGS: LogDef[] = [
  { enemy: 'woodcutter', name: 'Woodcutters', about: 'They come from every side, and there are many of them.', milestones: [
    { count: 40, rings: 15 },
    { count: 150, page: 'Most of them are village men. The Jarl told them the frost would spare their houses if the tree came down. I do not hate them, little light. They are only afraid.' },
    { count: 400, amber: 1 },
  ] },
  { enemy: 'logger', name: 'The log crew', about: 'They walk straight in, take one Log each, and carry it home. Scare them off on the way back.', milestones: [
    { count: 8, rings: 20 },
    { count: 30, page: 'They used to ask before they took a branch. They would knock on the trunk, three times, and take off their hats.' },
  ] },
  { enemy: 'hound', name: 'Hounds', about: 'Fast. They jump out of your light, but not away from bees or a quick finger.', milestones: [
    { count: 20, rings: 15 },
    { count: 80, page: 'The hounds were bred to hunt wolves. They are afraid of the dark. That is why they keep so close to the men.' },
    { count: 200, amber: 1 },
  ] },
  { enemy: 'foreman', name: 'Foremen', about: 'Your light barely warms the iron. Hammers and hedgehog teeth crack it.', milestones: [
    { count: 5, rings: 20 },
    { count: 25, page: 'Their armour is forged at the camp, from what our wood buys. The more the camp grows, the more iron they wear. Remember that.' },
    { count: 60, amber: 1 },
  ] },
  { enemy: 'digger', name: 'Frost diggers', about: 'Quick, and thick with frost. They go for glowing spots, and run north with what they find.', milestones: [
    { count: 10, rings: 25 },
    { count: 40, page: 'I asked one of them where he was taking it. "North," he said. "He keeps it safe." I asked who. He only shivered.' },
    { count: 120, amber: 1 },
  ] },
  { enemy: 'thrower', name: 'Frost throwers', about: 'They stop far out, where the hedgehogs do not go, and throw ice at the tree and at burning hearths. Go to them.', milestones: [
    { count: 10, rings: 40 },
    { count: 50, page: 'Down in the village they used to throw snowballs at the mill, on the way home from school. I wonder if their arms remember that.' },
    { count: 140, amber: 1 },
  ] },
  { enemy: 'snuffer', name: 'Snuffers', about: 'Small and quick. They run for the hearths and throw snow on them.', milestones: [
    { count: 20, rings: 40 },
    { count: 90, page: 'They were the lamp boys. Master Lykt taught them to put the lights out in the morning. Nobody ever told them that the morning did not come.' },
    { count: 200, amber: 1 },
  ] },
  { enemy: 'shieldman', name: 'Shield bearers', about: 'Nothing gets past a shield of ice, to them or to anybody close by. Your light melts it. A burning hearth does it faster.', milestones: [
    { count: 8, rings: 60 },
    { count: 24, page: 'The night watch. Four and four, side by side. They walked like that past my tree every night, and one of them always waved.' },
  ] },
  { enemy: 'snowman', name: 'Snowmen', about: 'Rolled in the night, and always turned towards the tree. There is nobody inside.', milestones: [
    { count: 40, rings: 120 },
    { count: 150, page: 'He gave them all hats. Did you notice that? He did not have to give them hats.' },
  ] },
  { enemy: 'giant', name: 'Big snowmen', about: 'Too big to melt in one go. It falls into three small ones, and they are cross.', milestones: [
    { count: 6, rings: 120 },
    { count: 20, amber: 2 },
  ] },
  { enemy: 'topsy', name: 'Upside-down snowmen', about: 'Built the wrong way up, by somebody who has forgotten what people look like. Friends freeze when it breathes out, and their teeth go numb on it.', milestones: [
    { count: 3, rings: 150 },
    { count: 12, amber: 2 },
  ] },
  { enemy: 'wisp', name: 'Cold lights', about: 'Small lights that nobody lit. Friends freeze when they come close. Only your light can do anything about them.', milestones: [
    { count: 10, rings: 120 },
    { count: 30, page: 'He made them the first winter, so that he should have somebody to talk to. They never answered.' },
  ] },
  { enemy: 'helmet', name: 'Helmet-wearers', about: 'Light slides off the helmet.', milestones: [
    { count: 10, rings: 20 },
    { count: 50, page: 'These hats come from the same forge as the foremen\'s armour. Someone is selling iron to the cold.' },
    { count: 140, amber: 1 },
  ] },
  { enemy: 'wisp', name: 'Frost wisps', about: 'They freeze any friend they touch.', milestones: [
    { count: 20, rings: 20 },
    { count: 90, page: 'A wisp is breath, frozen. Old breath. Something in the north breathes very slowly, and for a very long time.' },
    { count: 220, amber: 1 },
  ] },
];

/** What a milestone gives, in a few words. */
export const milestoneText = (m: Milestone) => [m.rings ? `+${m.rings} rings` : '', m.amber ? `+◆${m.amber} amber` : '', m.page ? 'a page in Uggla\'s Book' : ''].filter(Boolean).join(', ');
