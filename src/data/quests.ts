import type { DiscoveryId } from './types';

/** What a battle reports back. Quests read these numbers. */
export interface RoundStats {
  kills: Record<string, number>; // by enemy id
  killsBy: Record<string, number>; // by source: light, hedgehog, badger, owl, burn, shrine
  badgerArmoredKills: number;
  burned: number;
  marked: number;
  digs: number;
  glimmers: number;
  bread: number;
  xp: number;
  amber: number;
  iron: number;
  reachedBoss: boolean;
  bossKilled: boolean;
  bossDamageFrac: number;
  progress: number; // 0..1 how far into the round you got
  evadesForced: number;
}

export interface QuestDef {
  id: string;
  name: string;
  desc: string;
  goal: number;
  track: (s: RoundStats) => number;
  reward: { xp?: number; amber?: number; skill?: string; text: string };
  unlockedBy: 'start' | { skill: string } | { discovery: DiscoveryId } | { quest: string };
}

export const QUESTS: QuestDef[] = [
  {
    id: 'firstLight', name: 'First Light', desc: 'Burn 40 enemies with the light.', goal: 40,
    track: (s) => s.killsBy.light ?? 0, reward: { xp: 40, text: '+40 XP' }, unlockedBy: 'start',
  },
  {
    id: 'reachBoss', name: 'Face the Jarl', desc: 'Survive until the Iron Jarl arrives.', goal: 1,
    track: (s) => (s.reachedBoss ? 1 : 0), reward: { xp: 80, text: '+80 XP' }, unlockedBy: { quest: 'firstLight' },
  },
  {
    id: 'hounds', name: 'Hound Hunter', desc: 'Defeat 60 hunting hounds.', goal: 60,
    track: (s) => s.kills.hound ?? 0, reward: { xp: 60, text: '+60 XP' }, unlockedBy: { quest: 'firstLight' },
  },
  {
    id: 'digger', name: 'Under the Moss', desc: 'Dig up 3 spots.', goal: 3,
    track: (s) => s.digs, reward: { xp: 70, text: '+70 XP' }, unlockedBy: { discovery: 'owlFeather' },
  },
  {
    id: 'burn60', name: 'Kindle the Grove', desc: 'Set 60 enemies burning.', goal: 60,
    track: (s) => s.burned, reward: { skill: 'wildfire', text: 'Wildfire for free' }, unlockedBy: { skill: 'kindling' },
  },
  {
    id: 'badgerForemen', name: 'Crack the Armour', desc: 'Badgers defeat 12 armoured enemies.', goal: 12,
    track: (s) => s.badgerArmoredKills, reward: { xp: 150, text: '+150 XP' }, unlockedBy: { skill: 'badgers' },
  },
  {
    id: 'mark150', name: 'Eyes in the Dark', desc: 'Owls mark 150 enemies.', goal: 150,
    track: (s) => s.marked, reward: { skill: 'keenEyes', text: 'Keen Eyes I for free' }, unlockedBy: { skill: 'owls' },
  },
  {
    id: 'bread300', name: 'Full Larder', desc: 'Earn 300 bread in total.', goal: 300,
    track: (s) => s.bread, reward: { xp: 100, text: '+100 XP, Honey Cakes in the shop' }, unlockedBy: { skill: 'bakery' },
  },
  {
    id: 'glimmer5', name: 'Glimmer Hunter', desc: 'Catch 5 glimmering enemies.', goal: 5,
    track: (s) => s.glimmers, reward: { amber: 5, text: '+5 Amber' }, unlockedBy: { quest: 'firstLight' },
  },
  {
    id: 'outfox', name: 'Outfox the Jarl', desc: 'Make the Iron Jarl dodge the light 10 times.', goal: 10,
    track: (s) => s.evadesForced, reward: { xp: 120, text: '+120 XP' }, unlockedBy: { quest: 'reachBoss' },
  },
];

export const questById = (id: string) => QUESTS.find((q) => q.id === id)!;

export const DISCOVERIES: Record<DiscoveryId, { name: string; icon: string; text: string }> = {
  owlFeather: {
    name: 'Owl Feather', icon: '🪶',
    text: 'A silver feather under the moss. Somewhere, owls are watching. (Owl Nest can now be learned.)',
  },
  warmStone: {
    name: 'Warm Stone', icon: '🜂',
    text: 'A stone still warm from an old hearth. (Ember Shrine can now be learned.)',
  },
  woodcutterMap: {
    name: 'Woodcutter\'s Map', icon: '🗺',
    text: 'A map with a road marked north, into a marsh drawn with snowflakes. (The Frostmarsh appears on your journey.)',
  },
};
export const DISCOVERY_ORDER: DiscoveryId[] = ['owlFeather', 'warmStone', 'woodcutterMap'];
