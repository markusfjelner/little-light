// Hunting logs: every enemy type you drive off counts toward milestones that give rings.
// Some skills wait for a milestone (see `gate` in skills.ts).

export interface LogDef { enemy: string; name: string; milestones: { count: number; rings: number }[] }

export const LOGS: LogDef[] = [
  { enemy: 'woodcutter', name: 'Woodcutters', milestones: [{ count: 40, rings: 20 }, { count: 150, rings: 50 }, { count: 400, rings: 120 }] },
  { enemy: 'hound', name: 'Hounds', milestones: [{ count: 20, rings: 25 }, { count: 80, rings: 60 }, { count: 200, rings: 120 }] },
  { enemy: 'foreman', name: 'Foremen', milestones: [{ count: 5, rings: 30 }, { count: 25, rings: 70 }, { count: 60, rings: 150 }] },
];
