// The Ironworks: the Faction of the Iron Jarl. Its Home is the camp at the edge of the Grove,
// which grows from every Log its woodcutters get home.

/** How the camp's size makes the Ironworks stronger: more woodcutters, tougher woodcutters. */
export const CAMP = {
  more: 0.15, // woodcutters per second, per camp size
  tougher: 0.1, // woodcutter health, per camp size
  levels: [0, 5, 15, 35], // Logs got home to reach each size
  names: ['Tents', 'Log yard', 'Sawmill', 'Works'],
};
export const campLevel = (away: number) => CAMP.levels.filter((n) => away >= n).length - 1;
