// Uggla's Book: every enemy type you drive off counts toward milestones. Milestones give Amber
// for the Amber store, not Growth Rings, and some open buds (see `gate` in skills.ts).

export interface LogDef { enemy: string; name: string; milestones: { count: number; amber: number }[] }

export const LOGS: LogDef[] = [
  { enemy: 'woodcutter', name: 'Woodcutters', milestones: [{ count: 40, amber: 1 }, { count: 150, amber: 2 }, { count: 400, amber: 3 }] },
  { enemy: 'hound', name: 'Hounds', milestones: [{ count: 20, amber: 1 }, { count: 80, amber: 2 }, { count: 200, amber: 3 }] },
  { enemy: 'foreman', name: 'Foremen', milestones: [{ count: 5, amber: 1 }, { count: 25, amber: 2 }, { count: 60, amber: 3 }] },
  { enemy: 'thrower', name: 'Axe-throwers', milestones: [{ count: 10, amber: 1 }, { count: 60, amber: 2 }, { count: 160, amber: 3 }] },
  { enemy: 'helmet', name: 'Helmet-wearers', milestones: [{ count: 10, amber: 1 }, { count: 50, amber: 2 }, { count: 140, amber: 3 }] },
  { enemy: 'wisp', name: 'Frost wisps', milestones: [{ count: 20, amber: 1 }, { count: 90, amber: 2 }, { count: 220, amber: 3 }] },
];
